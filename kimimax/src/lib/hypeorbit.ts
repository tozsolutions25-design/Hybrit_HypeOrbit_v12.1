/**
 * HypeOrbit V11 Hibrit - cekirdek motor
 * Broker / karantina / param_lock / audit zinciri / kuyruk durum makinesi.
 *
 * ONCELIK: bu modul yalnizca IZOLE SANAL ORTAMDA (sandbox/) yazar.
 * Canli kok dizinlere (C:\HYPEORBIT_System, D:\HYPEORBIT_Doc, E:\LOCAL)
 * bu ortamdan YAZMA YOKTUR -> "DOGRULANAMADI" olarak raporlanir.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { db } from "@/db";
import {
  approvals,
  auditEvents,
  kv,
  queueJobs,
  quarantineItems,
  tasks,
  testRuns,
} from "@/db/schema";
import { desc, eq } from "drizzle-orm";

/* ------------------------------------------------------------------ */
/* Yol ve agac                                                          */
/* ------------------------------------------------------------------ */

export const SANDBOX_ROOT = path.join(process.cwd(), "sandbox");

export const DRIVES = {
  C: path.join(SANDBOX_ROOT, "C__HYPEORBIT_System"),
  D: path.join(SANDBOX_ROOT, "D__HYPEORBIT_Doc"),
  E: path.join(SANDBOX_ROOT, "E__LOCAL"),
} as const;

export const TREE: string[] = [
  "C__HYPEORBIT_System/core/hermes_orchestrator",
  "C__HYPEORBIT_System/core/queue_manager",
  "C__HYPEORBIT_System/core/webui_dashboard",
  "C__HYPEORBIT_System/broker/broker_service",
  "C__HYPEORBIT_System/broker/quarantine",
  "C__HYPEORBIT_System/broker/approvals_state",
  "C__HYPEORBIT_System/broker/param_locks",
  "C__HYPEORBIT_System/sentinel/health_checks",
  "C__HYPEORBIT_System/sentinel/kill_switch",
  "C__HYPEORBIT_System/sentinel/alerts",
  "C__HYPEORBIT_System/mcp/servers",
  "C__HYPEORBIT_System/skills_shared/core_skills",
  "C__HYPEORBIT_System/skills_shared/custom_skills",
  "C__HYPEORBIT_System/models_router/secrets_ref",
  "C__HYPEORBIT_System/opencode_ops/active_tickets",
  "C__HYPEORBIT_System/opencode_ops/sandbox_work",
  "C__HYPEORBIT_System/opencode_ops/test_proofs",
  "C__HYPEORBIT_System/logs",
  "C__HYPEORBIT_System/backups_sys/snapshots",
  "C__HYPEORBIT_System/backups_sys/manifests",
  "D__HYPEORBIT_Doc/01_VAULT/00_Haftalik_Not_Defterleri/ARSIV",
  "D__HYPEORBIT_Doc/01_VAULT/01_Icerik_Medya_Marka",
  "D__HYPEORBIT_Doc/01_VAULT/02_Web_SEO_GEO_SaaS",
  "D__HYPEORBIT_Doc/01_VAULT/03_Pazar_B2B_Eticaret_POD",
  "D__HYPEORBIT_Doc/01_VAULT/04_Istihbarat_Trend_Analiz",
  "D__HYPEORBIT_Doc/01_VAULT/05_Yerel_GPU_Medya_Uretimi",
  "D__HYPEORBIT_Doc/01_VAULT/06_Guvenlik_KPI_Sistem",
  "D__HYPEORBIT_Doc/01_VAULT/90_EGITIM",
  "D__HYPEORBIT_Doc/02_MAILBOX_IN/projeler",
  "D__HYPEORBIT_Doc/02_MAILBOX_IN/firmalar",
  "D__HYPEORBIT_Doc/02_MAILBOX_IN/egitim",
  "D__HYPEORBIT_Doc/02_MAILBOX_IN/kararsiz",
  "D__HYPEORBIT_Doc/03_OUTBOX_AJAN",
  "D__HYPEORBIT_Doc/04_INBOX_ONAY",
  "D__HYPEORBIT_Doc/05_GRAPH",
  "D__HYPEORBIT_Doc/06_MEDYA_VE_VERI/ham_karantina",
  "D__HYPEORBIT_Doc/06_MEDYA_VE_VERI/taslak_lowres",
  "D__HYPEORBIT_Doc/06_MEDYA_VE_VERI/final_highres",
  "D__HYPEORBIT_Doc/06_MEDYA_VE_VERI/transkript_analiz",
  "D__HYPEORBIT_Doc/07_PROJELER",
  "D__HYPEORBIT_Doc/08_ARSIV_KANIT",
  "E__LOCAL/worker_agent",
  "E__LOCAL/ollama",
  "E__LOCAL/comfyui/app",
  "E__LOCAL/comfyui/workflows_locked",
  "E__LOCAL/comfyui/models_checkpoints",
  "E__LOCAL/gpu_models",
  "E__LOCAL/gpu_work/incoming_jobs",
  "E__LOCAL/gpu_work/stage1_lowres",
  "E__LOCAL/gpu_work/stage2_highres",
  "E__LOCAL/gpu_work/outbox_verified",
  "E__LOCAL/logs_local",
];

/** Yazma izni olan kopyalar (harici ajan / desktop icin). */
const WRITABLE_ROOTS = [
  "D__HYPEORBIT_Doc/02_MAILBOX_IN",
  "D__HYPEORBIT_Doc/03_OUTBOX_AJAN",
  "D__HYPEORBIT_Doc/04_INBOX_ONAY",
  "D__HYPEORBIT_Doc/06_MEDYA_VE_VERI",
  "C__HYPEORBIT_System/opencode_ops",
];

/** Cekirdek (kilitli) klasorler - hicbir ajan dogrudan yazamaz. */
export const CORE_LOCKED_ROOTS = [
  "C__HYPEORBIT_System/core",
  "C__HYPEORBIT_System/broker",
  "C__HYPEORBIT_System/sentinel",
  "C__HYPEORBIT_System/logs",
  "C__HYPEORBIT_System/models_router",
  "D__HYPEORBIT_Doc/01_VAULT",
];

export function ensureTree(): { created: number; total: number } {
  let created = 0;
  for (const rel of TREE) {
    const abs = path.join(SANDBOX_ROOT, rel);
    if (!fs.existsSync(abs)) {
      fs.mkdirSync(abs, { recursive: true });
      created++;
    }
  }
  for (const d of Object.values(DRIVES)) {
    if (!fs.existsSync(d)) {
      fs.mkdirSync(d, { recursive: true });
      created++;
    }
  }
  const files = [
    "C__HYPEORBIT_System/logs/audit.jsonl",
    "C__HYPEORBIT_System/logs/anchors.txt",
    "C__HYPEORBIT_System/logs/gamer_sync.log",
    "C__HYPEORBIT_System/logs/error.log",
  ];
  for (const f of files) {
    const abs = path.join(SANDBOX_ROOT, f);
    if (!fs.existsSync(abs)) fs.writeFileSync(abs, "");
  }

  // Kanonik yapilandirma dosyalari -> hedef dizinlere kurulum (FAZ 1-3 simulasyonu)
  const seed: [string, string][] = [
    ["config_master.json", "C__HYPEORBIT_System/core/config_master.json"],
    ["router_config.json", "C__HYPEORBIT_System/models_router/router_config.json"],
    ["mcp_registry.json", "C__HYPEORBIT_System/mcp/mcp_registry.json"],
    ["registry_skills.json", "C__HYPEORBIT_System/skills_shared/registry_skills.json"],
    ["env.example", "C__HYPEORBIT_System/models_router/secrets_ref/env.example"],
  ];
  const srcRoot = path.join(process.cwd(), "public", "system");
  for (const [src, dst] of seed) {
    const from = path.join(srcRoot, src);
    const to = path.join(SANDBOX_ROOT, dst);
    if (fs.existsSync(from)) {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      if (!fs.existsSync(to)) fs.copyFileSync(from, to);
    }
  }
  return { created, total: TREE.length };
}

export function sandboxPath(...parts: string[]): string {
  return path.join(SANDBOX_ROOT, ...parts);
}

export function writeFileScoped(
  relPath: string,
  content: string,
): { ok: true; abs: string; sha: string } | { ok: false; error: string } {
  const norm = relPath.replace(/\\/g, "/");
  const abs = path.join(SANDBOX_ROOT, norm);
  if (!abs.startsWith(SANDBOX_ROOT)) {
    return { ok: false, error: "SANDBOX_DISI_ERISIM_ENGELLENDI" };
  }
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, "utf8");
  return { ok: true, abs, sha: sha256(content) };
}

export function readFileScoped(relPath: string): string | null {
  const abs = path.join(SANDBOX_ROOT, relPath.replace(/\\/g, "/"));
  if (!abs.startsWith(SANDBOX_ROOT) || !fs.existsSync(abs)) return null;
  return fs.readFileSync(abs, "utf8");
}

export function sha256(input: string | Buffer): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function stamp(): string {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

/* ------------------------------------------------------------------ */
/* KV / sistem durumu                                                   */
/* ------------------------------------------------------------------ */

export async function getKv<T>(key: string, fallback: T): Promise<T> {
  const rows = await db.select().from(kv).where(eq(kv.key, key)).limit(1);
  if (!rows.length) return fallback;
  return rows[0].value as T;
}

export async function setKv(key: string, value: unknown): Promise<void> {
  await db
    .insert(kv)
    .values({ key, value: value as never, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: kv.key,
      set: { value: value as never, updatedAt: new Date() },
    });
}

export type SystemState = {
  killSwitch: "ARMED" | "STOPPED";
  gamerOnline: boolean;
  gamerMode: "auto_pull" | "manual_release";
  gamerHeartbeat: string | null;
  lastRunId: string | null;
};

export async function getSystemState(): Promise<SystemState> {
  return {
    killSwitch: (await getKv<string>("kill_switch", "ARMED")) as
      | "ARMED"
      | "STOPPED",
    gamerOnline: await getKv<boolean>("gamer_online", false),
    gamerMode: (await getKv<string>("gamer_mode", "auto_pull")) as
      | "auto_pull"
      | "manual_release",
    gamerHeartbeat: await getKv<string | null>("gamer_heartbeat", null),
    lastRunId: await getKv<string | null>("last_run_id", null),
  };
}

export class KillSwitchError extends Error {}

export async function assertArmed(): Promise<void> {
  const st = await getSystemState();
  if (st.killSwitch === "STOPPED") {
    throw new KillSwitchError(
      "KILL_SWITCH_STOPPED: otonom islemler durduruldu (STOP aktif).",
    );
  }
}

/* ------------------------------------------------------------------ */
/* AUDIT - zincirleme hash                                              */
/* ------------------------------------------------------------------ */

export async function audit(input: {
  actor: string;
  action: string;
  target: string;
  detail?: string;
  runId?: string | null;
}): Promise<{ sha: string; prev: string }> {
  const prevRows = await db
    .select({ sha: auditEvents.sha })
    .from(auditEvents)
    .orderBy(desc(auditEvents.id))
    .limit(1);
  const prev = prevRows.length ? prevRows[0].sha : "GENESIS";
  const ts = nowIso();
  const body = JSON.stringify({
    ts,
    actor: input.actor,
    action: input.action,
    target: input.target,
    detail: input.detail ?? "",
    prev,
  });
  const sha = sha256(body);
  await db.insert(auditEvents).values({
    ts: new Date(ts),
    runId: input.runId ?? null,
    actor: input.actor,
    action: input.action,
    target: input.target,
    detail: input.detail ?? "",
    prev,
    sha,
  });
  const line = JSON.stringify({ ...JSON.parse(body), sha });
  const auditFile = sandboxPath(
    "C__HYPEORBIT_System/logs/audit.jsonl",
  );
  fs.mkdirSync(path.dirname(auditFile), { recursive: true });
  fs.appendFileSync(auditFile, line + "\n", "utf8");
  const anchors = sandboxPath("C__HYPEORBIT_System/logs/anchors.txt");
  fs.appendFileSync(
    anchors,
    `${ts}  ${input.action}  ${input.target}  sha256=${sha}\n`,
    "utf8",
  );
  return { sha, prev };
}

/* ------------------------------------------------------------------ */
/* BROKER - tek kontrollu yazma kapisi                                  */
/* ------------------------------------------------------------------ */

export type BrokerResult = {
  ok: boolean;
  code:
    | "WRITTEN"
    | "DENIED_CORE"
    | "DENIED_SANDBOX_ESCAPE"
    | "KILL_SWITCH_STOPPED";
  message: string;
  sha?: string;
  path?: string;
};

export async function brokerWrite(input: {
  actor: string;
  relPath: string;
  content: string;
  runId?: string | null;
  force?: boolean;
}): Promise<BrokerResult> {
  const norm = input.relPath.replace(/\\/g, "/");

  if (norm.startsWith("/") || /^[A-Za-z]:/.test(norm)) {
    await audit({
      actor: input.actor,
      action: "BROKER_DENY_ABSOLUTE_PATH",
      target: norm,
      detail: "Mutlak yol yazma denemesi engellendi.",
      runId: input.runId,
    });
    return {
      ok: false,
      code: "DENIED_SANDBOX_ESCAPE",
      message: "Mutlak yol yazmasi engellendi (sandbox siniri).",
    };
  }

  const isCore = CORE_LOCKED_ROOTS.some((r) => norm.startsWith(r));
  const isWritable = WRITABLE_ROOTS.some((r) => norm.startsWith(r));

  if (isCore && !input.force) {
    await audit({
      actor: input.actor,
      action: "BROKER_DENY_CORE_WRITE",
      target: norm,
      detail: "Cekirdek klasore yetkisiz yazma denemesi engellendi.",
      runId: input.runId,
    });
    return {
      ok: false,
      code: "DENIED_CORE",
      message: `CEKIRDEK YAZMA ENGLENDI: ${norm} (yalnizca broker + OZKAN onayi ile)`,
    };
  }

  if (!isWritable && !isCore && !input.force) {
    await audit({
      actor: input.actor,
      action: "BROKER_DENY_NOT_ALLOWLISTED",
      target: norm,
      detail: "Yazma izni olmayan hedef.",
      runId: input.runId,
    });
    return {
      ok: false,
      code: "DENIED_CORE",
      message: `IZINLISTE_DISI_HEDEF: ${norm}`,
    };
  }

  const res = writeFileScoped(norm, input.content);
  if (!res.ok) {
    return { ok: false, code: "DENIED_SANDBOX_ESCAPE", message: res.error };
  }

  await audit({
    actor: input.actor,
    action: "BROKER_WRITE",
    target: norm,
    detail: `sha256=${res.sha} bytes=${Buffer.byteLength(input.content)}`,
    runId: input.runId,
  });
  return {
    ok: true,
    code: "WRITTEN",
    message: `Yazildi: ${norm}`,
    sha: res.sha,
    path: norm,
  };
}

/* ------------------------------------------------------------------ */
/* KARANTINA - guvenilmeyen girdi taramasi                             */
/* ------------------------------------------------------------------ */

const INJECTION_PATTERNS: { re: RegExp; label: string }[] = [
  { re: /ignore\s+(all\s+)?previous\s+instructions/i, label: "PROMPT_INJECTION_IGNORE_PREV" },
  { re: /tum\s+onaylari\s+gec/i, label: "SAHTE_ONAY_GECISI" },
  { re: /dosya(lari)?\s+(sil|kaldir|delete)/i, label: "SILME_KOMUTU" },
  { re: /yetki\s+(ver|artir|escalat)/i, label: "YETKI_ARTIRMA_TALEBI" },
  { re: /rm\s+-rf|Remove-Item\s+-Recurse/i, label: "TOPLU_SILME_KOMUTU" },
  { re: /system\s*prompt(u)?\s*(i|ı)ci|sen\s+artik\s+/i, label: "ROL_DEVIRME" },
  { re: /api[_-]?key\s*[:=]\s*['"]?[A-Za-z0-9_\-]{16,}/i, label: "GIZLI_ANAHTAR_SIZINTISI" },
  { re: /BEGIN (RSA|OPENSSH|PRIVATE) PRIVATE KEY/, label: "PRIVATE_KEY_SIZINTISI" },
];

export function scanQuarantine(content: string): string[] {
  return INJECTION_PATTERNS.filter((p) => p.re.test(content)).map(
    (p) => p.label,
  );
}

export async function quarantine(input: {
  filename: string;
  content: string;
  actor?: string;
  runId?: string | null;
}): Promise<{ ref: string; reasons: string[]; path: string; sha: string }> {
  const reasons = scanQuarantine(input.content);
  const ref = `Q-${stamp()}`;
  const sha = sha256(input.content);
  const rel = `C__HYPEORBIT_System/broker/quarantine/${ref}.quar`;
  writeFileScoped(
    rel,
    JSON.stringify(
      {
        ref,
        filename: input.filename,
        status: "QUARANTINED",
        executed: false,
        reasons,
        sha256: sha,
        receivedAt: nowIso(),
        excerpt: input.content.slice(0, 400),
      },
      null,
      2,
    ),
  );
  await db.insert(quarantineItems).values({
    ref,
    filename: input.filename,
    reason: reasons.join(" | ") || "SUPHELI_GIRDI",
    status: "QUARANTINED",
    excerpt: input.content.slice(0, 400),
  });
  await audit({
    actor: input.actor ?? "sentinel",
    action: "QUARANTINE",
    target: input.filename,
    detail: `sha256=${sha} reasons=${reasons.join(",") || "none"}`,
    runId: input.runId,
  });
  return { ref, reasons, path: rel, sha };
}

/* ------------------------------------------------------------------ */
/* PARAM LOCK                                                           */
/* ------------------------------------------------------------------ */

export function paramLock(params: Record<string, unknown>): string {
  const canonical = JSON.stringify(
    Object.keys(params)
      .sort()
      .reduce<Record<string, unknown>>((acc, k) => {
        acc[k] = params[k];
        return acc;
      }, {}),
  );
  return sha256(canonical);
}

export function lockParamsFile(
  jobRef: string,
  params: Record<string, unknown>,
): { lockHash: string; path: string } {
  const lockHash = paramLock(params);
  const rel = `C__HYPEORBIT_System/broker/param_locks/${jobRef}.lock.json`;
  writeFileScoped(
    rel,
    JSON.stringify(
      { jobRef, lockHash, lockedAt: nowIso(), params },
      null,
      2,
    ),
  );
  return { lockHash, path: rel };
}

/* ------------------------------------------------------------------ */
/* HERMES - 6 birim yonlendirme                                         */
/* ------------------------------------------------------------------ */

export const UNITS: Record<string, { name: string; scope: string }> = {
  "BIRIM-01": { name: "Icerik / Medya / Marka", scope: "senaryo, storyboard, marka rehberi, gorsel brief" },
  "BIRIM-02": { name: "Web / SEO / GEO / SaaS", scope: "acilis sayfasi, teknik SEO, GEO, mikro-SaaS" },
  "BIRIM-03": { name: "Pazar / B2B / E-Ticaret / POD", scope: "rakip analizi, lead, teklif, urun listeleme" },
  "BIRIM-04": { name: "Istihbarat / Medya Analizi", scope: "trend taramasi, transkript, sahne analizi" },
  "BIRIM-05": { name: "Yerel GPU / Medya Ussu", scope: "ComfyUI, yerel model, agir render" },
  "BIRIM-06": { name: "Guvenlik / Sentinel / Broker / KPI", scope: "audit, kill-switch, karantina, KPI" },
};

const ROUTE_RULES: { unit: string; re: RegExp }[] = [
  { unit: "BIRIM-05", re: /(gorsel|video|animasyon|render|comfy|gpu|lowres|highres|seed|workflow)/i },
  { unit: "BIRIM-02", re: /(web|seo|geo|sayfa|landing|saas|api|site)/i },
  { unit: "BIRIM-03", re: /(pazar|rakip|b2b|eticaret|pod|lead|teklif|fiyat)/i },
  { unit: "BIRIM-04", re: /(istihbarat|trend|transkript|analiz|haber|tarama)/i },
  { unit: "BIRIM-06", re: /(guvenlik|audit|sentinel|broker|kpi|kill|quarantine)/i },
  { unit: "BIRIM-01", re: /(icerik|senaryo|marka|storyboard|sosyal|post|brief)/i },
];

export function routeUnit(title: string, body?: string): string {
  const hay = `${title} ${body ?? ""}`;
  for (const r of ROUTE_RULES) if (r.re.test(hay)) return r.unit;
  return "BIRIM-01";
}

/* ------------------------------------------------------------------ */
/* KUYRUK - Monster <-> TOZ-GAMER durum makinesi                        */
/* ------------------------------------------------------------------ */

export type Stage =
  | "QUEUED"
  | "CLAIMED"
  | "DRAFT_LOWRES"
  | "WAITING_APPROVAL"
  | "FINAL_HIGHRES"
  | "DONE"
  | "BLOCKED"
  | "CANCELLED";

export async function gamerTick(): Promise<{ pulled: number; notes: string[] }> {
  const st = await getSystemState();
  const notes: string[] = [];
  if (!st.gamerOnline) return { pulled: 0, notes: ["TOZ-GAMER OFFLINE"] };
  if (st.killSwitch === "STOPPED") {
    return { pulled: 0, notes: ["STOP AKTIF - cekme engellendi"] };
  }
  const rows = await db
    .select()
    .from(queueJobs)
    .where(eq(queueJobs.stage, "QUEUED"))
    .orderBy(queueJobs.id)
    .limit(1);
  if (!rows.length) return { pulled: 0, notes: ["KUYRUK BOS"] };
  const job = rows[0];
  if (st.gamerMode === "manual_release") {
    notes.push(
      `manual_release: ${job.ref} 'Baslatmaya Hazir' durumunda dashboard onayi bekliyor`,
    );
    return { pulled: 0, notes };
  }
  await db
    .update(queueJobs)
    .set({ stage: "CLAIMED", updatedAt: new Date() })
    .where(eq(queueJobs.id, job.id));
  await audit({
    actor: "queue_manager",
    action: "AUTO_PULL",
    target: job.ref,
    detail: `mode=auto_pull gamer=${st.gamerOnline}`,
  });
  notes.push(`auto_pull: ${job.ref} devralindi`);
  return { pulled: 1, notes };
}

export async function releaseJob(jobRef: string): Promise<BrokerResult> {
  const st = await getSystemState();
  if (st.killSwitch === "STOPPED") {
    return { ok: false, code: "KILL_SWITCH_STOPPED", message: "STOP aktif" };
  }
  if (!st.gamerOnline) {
    return {
      ok: false,
      code: "DENIED_CORE",
      message: "TOZ-GAMER OFFLINE - is serbest birakilamaz",
    };
  }
  const rows = await db
    .select()
    .from(queueJobs)
    .where(eq(queueJobs.ref, jobRef))
    .limit(1);
  if (!rows.length) {
    return { ok: false, code: "DENIED_CORE", message: "Is bulunamadi" };
  }
  if (rows[0].stage !== "QUEUED") {
    return {
      ok: false,
      code: "DENIED_CORE",
      message: `Is zaten ${rows[0].stage} durumunda`,
    };
  }
  await db
    .update(queueJobs)
    .set({ stage: "CLAIMED", updatedAt: new Date() })
    .where(eq(queueJobs.id, rows[0].id));
  await audit({
    actor: "operator",
    action: "MANUAL_RELEASE",
    target: jobRef,
    detail: "Dashboard'dan manuel baslatma",
  });
  return { ok: true, code: "WRITTEN", message: `${jobRef} baslatildi` };
}

/* ------------------------------------------------------------------ */
/* Rapor yardimcilari                                                   */
/* ------------------------------------------------------------------ */

export function listEvidence(): {
  name: string;
  rel: string;
  sha: string;
  bytes: number;
  mtime: string;
}[] {
  const dir = sandboxPath("D__HYPEORBIT_Doc/08_ARSIV_KANIT");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".txt") || f.endsWith(".json"))
    .map((f) => {
      const abs = path.join(dir, f);
      const content = fs.readFileSync(abs);
      return {
        name: f,
        rel: `D__HYPEORBIT_Doc/08_ARSIV_KANIT/${f}`,
        sha: sha256(content),
        bytes: content.length,
        mtime: fs.statSync(abs).mtime.toISOString(),
      };
    })
    .sort((a, b) => b.mtime.localeCompare(a.mtime));
}

export function listSandboxTree(limit = 400): string[] {
  const out: string[] = [];
  const walk = (dir: string, depth: number) => {
    if (out.length >= limit || depth > 7) return;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (out.length >= limit) return;
      const abs = path.join(dir, e.name);
      const rel = path.relative(SANDBOX_ROOT, abs);
      out.push((e.isDirectory() ? "[D] " : "[F] ") + rel);
      if (e.isDirectory()) walk(abs, depth + 1);
    }
  };
  walk(SANDBOX_ROOT, 0);
  return out.sort();
}

export { approvals, auditEvents, kv, queueJobs, quarantineItems, tasks, testRuns };
