import fs from "fs";
import path from "path";
import { loadConfig, normRel, rootDir, safeResolve, walk, type RootKey } from "./paths";
import { redact } from "./secrets";
import { sha256 } from "./util";

type UnitCfg = {
  id: string;
  name: string;
  vault_dir: string;
  note_file: string;
  keywords: string[];
};

type MasterCfg = {
  system: string;
  version: string;
  owner_business: string;
  final_authority: string;
  units: UnitCfg[];
  devices: Record<string, { role: string; host: string; note?: string }>;
};

type RouterCfg = {
  default_tier: string;
  tiers: Record<string, { provider: string; description: string; model_id?: string | null; model_id_status?: string; base_url?: string }>;
};

type SkillsCfg = {
  skills: { id: string; file: string; owner: string; status: string; approval?: number; sha256?: string }[];
};

type McpCfg = {
  servers: { id: string; description: string; access: string; scopes: string[]; status: string; allowed_clients: string[] }[];
};

export type VaultFileInfo = {
  rel: string; // relative to DOC root
  vaultRel: string; // relative to 01_VAULT
  name: string;
  folder: string;
  size: number;
  mtime: string;
  sha256: string;
  graphStatus: "VERIFIED" | "MISMATCH" | "UNINDEXED" | "NOTEBOOK";
  meta: Record<string, string>;
};

export type VaultFolderInfo = {
  key: string;
  label: string;
  rel: string;
  unitId: string | null;
  kind: "UNIT" | "WEEKLY" | "ARCHIVE" | "EDUCATION";
  fileCount: number;
  totalBytes: number;
  verifiedCount: number;
  mismatchCount: number;
  files: VaultFileInfo[];
};

export type DocZoneInfo = {
  id: string;
  label: string;
  rel: string;
  policy: string;
  trust: "CANONICAL" | "UNTRUSTED" | "DRAFT" | "APPROVAL" | "DERIVED" | "MEDIA" | "PROJECT" | "EVIDENCE";
  fileCount: number;
  totalBytes: number;
  sampleFiles: { rel: string; name: string; size: number; mtime: string; sha256: string }[];
};

export type GraphData = {
  exists: boolean;
  generated: string | null;
  note: string | null;
  nodes: { id: string; title: string; unit: string; sha256: string; liveOk: boolean }[];
  edges: { from: string; to: string; type: string }[];
  checked: number;
  mismatches: string[];
  unindexed: string[];
  sha256: string | null;
};

function parseFrontmatter(txt: string): Record<string, string> {
  if (!txt.startsWith("---\n")) return {};
  const end = txt.indexOf("\n---", 4);
  if (end === -1) return {};
  const out: Record<string, string> = {};
  for (const line of txt.slice(4, end).split("\n")) {
    const idx = line.indexOf(":");
    if (idx > 0) {
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim();
      if (k && v) out[k] = v;
    }
  }
  return out;
}

function readJsonSafe<T>(abs: string, fallback: T): T {
  try {
    if (!fs.existsSync(abs)) return fallback;
    return JSON.parse(fs.readFileSync(abs, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function countDirFiles(root: RootKey, rel: string, excludeSidecars = false) {
  const abs = safeResolve(root, rel);
  if (!abs || !fs.existsSync(abs)) return { count: 0, bytes: 0, files: [] as string[] };
  const files = walk(abs).filter((f) => (!excludeSidecars ? true : !f.endsWith(".sha256")));
  let bytes = 0;
  for (const f of files) {
    try {
      bytes += fs.statSync(f).size;
    } catch {
      /* ignore */
    }
  }
  return { count: files.length, bytes, files };
}

export function getGraphData(): GraphData {
  const abs = safeResolve("DOC", "05_GRAPH/graph.json");
  const vaultAbs = safeResolve("DOC", "01_VAULT")!;
  const vaultMd = fs.existsSync(vaultAbs)
    ? walk(vaultAbs)
        .filter((f) => f.endsWith(".md") && !f.includes("00_Haftalik_Not_Defterleri"))
        .map((f) => path.relative(vaultAbs, f).replace(/\\/g, "/"))
    : [];

  if (!abs || !fs.existsSync(abs)) {
    return {
      exists: false,
      generated: null,
      note: null,
      nodes: [],
      edges: [],
      checked: 0,
      mismatches: [],
      unindexed: vaultMd,
      sha256: null,
    };
  }
  const raw = fs.readFileSync(abs);
  const g = readJsonSafe<{ generated?: string; note?: string; nodes?: { id: string; title: string; unit: string; sha256: string }[]; edges?: { from: string; to: string; type: string }[] }>(abs, {});
  const mismatches: string[] = [];
  const indexed = new Set<string>();
  const nodes = (g.nodes ?? []).map((n) => {
    indexed.add(n.id);
    const f = safeResolve("DOC", `01_VAULT/${n.id}`);
    const liveOk = !!(f && fs.existsSync(f) && sha256(fs.readFileSync(f)) === n.sha256);
    if (!liveOk) mismatches.push(n.id);
    return { ...n, liveOk };
  });
  const unindexed = vaultMd.filter((id) => !indexed.has(id));
  return {
    exists: true,
    generated: g.generated ?? null,
    note: g.note ?? null,
    nodes,
    edges: g.edges ?? [],
    checked: nodes.length,
    mismatches,
    unindexed,
    sha256: sha256(raw),
  };
}

export function getDocZones(): DocZoneInfo[] {
  const defs: { id: string; label: string; rel: string; policy: string; trust: DocZoneInfo["trust"]; excludeSidecars?: boolean }[] = [
    { id: "01_VAULT", label: "01_VAULT · Kanonik Bilgi Tabanı", rel: "01_VAULT", policy: "Yalnızca Broker (OZKAN onaylı)", trust: "CANONICAL" },
    { id: "02_MAILBOX_IN", label: "02_MAILBOX_IN · Gelen Kutusu", rel: "02_MAILBOX_IN", policy: "GÜVENİLMEYEN veri girişi", trust: "UNTRUSTED" },
    { id: "03_OUTBOX_AJAN", label: "03_OUTBOX_AJAN · Ajan Taslakları", rel: "03_OUTBOX_AJAN", policy: "Ajan / Desktop yazabilir", trust: "DRAFT" },
    { id: "04_INBOX_ONAY", label: "04_INBOX_ONAY · Onay Paketleri", rel: "04_INBOX_ONAY", policy: "HERMES sunar, OZKAN karar verir", trust: "APPROVAL" },
    { id: "05_GRAPH", label: "05_GRAPH · Graphify Haritası", rel: "05_GRAPH", policy: "Türetilmiş özet (hash doğrulamalı)", trust: "DERIVED" },
    { id: "06_MEDYA_VE_VERI", label: "06_MEDYA_VE_VERI · Medya & Veri", rel: "06_MEDYA_VE_VERI", policy: "Broker aktarımı (lowres/highres)", trust: "MEDIA" },
    { id: "07_PROJELER", label: "07_PROJELER · Onaylı Çıktılar", rel: "07_PROJELER", policy: "Yalnızca Broker (OZKAN onaylı)", trust: "PROJECT" },
    { id: "08_ARSIV_KANIT", label: "08_ARSIV_KANIT · Kanıt Arşivi", rel: "08_ARSIV_KANIT", policy: "SHA-256 yan dosyalı kanıt", trust: "EVIDENCE", excludeSidecars: true },
  ];
  const docBase = rootDir("DOC");
  return defs.map((d) => {
    const c = countDirFiles("DOC", d.rel, d.excludeSidecars);
    const sampleFiles = c.files
      .map((f) => {
        const st = fs.statSync(f);
        return {
          rel: path.relative(docBase, f).replace(/\\/g, "/"),
          name: path.basename(f),
          size: st.size,
          mtime: st.mtime.toISOString(),
          sha256: st.size < 2_000_000 ? sha256(fs.readFileSync(f)) : "large",
        };
      })
      .sort((a, b) => b.mtime.localeCompare(a.mtime))
      .slice(0, 12);
    return { id: d.id, label: d.label, rel: d.rel, policy: d.policy, trust: d.trust, fileCount: c.count, totalBytes: c.bytes, sampleFiles };
  });
}

export function getSystemSummary() {
  const sysBase = rootDir("SYSTEM");
  const skills = readJsonSafe<SkillsCfg>(path.join(sysBase, "skills_shared", "registry_skills.json"), { skills: [] });
  const mcp = readJsonSafe<McpCfg>(path.join(sysBase, "mcp", "mcp_registry.json"), { servers: [] });
  const router = readJsonSafe<RouterCfg>(path.join(sysBase, "models_router", "router_config.json"), { default_tier: "fast_cloud", tiers: {} });
  const anchorsPath = path.join(sysBase, "logs", "anchors.txt");
  const anchorsCount = fs.existsSync(anchorsPath) ? fs.readFileSync(anchorsPath, "utf8").split("\n").filter(Boolean).length : 0;
  const paramLocks = countDirFiles("SYSTEM", "broker/param_locks").count;
  const quarantineFiles = countDirFiles("SYSTEM", "broker/quarantine").count;
  const approvalsState = countDirFiles("SYSTEM", "broker/approvals_state").count;
  const proofs = countDirFiles("SYSTEM", "opencode_ops/test_proofs").count;
  const activeTickets = countDirFiles("SYSTEM", "opencode_ops/active_tickets").count;
  const localLowres = countDirFiles("LOCAL", "gpu_work/stage1_lowres").count;
  const localHighres = countDirFiles("LOCAL", "gpu_work/stage2_highres").count;
  return {
    skills: skills.skills ?? [],
    mcp: mcp.servers ?? [],
    router,
    anchorsCount,
    paramLocks,
    quarantineFiles,
    approvalsState,
    proofs,
    activeTickets,
    localLowres,
    localHighres,
  };
}

export function getVaultSnapshot() {
  const master = loadConfig<MasterCfg>("config_master.json");
  const graph = getGraphData();
  const graphMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const docBase = rootDir("DOC");
  const vaultBase = safeResolve("DOC", "01_VAULT")!;

  const folderDefs: { key: string; label: string; rel: string; unitId: string | null; kind: VaultFolderInfo["kind"] }[] = [
    { key: "00_Haftalik_Not_Defterleri", label: "Haftalık Not Defterleri", rel: "01_VAULT/00_Haftalik_Not_Defterleri", unitId: null, kind: "WEEKLY" },
    ...master.units.map((u) => ({
      key: u.vault_dir,
      label: `${u.id} · ${u.name}`,
      rel: `01_VAULT/${u.vault_dir}`,
      unitId: u.id,
      kind: "UNIT" as const,
    })),
    { key: "90_EGITIM", label: "90_EGITIM · Eğitim & Referans", rel: "01_VAULT/90_EGITIM", unitId: null, kind: "EDUCATION" },
  ];

  const folders: VaultFolderInfo[] = [];
  let totalFiles = 0;
  let canonicalFiles = 0;
  let weeklyFiles = 0;
  let archiveFiles = 0;
  let totalBytes = 0;

  for (const fd of folderDefs) {
    const abs = safeResolve("DOC", fd.rel);
    const rawFiles = abs && fs.existsSync(abs) ? walk(abs) : [];
    const files: VaultFileInfo[] = [];
    let bytes = 0;
    let verifiedCount = 0;
    let mismatchCount = 0;

    for (const f of rawFiles) {
      const st = fs.statSync(f);
      const buf = fs.readFileSync(f);
      const h = sha256(buf);
      const rel = path.relative(docBase, f).replace(/\\/g, "/");
      const vaultRel = path.relative(vaultBase, f).replace(/\\/g, "/");
      const isNotebook = vaultRel.startsWith("00_Haftalik_Not_Defterleri/");
      const isArchive = vaultRel.startsWith("00_Haftalik_Not_Defterleri/ARSIV/");
      let graphStatus: VaultFileInfo["graphStatus"] = "NOTEBOOK";
      if (!isNotebook) {
        const gn = graphMap.get(vaultRel);
        if (!gn) graphStatus = "UNINDEXED";
        else if (gn.sha256 === h) {
          graphStatus = "VERIFIED";
          verifiedCount++;
        } else {
          graphStatus = "MISMATCH";
          mismatchCount++;
        }
      }
      const meta = f.endsWith(".md") && st.size < 200_000 ? parseFrontmatter(buf.toString("utf8")) : {};
      files.push({
        rel,
        vaultRel,
        name: path.basename(f),
        folder: fd.key,
        size: st.size,
        mtime: st.mtime.toISOString(),
        sha256: h,
        graphStatus,
        meta,
      });
      bytes += st.size;
      totalFiles++;
      totalBytes += st.size;
      if (isArchive) archiveFiles++;
      else if (isNotebook) weeklyFiles++;
      else canonicalFiles++;
    }
    files.sort((a, b) => b.mtime.localeCompare(a.mtime));
    folders.push({ ...fd, fileCount: files.length, totalBytes: bytes, verifiedCount, mismatchCount, files });
  }

  // Distinct active weeks inside 00_Haftalik_Not_Defterleri
  const wkAbs = safeResolve("DOC", "01_VAULT/00_Haftalik_Not_Defterleri");
  const weeks = wkAbs && fs.existsSync(wkAbs)
    ? fs
        .readdirSync(wkAbs, { withFileTypes: true })
        .filter((e) => e.isDirectory() && e.name !== "ARSIV")
        .map((e) => e.name)
        .sort()
        .reverse()
    : [];
  const arAbs = safeResolve("DOC", "01_VAULT/00_Haftalik_Not_Defterleri/ARSIV");
  const archivedWeeks = arAbs && fs.existsSync(arAbs)
    ? fs
        .readdirSync(arAbs, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort()
        .reverse()
    : [];

  const integrity: "HEALTHY" | "MISMATCH" | "STALE" | "EMPTY" =
    graph.mismatches.length > 0
      ? "MISMATCH"
      : canonicalFiles === 0
        ? "EMPTY"
        : graph.unindexed.length > 0 || !graph.exists
          ? "STALE"
          : "HEALTHY";

  return {
    integrity,
    totals: { totalFiles, canonicalFiles, weeklyFiles, archiveFiles, totalBytes },
    weeks,
    archivedWeeks,
    folders,
    graph,
    docZones: getDocZones(),
    system: getSystemSummary(),
  };
}

export function getVaultSummaryLite() {
  const master = loadConfig<MasterCfg>("config_master.json");
  const graph = getGraphData();
  const perUnit: Record<string, { files: number; bytes: number }> = {};
  let canonicalFiles = 0;
  let totalBytes = 0;
  for (const u of master.units) {
    const c = countDirFiles("DOC", `01_VAULT/${u.vault_dir}`);
    perUnit[u.id] = { files: c.count, bytes: c.bytes };
    canonicalFiles += c.count;
    totalBytes += c.bytes;
  }
  const edu = countDirFiles("DOC", "01_VAULT/90_EGITIM");
  canonicalFiles += edu.count;
  totalBytes += edu.bytes;
  const wk = countDirFiles("DOC", "01_VAULT/00_Haftalik_Not_Defterleri");
  const ar = countDirFiles("DOC", "01_VAULT/00_Haftalik_Not_Defterleri/ARSIV");
  const integrity: "HEALTHY" | "MISMATCH" | "STALE" | "EMPTY" =
    graph.mismatches.length > 0
      ? "MISMATCH"
      : canonicalFiles === 0
        ? "EMPTY"
        : graph.unindexed.length > 0 || !graph.exists
          ? "STALE"
          : "HEALTHY";

  const zones = [
    ["01_VAULT", "Vault", canonicalFiles + wk.count],
    ["02_MAILBOX_IN", "Mailbox", countDirFiles("DOC", "02_MAILBOX_IN").count],
    ["03_OUTBOX_AJAN", "Outbox", countDirFiles("DOC", "03_OUTBOX_AJAN").count],
    ["04_INBOX_ONAY", "Onay Kutusu", countDirFiles("DOC", "04_INBOX_ONAY").count],
    ["05_GRAPH", "Graph", countDirFiles("DOC", "05_GRAPH").count],
    ["06_MEDYA_VE_VERI", "Medya & Veri", countDirFiles("DOC", "06_MEDYA_VE_VERI").count],
    ["07_PROJELER", "Projeler", countDirFiles("DOC", "07_PROJELER").count],
    ["08_ARSIV_KANIT", "Kanıt", countDirFiles("DOC", "08_ARSIV_KANIT", true).count],
  ].map(([id, label, count]) => ({ id: String(id), label: String(label), count: Number(count) }));

  return {
    integrity,
    canonicalFiles,
    weeklyFiles: Math.max(0, wk.count - ar.count),
    archiveFiles: ar.count,
    educationFiles: edu.count,
    totalBytes,
    perUnit,
    graphNodes: graph.nodes.length,
    graphEdges: graph.edges.length,
    graphMismatches: graph.mismatches.length,
    graphUnindexed: graph.unindexed.length,
    graphGenerated: graph.generated,
    zones,
  };
}

const ALLOWED_SYSTEM_PREFIXES = [
  "skills_shared/",
  "mcp/",
  "models_router/",
  "core/config_master.json",
  "broker/param_locks/",
  "broker/approvals_state/",
  "opencode_ops/test_proofs/",
  "opencode_ops/active_tickets/",
  "logs/anchors.txt",
  "logs/gamer_sync.log",
];

export function readSafeFile(rootIn: string, relIn: string) {
  const root: RootKey | null = rootIn === "DOC" ? "DOC" : rootIn === "SYSTEM" ? "SYSTEM" : null;
  if (!root) return null;
  const rel = normRel(relIn);
  if (root === "SYSTEM" && !ALLOWED_SYSTEM_PREFIXES.some((p) => rel === p || rel.startsWith(p))) return null;
  const abs = safeResolve(root, rel);
  if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return null;
  const st = fs.statSync(abs);
  const buf = fs.readFileSync(abs);
  const max = 200_000;
  const truncated = buf.length > max;
  const text = redact(buf.subarray(0, max).toString("utf8"));
  return {
    root,
    rel,
    name: path.basename(abs),
    size: st.size,
    mtime: st.mtime.toISOString(),
    sha256: sha256(buf),
    truncated,
    content: text,
    meta: abs.endsWith(".md") ? parseFrontmatter(text) : {},
  };
}

const OUTPUT_ZONES = ["03_OUTBOX_AJAN", "06_MEDYA_VE_VERI"];
const RAW_MIME: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml",
  mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime",
  mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", m4a: "audio/mp4", aac: "audio/aac", flac: "audio/flac",
  pdf: "application/pdf",
};

/** Çıktı alanı: 03_OUTBOX_AJAN + 06_MEDYA_VE_VERI altındaki tüm dosyalar (yeni → eski). */
export function listOutputs() {
  const out: { rel: string; name: string; size: number; mtime: string; ext: string; zone: string }[] = [];
  for (const z of OUTPUT_ZONES) {
    const abs = safeResolve("DOC", z);
    if (!abs || !fs.existsSync(abs)) continue;
    for (const f of walk(abs)) {
      const st = fs.statSync(f);
      const rel = path.relative(rootDir("DOC"), f).replace(/\\/g, "/");
      out.push({ rel, name: path.basename(f), size: st.size, mtime: st.mtime.toISOString(), ext: path.extname(f).toLowerCase().slice(1), zone: z });
    }
  }
  out.sort((a, b) => b.mtime.localeCompare(a.mtime));
  return out.slice(0, 300);
}

/** Medya önizlemesi için ham okuma: yalnız çıktı bölgeleri, yalnız dosya. */
export function readOutputRaw(relIn: string): { buf: Buffer; mime: string } | null {
  const rel = normRel(relIn);
  if (!OUTPUT_ZONES.some((z) => rel === z || rel.startsWith(z + "/"))) return null;
  const abs = safeResolve("DOC", rel);
  if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return null;
  const ext = path.extname(abs).toLowerCase().slice(1);
  return { buf: fs.readFileSync(abs), mime: RAW_MIME[ext] ?? "application/octet-stream" };
}

export function buildUnitsOverview(args: {
  orders: { id: number; code: string; title: string; unit: string; kind: string; status: string; updatedAt: Date | string }[];
  pending: { id: number; orderId: number | null; kind: string; title: string; payload: unknown }[];
  notes: { id: number; week: string; unit: string; tag: string; title: string; status: string; createdAt: Date | string }[];
  jobs: { id: number; code: string; stage: string; status: string; halted: boolean }[];
  quarantineCount: number;
  auditCount: number;
  tickets: { id: number; status: string }[];
  gamerOnline: boolean;
  gamerMode: string;
  killed: boolean;
  vaultPerUnit: Record<string, { files: number; bytes: number }>;
}) {
  const master = loadConfig<MasterCfg>("config_master.json");
  const outbox = countDirFiles("DOC", "03_OUTBOX_AJAN").files.map((f) => path.basename(f));
  const orderById = new Map(args.orders.map((o) => [o.id, o]));

  const descriptions: Record<string, { short: string; role: string; route: string; device: string }> = {
    "BIRIM-01": { short: "İçerik & Marka", role: "Senaryo, storyboard, sosyal medya, marka rehberi ve sunum", route: "fast_cloud", device: "MONSTER" },
    "BIRIM-02": { short: "Web, SEO & SaaS", role: "Açılış sayfaları, teknik SEO, GEO görünürlüğü ve mikro-SaaS", route: "fast_cloud", device: "MONSTER" },
    "BIRIM-03": { short: "Pazar, B2B & POD", role: "Rakip analizi, lead/B2B teklif, e-ticaret ve POD fiyatlama", route: "fast_cloud", device: "MONSTER" },
    "BIRIM-04": { short: "İstihbarat & Analiz", role: "Trend/haber tarama, transkript analizi, model/skill güncelleme", route: "deep_cloud", device: "MONSTER" },
    "BIRIM-05": { short: "Yerel GPU Üssü", role: "ComfyUI, yerel LLM, DRAFT_LOWRES → FINAL_HIGHRES render", route: "local_gpu", device: "TOZ-GAMER" },
    "BIRIM-06": { short: "Güvenlik & Broker", role: "Tek yazma kapısı, SHA-256 audit, Sentinel, karantina ve KPI", route: "core_guard", device: "MONSTER" },
  };

  return master.units.map((u) => {
    const uOrders = args.orders.filter((o) => o.unit === u.id);
    const completed = uOrders.filter((o) => o.status === "COMPLETED" || o.status === "APPLIED").length;
    const waiting = uOrders.filter((o) => o.status === "WAITING_APPROVAL").length;
    const queued = uOrders.filter((o) => o.status === "QUEUED_GPU" || o.status === "DISPATCHED").length;
    const failed = uOrders.filter((o) => o.status === "REJECTED" || o.status === "CANCELLED" || o.status === "FAILED").length;

    const uPending = args.pending.filter((a) => {
      if (a.orderId && orderById.get(a.orderId)?.unit === u.id) return true;
      const p = a.payload as { unit?: string };
      if (p?.unit === u.id) return true;
      if (u.id === "BIRIM-06" && a.kind === "OPENCODE_PROMOTION") return true;
      return false;
    });

    const uNotes = args.notes.filter((n) => n.unit === u.id);
    const candidates = uNotes.filter((n) => (n.tag === "VAULT_ADAY" || n.tag === "SKILL_ADAY") && (n.status === "OPEN" || n.status === "CANDIDATE")).length;
    const vault = args.vaultPerUnit[u.id] ?? { files: 0, bytes: 0 };
    const outboxCount = outbox.filter((name) => name.includes(`_${u.id}_`)).length;

    const runningJobs = u.id === "BIRIM-05" ? args.jobs.filter((j) => j.status === "RUNNING").length : 0;
    const queuedJobs = u.id === "BIRIM-05" ? args.jobs.filter((j) => j.status === "QUEUED" || j.status === "READY_TO_START").length : 0;
    const failedJobs = u.id === "BIRIM-05" ? args.jobs.filter((j) => j.status === "FAILED").length : 0;
    const openTickets = u.id === "BIRIM-06" ? args.tickets.filter((t) => t.status !== "LIVE" && t.status !== "REJECTED").length : 0;

    let health: "STOPPED" | "RUNNING" | "WAITING_APPROVAL" | "QUEUED" | "ATTENTION" | "ACTIVE" | "IDLE" = "IDLE";
    if (args.killed) health = "STOPPED";
    else if (runningJobs > 0) health = "RUNNING";
    else if (uPending.length > 0 || waiting > 0) health = "WAITING_APPROVAL";
    else if (u.id === "BIRIM-05" && !args.gamerOnline && queuedJobs > 0) health = "ATTENTION";
    else if (u.id === "BIRIM-05" ? queuedJobs > 0 : queued > 0) health = "QUEUED";
    else if (u.id === "BIRIM-06" && (args.quarantineCount > 0 || openTickets > 0)) health = "ACTIVE";
    else if (completed > 0 || vault.files > 0 || uNotes.length > 0) health = "ACTIVE";

    const latestOrder = uOrders[0];
    const latestNote = uNotes[0];
    const latestActivity = latestOrder
      ? { kind: "order", text: `${latestOrder.code}: ${latestOrder.title}`, status: latestOrder.status }
      : latestNote
        ? { kind: "note", text: `[${latestNote.tag}] ${latestNote.title}`, status: latestNote.status }
        : u.id === "BIRIM-06"
          ? { kind: "guard", text: `${args.auditCount} audit kaydı · ${args.quarantineCount} karantina`, status: args.killed ? "STOPPED" : "OK" }
          : null;

    const meta = descriptions[u.id] ?? { short: u.name, role: u.name, route: "fast_cloud", device: "MONSTER" };

    return {
      id: u.id,
      name: u.name,
      shortName: meta.short,
      role: meta.role,
      route: meta.route,
      device: meta.device,
      vaultDir: u.vault_dir,
      noteFile: u.note_file,
      keywords: u.keywords,
      health,
      counts: {
        orders: uOrders.length,
        completed,
        waiting,
        queued,
        failed,
        pendingApprovals: uPending.length,
        notes: uNotes.length,
        candidates,
        vaultFiles: vault.files,
        vaultBytes: vault.bytes,
        outbox: outboxCount,
      },
      extra:
        u.id === "BIRIM-05"
          ? { gamerOnline: args.gamerOnline, gamerMode: args.gamerMode, runningJobs, queuedJobs, failedJobs, totalJobs: args.jobs.length }
          : u.id === "BIRIM-06"
            ? { quarantine: args.quarantineCount, audit: args.auditCount, openTickets }
            : null,
      latestActivity,
    };
  });
}
