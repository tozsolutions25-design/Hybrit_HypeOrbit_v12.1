import fs from "fs";
import path from "path";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { hoApprovals, hoAudit, hoNotes, hoOrders } from "@/db/schema";
import { loadConfig, rootDir, safeResolve, walk } from "./paths";
import { isoWeek, sha256 } from "./util";

type Unit = { id: string; name: string; vault_dir: string; note_file: string; keywords: string[] };

export type VaultFile = {
  rel: string;
  name: string;
  dir: string;
  size: number;
  sha256: string;
  mtime: string;
  graph: "DOGRULANDI" | "UYUSMUYOR" | "GRAFTA_YOK";
};

export type UnitCard = {
  id: string;
  name: string;
  vaultDir: string;
  noteFile: string;
  state: "ONAY_BEKLIYOR" | "CALISIYOR" | "AKTIF" | "BOS";
  score: number;
  hints: string[];
  orders: { total: number; active: number; done: number; recent: { code: string; title: string; status: string }[] };
  approvals: { pending: number; items: { id: number; title: string; kind: string }[] };
  notes: { week: string; total: number; vaultCandidates: number; skillCandidates: number; recent: { id: number; title: string; tag: string; status: string }[] };
  weeklyNote: { exists: boolean; rel: string; sha256: string | null; size: number };
  vault: { count: number; bytes: number; lastWrite: string | null; files: VaultFile[] };
  graphNodes: number;
  activity: number[];
  lastActivity: string | null;
};

export type VaultSummary = {
  week: string;
  units: number;
  totalFiles: number;
  totalBytes: number;
  graphNodes: number;
  graphEdges: number;
  graphGenerated: string | null;
  mismatches: string[];
  pendingVault: number;
  pendingSkill: number;
  approveRatio: number;
  dirs: { rel: string; files: number; bytes: number }[];
};

function graphIndex(): { nodes: Map<string, string>; edges: number; generated: string | null } {
  const p = path.join(rootDir("DOC"), "05_GRAPH", "graph.json");
  if (!fs.existsSync(p)) return { nodes: new Map(), edges: 0, generated: null };
  try {
    const g = JSON.parse(fs.readFileSync(p, "utf8")) as { nodes: { id: string; sha256: string }[]; edges: unknown[]; generated: string };
    return { nodes: new Map(g.nodes.map((n) => [n.id, n.sha256])), edges: g.edges.length, generated: g.generated };
  } catch {
    return { nodes: new Map(), edges: 0, generated: null };
  }
}

function vaultFiles(relDir: string, graph: Map<string, string>): VaultFile[] {
  const abs = safeResolve("DOC", relDir);
  if (!abs || !fs.existsSync(abs)) return [];
  return walk(abs).map((f) => {
    const buf = fs.readFileSync(f);
    const rel = path.relative(rootDir("DOC"), f).replace(/\\/g, "/");
    const nodeId = rel.replace(/^01_VAULT\//, "");
    const g = graph.get(nodeId);
    const own = sha256(buf);
    return {
      rel,
      name: path.basename(f),
      dir: path.dirname(rel).replace(/^01_VAULT\//, ""),
      size: buf.length,
      sha256: own,
      mtime: fs.statSync(f).mtime.toISOString(),
      graph: g === undefined ? ("GRAFTA_YOK" as const) : g === own ? ("DOGRULANDI" as const) : ("UYUSMUYOR" as const),
    };
  });
}

export async function unitOverview(): Promise<{ units: UnitCard[]; vault: VaultSummary; updatedAt: string }> {
  const week = isoWeek(new Date());
  const cfg = loadConfig<{ units: Unit[] }>("config_master.json");
  const graph = graphIndex();
  const [orders, pendings, notes, auditRows] = await Promise.all([
    db.select().from(hoOrders).orderBy(desc(hoOrders.id)).limit(200),
    db.select().from(hoApprovals).where(eq(hoApprovals.status, "PENDING")),
    db.select().from(hoNotes).orderBy(desc(hoNotes.id)).limit(200),
    db.select().from(hoAudit).orderBy(desc(hoAudit.seq)).limit(400),
  ]);
  const orderUnit = new Map(orders.map((o) => [o.id, o.unit]));
  const since = Date.now() - 7 * 86400000;

  const units: UnitCard[] = cfg.units.map((u) => {
    const uo = orders.filter((o) => o.unit === u.id);
    const active = uo.filter((o) => ["DISPATCHED", "QUEUED_GPU", "WAITING_APPROVAL"].includes(o.status)).length;
    const done = uo.filter((o) => ["COMPLETED", "APPLIED"].includes(o.status)).length;
    const apItems = pendings
      .filter((a) => {
        const p = a.payload as { unit?: string };
        if (p.unit) return p.unit === u.id;
        if (a.kind === "OPENCODE_PROMOTION") return u.id === "BIRIM-06";
        return a.orderId ? orderUnit.get(a.orderId) === u.id : false;
      })
      .map((a) => ({ id: a.id, title: a.title, kind: a.kind }));
    const un = notes.filter((n) => n.unit === u.id);
    const weeklyRel = `01_VAULT/00_Haftalik_Not_Defterleri/${week}/${u.note_file}`;
    const weeklyAbs = safeResolve("DOC", weeklyRel);
    const weeklyExists = !!weeklyAbs && fs.existsSync(weeklyAbs);
    const files = vaultFiles(`01_VAULT/${u.vault_dir}`, graph.nodes);
    const graphNodes = [...graph.nodes.keys()].filter((k) => k.startsWith(`${u.vault_dir}/`)).length;
    const activity = Array.from({ length: 7 }).map((_, i) => {
      const dayStart = Date.now() - (6 - i) * 86400000;
      const dayEnd = dayStart + 86400000;
      return auditRows.filter((r) => {
        const t = Date.parse(r.ts);
        const d = r.detail as { unit?: string; order?: string; rel?: string };
        const match = d.unit === u.id || (d.order ? orders.some((o) => o.code === d.order && o.unit === u.id) : false) || String(d.rel ?? "").includes(u.vault_dir);
        return match && t >= dayStart && t < dayEnd;
      }).length;
    });
    const hints: string[] = [];
    if (!weeklyExists) hints.push(`${week} haftalık notu yok`);
    if (apItems.length) hints.push(`${apItems.length} onay bekliyor`);
    if (files.some((f) => f.graph === "UYUSMUYOR")) hints.push("Vault/Graph hash uyuşmazlığı");
    if (files.length && !files.some((f) => f.graph === "DOGRULANDI")) hints.push("Vault dosyaları graph'ta doğrulanmadı");
    const score = Math.max(
      0,
      Math.min(
        100,
        (weeklyExists ? 30 : 0) +
          (files.length ? 25 : 0) +
          (files.some((f) => f.graph === "DOGRULANDI") ? 15 : 0) +
          (apItems.length ? 0 : 20) +
          (done ? 10 : uo.length ? 4 : 0),
      ),
    );
    const state: UnitCard["state"] = apItems.length ? "ONAY_BEKLIYOR" : active ? "CALISIYOR" : files.length || uo.length ? "AKTIF" : "BOS";
    const last = auditRows.find((r) => {
      const d = r.detail as { unit?: string; order?: string };
      return d.unit === u.id || (d.order ? orders.some((o) => o.code === d.order && o.unit === u.id) : false);
    });
    return {
      id: u.id,
      name: u.name,
      vaultDir: u.vault_dir,
      noteFile: u.note_file,
      state,
      score,
      hints,
      orders: { total: uo.length, active, done, recent: uo.slice(0, 6).map((o) => ({ code: o.code, title: o.title, status: o.status })) },
      approvals: { pending: apItems.length, items: apItems },
      notes: {
        week,
        total: un.length,
        vaultCandidates: un.filter((n) => n.tag === "VAULT_ADAY" && n.status !== "APPROVED").length,
        skillCandidates: un.filter((n) => n.tag === "SKILL_ADAY" && n.status !== "APPROVED").length,
        recent: un.slice(0, 8).map((n) => ({ id: n.id, title: n.title, tag: n.tag, status: n.status })),
      },
      weeklyNote: {
        exists: weeklyExists,
        rel: weeklyRel,
        sha256: weeklyExists ? sha256(fs.readFileSync(weeklyAbs)) : null,
        size: weeklyExists ? fs.statSync(weeklyAbs).size : 0,
      },
      vault: {
        count: files.length,
        bytes: files.reduce((a, b) => a + b.size, 0),
        lastWrite: files.length ? files.map((f) => f.mtime).sort().at(-1)! : null,
        files: files.filter((f) => Date.parse(f.mtime) > since || true).slice(0, 40),
      },
      graphNodes,
      activity,
      lastActivity: last?.ts ?? null,
    };
  });

  const allFiles = units.flatMap((u) => u.vault.files);
  const totalFiles = units.reduce((a, u) => a + u.vault.count, 0);
  const totalBytes = units.reduce((a, u) => a + u.vault.bytes, 0);
  const approved = notes.filter((n) => n.status === "APPROVED").length;
  const vault: VaultSummary = {
    week,
    units: units.length,
    totalFiles,
    totalBytes,
    graphNodes: graph.nodes.size,
    graphEdges: graph.edges,
    graphGenerated: graph.generated,
    mismatches: allFiles.filter((f) => f.graph === "UYUSMUYOR").map((f) => f.rel),
    pendingVault: pendings.filter((a) => a.kind === "VAULT").length,
    pendingSkill: pendings.filter((a) => a.kind === "SKILL").length,
    approveRatio: notes.length ? Math.round((approved / notes.length) * 100) : 0,
    dirs: cfg.units.map((u) => {
      const f = units.find((x) => x.id === u.id)!;
      return { rel: u.vault_dir, files: f.vault.count, bytes: f.vault.bytes };
    }),
  };
  return { units, vault, updatedAt: new Date().toISOString() };
}

const VAULT_PREFIXES = ["01_VAULT/", "05_GRAPH/", "06_MEDYA_VE_VERI/", "07_PROJELER/", "03_OUTBOX_AJAN/", "04_INBOX_ONAY/"];

export type VaultNode = { rel: string; name: string; type: "dir" | "file"; size: number; mtime: string; sha256?: string; graph?: string; children?: number };

export function vaultTree(prefix = "01_VAULT"): { nodes: VaultNode[]; flat: VaultFile[] } {
  const clean = prefix.replace(/\\/g, "/").replace(/\/+$/, "");
  if (!VAULT_PREFIXES.some((p) => (clean + "/").startsWith(p)) && clean !== "01_VAULT") throw new Error("VAULT_SCOPE");
  const abs = safeResolve("DOC", clean);
  if (!abs || !fs.existsSync(abs)) return { nodes: [], flat: [] };
  const graph = graphIndex();
  const nodes: VaultNode[] = fs
    .readdirSync(abs, { withFileTypes: true })
    .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name))
    .map((e) => {
      const p = path.join(abs, e.name);
      const rel = path.relative(rootDir("DOC"), p).replace(/\\/g, "/");
      if (e.isDirectory()) {
        return { rel, name: e.name, type: "dir" as const, size: 0, mtime: fs.statSync(p).mtime.toISOString(), children: walk(p).length };
      }
      const buf = fs.readFileSync(p);
      const nodeId = rel.replace(/^01_VAULT\//, "");
      const g = graph.nodes.get(nodeId);
      return {
        rel,
        name: e.name,
        type: "file" as const,
        size: buf.length,
        mtime: fs.statSync(p).mtime.toISOString(),
        sha256: sha256(buf),
        graph: g === undefined ? "GRAFTA_YOK" : g === sha256(buf) ? "DOGRULANDI" : "UYUSMUYOR",
      };
    });
  const flat = walk(abs).map((f) => {
    const buf = fs.readFileSync(f);
    const rel = path.relative(rootDir("DOC"), f).replace(/\\/g, "/");
    const nodeId = rel.replace(/^01_VAULT\//, "");
    const g = graph.nodes.get(nodeId);
    const own = sha256(buf);
    return {
      rel,
      name: path.basename(f),
      dir: path.dirname(rel).replace(/^01_VAULT\//, ""),
      size: buf.length,
      sha256: own,
      mtime: fs.statSync(f).mtime.toISOString(),
      graph: g === undefined ? ("GRAFTA_YOK" as const) : g === own ? ("DOGRULANDI" as const) : ("UYUSMUYOR" as const),
    };
  });
  return { nodes, flat };
}

export function readVaultFile(rel: string): { rel: string; sha256: string; size: number; mtime: string; content: string } | null {
  const clean = rel.replace(/\\/g, "/");
  if (!VAULT_PREFIXES.some((p) => clean.startsWith(p)) || clean.includes("..")) return null;
  const abs = safeResolve("DOC", clean);
  if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return null;
  const st = fs.statSync(abs);
  if (st.size > 400_000) return null;
  const buf = fs.readFileSync(abs);
  return { rel: clean, sha256: sha256(buf), size: st.size, mtime: st.mtime.toISOString(), content: buf.toString("utf8") };
}

export { VAULT_PREFIXES };
