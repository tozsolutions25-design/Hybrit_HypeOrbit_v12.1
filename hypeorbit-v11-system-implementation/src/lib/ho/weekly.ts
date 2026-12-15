import fs from "fs";
import path from "path";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { hoApprovals, hoNotes } from "@/db/schema";
import { audit } from "./audit";
import { brokerWrite, guardedWrite } from "./guard";
import { loadConfig, rootDir, safeResolve, walk } from "./paths";
import { ingestUntrusted, scanUntrusted } from "./quarantine";
import { loadApproval, markApproval, requireOwner } from "./owner";
import { openTicket } from "./opencode";
import { HoError, nowIso, sha256, slug } from "./util";

type Unit = { id: string; name: string; vault_dir: string; note_file: string };
type MasterCfg = { units: Unit[] };

function unitOf(id: string) {
  const u = loadConfig<MasterCfg>("config_master.json").units.find((x) => x.id === id);
  if (!u) throw new HoError("BAD_UNIT", `Bilinmeyen birim ${id}`);
  return u;
}

export async function addNote(args: { week: string; unit: string; tag: "NOT" | "VAULT_ADAY" | "SKILL_ADAY"; title: string; content: string }) {
  const u = unitOf(args.unit);
  const scan = scanUntrusted(`${args.title}\n${args.content}`);
  if (scan.suspicious) {
    const q = await ingestUntrusted({ source: `note:${args.unit}`, filename: `${args.title}.txt`, content: args.content });
    return { blocked: true as const, quarantine: q };
  }
  const rel = `01_VAULT/00_Haftalik_Not_Defterleri/${args.week}/${u.note_file}`;
  const abs = safeResolve("DOC", rel)!;
  const header = fs.existsSync(abs) ? "" : `# ${u.id} - ${u.name} - ${args.week}\n`;
  const entry = `${header}\n## ${nowIso()} [${args.tag}] ${args.title}\n${args.content}\n`;
  await guardedWrite("UNIT_AGENT", "DOC", rel, entry, { append: true });
  const [row] = await db
    .insert(hoNotes)
    .values({ week: args.week, unit: args.unit, tag: args.tag, title: args.title, content: args.content, path: rel })
    .returning();
  await audit("UNIT_AGENT", "WEEKLY_NOTE_ADDED", { week: args.week, unit: args.unit, tag: args.tag, noteId: row.id });
  return { blocked: false as const, note: row };
}

export async function fridaySummary(week: string) {
  const open = await db.select().from(hoNotes).where(and(eq(hoNotes.week, week), eq(hoNotes.status, "OPEN")));
  const cands = open.filter((n) => n.tag !== "NOT");
  const created: number[] = [];
  for (const n of cands) {
    const [ap] = await db
      .insert(hoApprovals)
      .values({
        kind: n.tag === "SKILL_ADAY" ? "SKILL" : "VAULT",
        title: `[${week}] ${n.tag}: ${n.title}`,
        payload: { noteId: n.id, week, unit: n.unit, title: n.title, content: n.content, tag: n.tag },
      })
      .returning();
    await db.update(hoNotes).set({ status: "CANDIDATE" }).where(eq(hoNotes.id, n.id));
    created.push(ap.id);
  }
  const md = [
    `# CUMA DEGERLENDIRME OZETI - ${week}`,
    `Hazirlayan: HERMES (yalnizca on-ozet; karar OZKAN'indir)`,
    `Toplam not: ${open.length} | Aday: ${cands.length}`,
    ``,
    ...cands.map((n, i) => `${i + 1}. [${n.tag}] ${n.unit} - ${n.title}  -> onay #${created[i]}`),
    ``,
    `Kararlar: ONAY_VAULT | ONAY_SKILL | ONAY_ORTAK | RED | OPENCODE_CAGIR`,
  ].join("\n");
  await guardedWrite("HERMES", "DOC", `01_VAULT/00_Haftalik_Not_Defterleri/${week}/CUMA_DEGERLENDIRME_OZETI.md`, md);
  await audit("HERMES", "FRIDAY_SUMMARY", { week, candidates: cands.length, approvals: created });
  return { approvals: created };
}

export type FridayDecision = "ONAY_VAULT" | "ONAY_SKILL" | "ONAY_ORTAK" | "RED" | "OPENCODE_CAGIR";

export async function decideFriday(approvalId: number, decision: FridayDecision, actor: string) {
  await requireOwner(actor, `friday:${decision}`, { approvalId });
  const ap = await loadApproval(approvalId);
  if (ap.kind !== "VAULT" && ap.kind !== "SKILL") throw new HoError("BAD_KIND", "Cuma karari yalnizca VAULT/SKILL adaylari icin");
  if (ap.status !== "PENDING") throw new HoError("BAD_STATE", `Onay zaten ${ap.status}`);
  const p = ap.payload as { noteId: number; week: string; unit: string; title: string; content: string };
  const u = unitOf(p.unit);
  const written: { rel: string; sha256: string }[] = [];

  if (decision === "RED") {
    await markApproval(ap.id, "REJECTED", decision, "OZKAN");
    await db.update(hoNotes).set({ status: "REJECTED" }).where(eq(hoNotes.id, p.noteId));
    await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision });
    return { ok: true, written };
  }
  if (decision === "OPENCODE_CAGIR") {
    await markApproval(ap.id, "REVISED", decision, "OZKAN");
    const t = await openTicket({ kind: "NEW_MODULE", title: `Cuma talebi: ${p.title}`, description: p.content, requestedBy: "OZKAN" });
    await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, ticket: t.code });
    return { ok: true, written, ticket: t.code };
  }

  await markApproval(ap.id, "APPROVED", decision, "OZKAN");
  await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, kind: ap.kind });
  const bodySha = sha256(p.content);
  if (decision === "ONAY_VAULT" || decision === "ONAY_ORTAK") {
    const rel = `01_VAULT/${u.vault_dir}/${p.week}_${slug(p.title)}.md`;
    const content = `---\nkaynak: haftalik_not#${p.noteId}\nhafta: ${p.week}\nbirim: ${p.unit}\nonay_id: ${ap.id}\nonaylayan: OZKAN\nonay_zamani: ${nowIso()}\nicerik_sha256: ${bodySha}\n---\n# ${p.title}\n\n${p.content}\n`;
    const w = await brokerWrite({ root: "DOC", rel, content, approvalId: ap.id, purpose: "vault_commit" });
    written.push({ rel, sha256: w.sha256 });
  }
  if (decision === "ONAY_SKILL" || decision === "ONAY_ORTAK") {
    const id = slug(p.title).toLowerCase();
    const rel = `skills_shared/custom_skills/${id}.md`;
    const w = await brokerWrite({ root: "SYSTEM", rel, content: `# Skill: ${id}\n(kaynak: ${p.week} ${p.unit}, onay #${ap.id})\n\n${p.content}\n`, approvalId: ap.id, purpose: "skill_commit" });
    const regAbs = path.join(rootDir("SYSTEM"), "skills_shared", "registry_skills.json");
    const reg = JSON.parse(fs.readFileSync(regAbs, "utf8")) as { skills: Record<string, unknown>[] };
    reg.skills.push({ id, file: `custom_skills/${id}.md`, owner: p.unit, status: "CUSTOM_APPROVED", approval: ap.id, sha256: w.sha256 });
    const r = await brokerWrite({ root: "SYSTEM", rel: "skills_shared/registry_skills.json", content: JSON.stringify(reg, null, 2), approvalId: ap.id, purpose: "registry_update" });
    written.push({ rel, sha256: w.sha256 }, { rel: "skills_shared/registry_skills.json", sha256: r.sha256 });
  }
  await db.update(hoNotes).set({ status: "APPROVED" }).where(eq(hoNotes.id, p.noteId));
  return { ok: true, written };
}

export async function archiveWeek(week: string) {
  const src = safeResolve("DOC", `01_VAULT/00_Haftalik_Not_Defterleri/${week}`);
  if (!src || !fs.existsSync(src)) throw new HoError("NOT_FOUND", "Hafta klasoru yok");
  let n = 0;
  for (const f of walk(src)) {
    const rel = path.relative(src, f).replace(/\\/g, "/");
    await brokerWrite({ root: "DOC", rel: `01_VAULT/00_Haftalik_Not_Defterleri/ARSIV/${week}/${rel}`, content: fs.readFileSync(f), purpose: "weekly_archive" });
    n++;
  }
  await audit("BROKER", "WEEK_ARCHIVED", { week, files: n, deleted: 0 });
  return { files: n };
}

type Node = { id: string; title: string; unit: string; sha256: string };
type Edge = { from: string; to: string; type: string };

export async function graphify() {
  const vault = safeResolve("DOC", "01_VAULT")!;
  const files = walk(vault).filter((f) => f.endsWith(".md") && !f.includes("00_Haftalik_Not_Defterleri"));
  const nodes: Node[] = [];
  const texts = new Map<string, string>();
  for (const f of files) {
    const rel = path.relative(vault, f).replace(/\\/g, "/");
    const txt = fs.readFileSync(f, "utf8");
    texts.set(rel, txt);
    nodes.push({ id: rel, title: path.basename(f, ".md"), unit: rel.split("/")[0], sha256: sha256(fs.readFileSync(f)) });
  }
  const edges: Edge[] = [];
  for (const n of nodes) {
    edges.push({ from: n.id, to: `unit:${n.unit}`, type: "in_unit" });
    for (const m of texts.get(n.id)!.matchAll(/\[\[([^\]]+)\]\]/g)) {
      const target = slug(m[1]);
      const hit = nodes.find((x) => x.id !== n.id && (slug(x.title) === target || slug(x.title).endsWith("_" + target)));
      if (hit) edges.push({ from: n.id, to: hit.id, type: "links_to" });
    }
  }
  const graph = { generated: nowIso(), note: "Turetilmis ozet; asil dogruluk kaynagi 01_VAULT dosyalari ve sha256 degerleridir", nodes, edges };
  const w = await brokerWrite({ root: "DOC", rel: "05_GRAPH/graph.json", content: JSON.stringify(graph, null, 2), purpose: "graphify" });
  await brokerWrite({
    root: "DOC",
    rel: "05_GRAPH/GRAPH_OZET.md",
    content: `# Graphify ozeti\nnode: ${nodes.length}\nedge: ${edges.length}\n\n${edges.filter((e) => e.type === "links_to").map((e) => `- ${e.from} -> ${e.to}`).join("\n")}\n`,
    purpose: "graphify",
  });
  await audit("BROKER", "GRAPHIFY_UPDATED", { nodes: nodes.length, edges: edges.length, sha256: w.sha256 });
  return { nodes, edges, sha256: w.sha256 };
}

export async function verifyGraph() {
  const abs = safeResolve("DOC", "05_GRAPH/graph.json")!;
  const g = JSON.parse(fs.readFileSync(abs, "utf8")) as { nodes: Node[] };
  const bad: string[] = [];
  for (const n of g.nodes) {
    const f = safeResolve("DOC", `01_VAULT/${n.id}`);
    if (!f || !fs.existsSync(f) || sha256(fs.readFileSync(f)) !== n.sha256) bad.push(n.id);
  }
  return { checked: g.nodes.length, mismatches: bad };
}

export async function listNotes() {
  return db.select().from(hoNotes).orderBy(desc(hoNotes.id)).limit(50);
}
