import crypto from "node:crypto";
import fs from "node:fs/promises";
import { execFile } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { z } from "zod";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import {
  auditEvents,
  backups,
  customers,
  deliverables,
  gpuJobs,
  incidents,
  intakeRequests,
  mediaBriefs,
  releases,
  sentinelHalts,
  tasks,
} from "@/db/schema";
import { audit } from "@/lib/audit";
import { ApiError, fail, parse, requireRole } from "@/lib/api";
import { UNIT_CODES, asciiName, HypeOrbitTaskStatusV99 as S, type Actor } from "@/lib/v99";
import { insertApproval, nextCode } from "@/lib/services/tasks";

/* ------------------------------ gelen is / musteri ------------------------------ */

const B3: Actor[] = ["BIRIM-03", "HERMES", "OZKAN"];

const intakeSchema = z.object({
  title: z.string().min(3),
  brief: z.string().default(""),
  customerName: z.string().min(2).optional(),
});

export async function createIntake(actor: Actor, body: unknown) {
  requireRole(actor, B3, "Gelen iş kaydı");
  const i = parse(intakeSchema, body);
  return db.transaction(async (tx) => {
    let customerId: number | null = null;
    if (i.customerName) {
      const [ex] = await tx.select().from(customers).where(eq(customers.name, i.customerName));
      customerId = ex?.id ?? (await tx.insert(customers).values({ name: i.customerName }).returning())[0].id;
    }
    const code = await nextCode(tx, "intake", "GIS");
    const [row] = await tx.insert(intakeRequests).values({ code, customerId, title: i.title, brief: i.brief }).returning();
    await audit(tx, { actor, action: "INTAKE_CREATED", entityType: "intake", entityId: code, detail: { title: i.title } });
    return row;
  });
}

const INTAKE_STATES = ["YENI", "INCELEMEDE", "TEKLIF", "ONAY_BEKLIYOR", "AKTIF", "TAMAMLANDI", "RED"] as const;

export async function setIntakeState(actor: Actor, code: string, body: unknown) {
  requireRole(actor, B3, "Gelen iş durumu");
  const { state } = parse(z.object({ state: z.enum(INTAKE_STATES) }), body);
  const [row] = await db.update(intakeRequests).set({ state }).where(eq(intakeRequests.code, code)).returning();
  if (!row) fail(404, "INTAKE_NOT_FOUND", "Gelen iş bulunamadı");
  await audit(db, { actor, action: "INTAKE_STATE", entityType: "intake", entityId: code, detail: { state } });
  return row;
}

const customerSchema = z.object({
  name: z.string().min(2),
  segment: z.string().default(""),
  status: z.enum(["ADAY", "AKTIF", "TAMAMLANDI", "PASIF"]).default("ADAY"),
  notes: z.string().default(""),
  requestExternalContact: z.object({ summary: z.string().min(3) }).optional(),
});

export async function upsertCustomer(actor: Actor, body: unknown) {
  requireRole(actor, B3, "Müşteri kaydı");
  const i = parse(customerSchema, body);
  return db.transaction(async (tx) => {
    const [ex] = await tx.select().from(customers).where(eq(customers.name, i.name));
    const values = { name: i.name, segment: i.segment, status: i.status, notes: i.notes };
    const [c] = ex
      ? await tx.update(customers).set(values).where(eq(customers.id, ex.id)).returning()
      : await tx.insert(customers).values(values).returning();
    let approvalCode: string | null = null;
    if (i.requestExternalContact && c.externalContact !== "ONAYLI") {
      // Ilk dis iletisim A2'ye tabidir; talep acilir, iletisim YAPILMAZ.
      const a = await insertApproval(tx, actor, {
        category: "ILK_MUSTERI_ILETISIMI",
        summary: `${c.name}: ${i.requestExternalContact.summary}`,
        evidence: { customerId: c.id },
      });
      approvalCode = a.code;
      await tx.update(customers).set({ externalContact: "A2_BEKLIYOR" }).where(eq(customers.id, c.id));
    }
    await audit(tx, { actor, action: ex ? "CUSTOMER_UPDATED" : "CUSTOMER_CREATED", entityType: "customer", entityId: c.id, detail: { name: c.name, approvalCode } });
    return { customer: c, approvalCode };
  });
}

const evidenceSchema = z.object({
  taskCode: z.string(),
  intakeCode: z.string().optional(),
  title: z.string().min(3),
  evidence: z.array(z.object({ kind: z.string().min(1), ref: z.string().min(1) })).optional(),
  kind: z.string().min(1).optional(), // tekil kanit kisayolu (kind + ref)
  ref: z.string().min(1).optional(),
});

export async function recordEvidence(actor: Actor, body: unknown) {
  requireRole(actor, ["BIRIM-03", "BIRIM-05", "HERMES", "OZKAN"], "Teslim kanıtı");
  const parsed = parse(evidenceSchema, body);
  const evidenceList = parsed.evidence ?? (parsed.kind && parsed.ref ? [{ kind: parsed.kind, ref: parsed.ref }] : []);
  if (!evidenceList.length) fail(422, "NO_EVIDENCE", "En az 1 kanıt (evidence[] veya kind+ref) gerekli");
  const i = { ...parsed, evidence: evidenceList };
  return db.transaction(async (tx) => {
    const [t] = await tx.select().from(tasks).where(eq(tasks.code, i.taskCode));
    if (!t) fail(404, "TASK_NOT_FOUND", "Görev bulunamadı");
    if (t.lifecycle !== "TAMAMLANDI") fail(409, "TASK_NOT_PASSED", "Yalnızca HERMES PASS vermiş (TAMAMLANDI) görevin teslim kanıtı işlenir");
    let intakeId: number | null = null;
    if (i.intakeCode) {
      const [ir] = await tx.select().from(intakeRequests).where(eq(intakeRequests.code, i.intakeCode));
      if (!ir) fail(404, "INTAKE_NOT_FOUND", "Gelen iş bulunamadı");
      intakeId = ir.id;
    }
    const [d] = await tx.insert(deliverables).values({ taskId: t.id, intakeId, title: i.title, evidence: i.evidence, recordedBy: actor }).returning();
    await audit(tx, { actor, action: "DELIVERABLE_RECORDED", entityType: "deliverable", entityId: d.id, detail: { taskCode: t.code } });
    return d;
  });
}

/* --------------------------- brief / release / GPU --------------------------- */

const briefSchema = z.object({
  unitCode: z.enum(["BIRIM-01", "BIRIM-04"]).default("BIRIM-01"),
  kind: z.enum(["ICERIK", "MARKA", "KAMPANYA", "RENDER"]),
  title: z.string().min(3),
  body: z.string().default(""),
});

export async function createBrief(actor: Actor, body: unknown) {
  requireRole(actor, ["BIRIM-01", "BIRIM-04", "HERMES"], "Medya briefi");
  const i = parse(briefSchema, body);
  const [row] = await db.insert(mediaBriefs).values(i).returning();
  await audit(db, { actor, action: "BRIEF_CREATED", entityType: "media_brief", entityId: row.id, detail: { kind: i.kind } });
  return row;
}

const releaseSchema = z.object({
  project: z.string().min(2),
  version: z.string().min(1),
  targetEnv: z.enum(["TEST", "URETIM"]).default("TEST"),
});

export async function prepareRelease(actor: Actor, body: unknown) {
  requireRole(actor, ["BIRIM-02", "HERMES"], "Sürüm hazırlığı");
  const i = parse(releaseSchema, body);
  return db.transaction(async (tx) => {
    const checklist = ["Birim/entegrasyon testleri çalıştırıldı", "Kritik hata listesi raporlandı", "Lisans ve bağımlılık kontrolü", "BIRIM-05 .bak yedeği", "Teknik dokümantasyon"].map((item) => ({ item, done: false }));
    const [r] = await tx.insert(releases).values({ ...i, checklist, status: i.targetEnv === "URETIM" ? "ONAY_BEKLIYOR" : "HAZIR" }).returning();
    let approvalCode: string | null = null;
    if (i.targetEnv === "URETIM") {
      const a = await insertApproval(tx, actor, { category: "URETIM_DEPLOY", summary: `${i.project} ${i.version} üretim deploy`, evidence: { releaseId: r.id } });
      approvalCode = a.code;
      await tx.update(releases).set({ approvalCode }).where(eq(releases.id, r.id));
    }
    await audit(tx, { actor, action: "RELEASE_PREPARED", entityType: "release", entityId: r.id, detail: { ...i, approvalCode } });
    return { release: { ...r, approvalCode }, approvalCode, note: "Bu kayıt yalnızca paket hazırlığıdır; deploy yapılmaz." };
  });
}

const gpuSchema = z.object({
  kind: z.enum(["LLM", "GORSEL", "SES", "RENDER", "MONTAJ"]),
  title: z.string().min(3),
  briefRef: z.string().optional(),
  params: z.record(z.string(), z.unknown()).default({}),
  modelProviderChange: z.boolean().default(false),
});

export async function queueGpuJob(actor: Actor, body: unknown) {
  requireRole(actor, ["BIRIM-04", "HERMES"], "GPU iş kuyruğu");
  const i = parse(gpuSchema, body);
  return db.transaction(async (tx) => {
    const [j] = await tx
      .insert(gpuJobs)
      .values({ kind: i.kind, title: i.title, briefRef: i.briefRef, params: i.params, requestedBy: actor, status: i.modelProviderChange ? "ONAY_BEKLIYOR" : "KUYRUKTA" })
      .returning();
    let approvalCode: string | null = null;
    if (i.modelProviderChange) {
      const a = await insertApproval(tx, actor, { category: "MODEL_SAGLAYICI_DEGISIKLIGI", summary: `GPU işi #${j.id}: ${i.title}`, evidence: { gpuJobId: j.id } });
      approvalCode = a.code;
    }
    await audit(tx, { actor, action: "GPU_JOB_QUEUED", entityType: "gpu_job", entityId: j.id, detail: { kind: i.kind, approvalCode } });
    return { job: j, approvalCode, note: "Kuyruğa alındı. TOZ-GAMER worker'ı henüz bağlı değil (TODO: worker agent)." };
  });
}

export async function setGpuJobStatus(actor: Actor, id: string, body: unknown) {
  requireRole(actor, ["BIRIM-04"], "GPU iş durumu");
  const { status } = parse(z.object({ status: z.enum(["CALISIYOR", "TAMAM", "HATA"]) }), body);
  const [j] = await db.update(gpuJobs).set({ status, updatedAt: new Date() }).where(and(eq(gpuJobs.id, Number(id)), or(eq(gpuJobs.status, "KUYRUKTA"), eq(gpuJobs.status, "CALISIYOR")))).returning();
  if (!j) fail(404, "JOB_NOT_FOUND_OR_BLOCKED", "İş yok ya da kuyrukta/çalışıyor durumunda değil (A2 onayı bekliyor olabilir)");
  await audit(db, { actor, action: "GPU_JOB_STATUS", entityType: "gpu_job", entityId: j.id, detail: { status } });
  return j;
}

/* -------------------------------- telemetri -------------------------------- */

function cpuSample() {
  return os.cpus().map((c) => ({ idle: c.times.idle, total: Object.values(c.times).reduce((a, b) => a + b, 0) }));
}

function gpuQuery(): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    execFile(
      "nvidia-smi",
      ["--query-gpu=name,utilization.gpu,memory.used,memory.total,temperature.gpu", "--format=csv,noheader,nounits"],
      { timeout: 2500, windowsHide: true },
      (err, stdout) => {
        if (err) return resolve({ available: false, reason: "nvidia-smi bulunamadı veya GPU yok (bu makine)" });
        const gpus = stdout
          .trim()
          .split("\n")
          .map((l) => l.split(",").map((s) => s.trim()))
          .map(([name, util, memUsed, memTotal, temp]) => ({ name, utilPct: Number(util), memUsedMiB: Number(memUsed), memTotalMiB: Number(memTotal), tempC: Number(temp) }));
        resolve({ available: true, gpus });
      },
    );
  });
}

export async function telemetry() {
  const a = cpuSample();
  await new Promise((r) => setTimeout(r, 250));
  const b = cpuSample();
  let idle = 0;
  let total = 0;
  b.forEach((c, i) => {
    idle += c.idle - a[i].idle;
    total += c.total - a[i].total;
  });
  const cpuPct = total > 0 ? Math.round((1 - idle / total) * 100) : null;
  let disk: Record<string, unknown> = { available: false };
  try {
    const st = await fs.statfs(process.cwd());
    disk = { available: true, totalGiB: +((st.blocks * st.bsize) / 2 ** 30).toFixed(1), freeGiB: +((st.bavail * st.bsize) / 2 ** 30).toFixed(1) };
  } catch {
    /* statfs desteklenmiyor */
  }
  return {
    source: "Bu uygulamanın çalıştığı makine (host=" + os.hostname() + "). TODO: TOZ-GAMER için uzak telemetri ajanı.",
    at: new Date().toISOString(),
    cpu: { cores: os.cpus().length, usagePct: cpuPct },
    ram: { totalGiB: +(os.totalmem() / 2 ** 30).toFixed(1), freeGiB: +(os.freemem() / 2 ** 30).toFixed(1) },
    disk,
    gpu: await gpuQuery(),
    platform: `${os.platform()} ${os.release()}`,
  };
}

/* ------------------------------ sentinel / broker ------------------------------ */

const haltSchema = z.object({
  scope: z.enum(["task", "service", "access"]),
  taskCode: z.string().optional(),
  target: z.string().default(""),
  reason: z.string().min(3),
  severity: z.enum(["RUTIN", "GUVENLIK"]).default("RUTIN"),
});

export async function sentinelHalt(actor: Actor, body: unknown) {
  requireRole(actor, ["BIRIM-05", "OZKAN"], "DUR sinyali");
  const i = parse(haltSchema, body);
  return db.transaction(async (tx) => {
    let taskId: number | null = null;
    if (i.scope === "task" || i.taskCode) {
      if (!i.taskCode) fail(422, "TASK_CODE_REQUIRED", "scope=task için taskCode gerekli");
      const [t] = await tx.select().from(tasks).where(eq(tasks.code, i.taskCode));
      if (!t) fail(404, "TASK_NOT_FOUND", "Görev bulunamadı");
      taskId = t.id;
      if (!["TAMAMLANDI", "IPTAL"].includes(t.lifecycle))
        await tx.update(tasks).set({ lifecycle: "ENGELLENDI", status: S.BLOCKED, updatedAt: new Date() }).where(eq(tasks.id, t.id));
    }
    const [h] = await tx.insert(sentinelHalts).values({ scope: i.scope, taskId, target: i.target, reason: i.reason, severity: i.severity, createdBy: actor }).returning();
    await audit(tx, { actor, action: "SENTINEL_HALT", entityType: "halt", entityId: h.id, level: "SECURITY", detail: { ...i, isolation: i.severity === "GUVENLIK" ? "servis/erişim izole edilmeli (TODO: gerçek izolasyon kancası)" : undefined } });
    return h;
  });
}

export async function releaseHalt(actor: Actor, id: string, body: unknown) {
  requireRole(actor, ["HERMES", "OZKAN"], "DUR kaldırma (HERMES onayı)");
  parse(z.object({ note: z.string().min(3) }), body);
  return db.transaction(async (tx) => {
    const [h] = await tx.select().from(sentinelHalts).where(eq(sentinelHalts.id, Number(id)));
    if (!h) fail(404, "HALT_NOT_FOUND", "DUR kaydı yok");
    if (!h.active) fail(409, "ALREADY_RELEASED", "DUR zaten kaldırılmış");
    await tx.update(sentinelHalts).set({ active: false, releasedBy: actor, releasedAt: new Date() }).where(eq(sentinelHalts.id, h.id));
    if (h.taskId) {
      const rest = await tx.select().from(sentinelHalts).where(and(eq(sentinelHalts.taskId, h.taskId), eq(sentinelHalts.active, true)));
      if (!rest.length) await tx.update(tasks).set({ lifecycle: "ATANDI", status: null, updatedAt: new Date() }).where(and(eq(tasks.id, h.taskId), eq(tasks.lifecycle, "ENGELLENDI")));
    }
    await audit(tx, { actor, action: "SENTINEL_RELEASE", entityType: "halt", entityId: h.id, detail: {} });
    return { id: h.id, active: false };
  });
}

/* ---------------------------------- .bak ---------------------------------- */

const bakSchema = z.object({ target: z.string().min(1), reason: z.string().min(3) });
const FORBIDDEN_TARGET = /(^|[\\/])\.env|secret|token|credential|\.pem$|\.key$|id_rsa/i;

export async function createBak(actor: Actor, body: unknown) {
  requireRole(actor, ["BIRIM-05"], ".bak yedeği");
  const i = parse(bakSchema, body);
  const root = path.resolve(/*turbopackIgnore: true*/ process.env.HYPEORBIT_ROOT ?? "HypeOrbit_V99");
  if (path.isAbsolute(i.target) || i.target.split(/[\\/]/).includes("..")) fail(422, "BAD_TARGET", "Yalnızca HypeOrbit_V99 köküne göreli yol kabul edilir");
  if (FORBIDDEN_TARGET.test(i.target)) {
    await audit(db, { actor, action: "BAK_REFUSED_SECRET_TARGET", entityType: "backup", entityId: "-", level: "SECURITY", detail: { target: i.target } });
    fail(422, "SECRET_TARGET", ".env/anahtar/token dosyaları yedeklenmez ve hiçbir dosyaya yazılmaz");
  }
  const src = path.resolve(/*turbopackIgnore: true*/ root, i.target);
  if (!src.startsWith(root + path.sep)) fail(422, "BAD_TARGET", "Kök dışına çıkılamaz");
  let st;
  try {
    st = await fs.stat(src);
  } catch {
    fail(404, "TARGET_NOT_FOUND", `Hedef bulunamadı: ${i.target}`);
  }
  if (!st.isFile()) fail(422, "NOT_A_FILE", "Yalnızca dosya yedeklenir");
  if (st.size > 50 * 2 ** 20) fail(422, "TOO_LARGE", "50 MiB üstü dosya yedeklenmez");
  const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
  const bakRel = path.join("06_BACKUPS_BAK", `${stamp}_${asciiName(path.basename(i.target), 70)}.bak`);
  const dest = path.join(/*turbopackIgnore: true*/ root, bakRel);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.copyFile(src, dest);
  const hash = async (p: string) => crypto.createHash("sha256").update(await fs.readFile(p)).digest("hex");
  const [h1, h2] = await Promise.all([hash(src), hash(dest)]);
  const verified = h1 === h2;
  const [row] = await db.insert(backups).values({ target: i.target, bakPath: bakRel, sha256: h2, verified, reason: i.reason, createdBy: actor }).returning();
  await audit(db, { actor, action: "BAK_CREATED", entityType: "backup", entityId: row.id, level: verified ? "INFO" : "ERROR", detail: { target: i.target, bakRel, verified } });
  if (!verified) throw new ApiError(500, "BAK_VERIFY_FAILED", "Yedek bütünlük doğrulaması başarısız", { id: row.id });
  return row;
}

/* --------------------------------- ariza --------------------------------- */

const incidentSchema = z.object({
  incidentCode: z.string().optional(),
  title: z.string().min(3).optional(),
  taskCode: z.string().optional(),
  security: z.boolean().default(false),
  attemptNote: z.string().min(3).optional(),
  rootCause: z.string().min(3).optional(),
  resolved: z.boolean().default(false),
});

/** Rutin arizada en fazla 3 onarim denemesi; guvenlik riskinde deneme yok, aninda DUR. */
export async function incidentRootCause(actor: Actor, body: unknown) {
  requireRole(actor, ["BIRIM-05", "HERMES"], "Arıza / kök neden kaydı");
  const i = parse(incidentSchema, body);
  return db.transaction(async (tx) => {
    if (!i.incidentCode) {
      if (!i.title) fail(422, "TITLE_REQUIRED", "Yeni arıza için title gerekli");
      let taskId: number | null = null;
      if (i.taskCode) taskId = (await tx.select().from(tasks).where(eq(tasks.code, i.taskCode)))[0]?.id ?? null;
      const code = await nextCode(tx, "incidents", "INC");
      const [inc] = await tx.insert(incidents).values({ code, title: i.title, taskId, state: i.security ? "GUVENLIK_DUR" : "ACIK", rootCause: i.rootCause ?? null }).returning();
      if (i.security) {
        const [h] = await tx.insert(sentinelHalts).values({ scope: "service", taskId, target: i.title, reason: `Güvenlik riski: ${i.title}`, severity: "GUVENLIK", createdBy: actor }).returning();
        await audit(tx, { actor, action: "SECURITY_INCIDENT_HALT", entityType: "incident", entityId: code, level: "SECURITY", detail: { haltId: h.id, retries: "yok - anında DUR" } });
        return { incident: inc, haltId: h.id, note: "Güvenlik riskinde onarım denemesi yapılmaz; DUR uygulandı." };
      }
      await audit(tx, { actor, action: "INCIDENT_OPENED", entityType: "incident", entityId: code, detail: { title: i.title } });
      return { incident: inc, attemptsLeft: 3 };
    }
    const [inc] = await tx.select().from(incidents).where(eq(incidents.code, i.incidentCode));
    if (!inc) fail(404, "INCIDENT_NOT_FOUND", "Arıza kaydı yok");
    if (["KAPALI", "DURDURULDU", "GUVENLIK_DUR"].includes(inc.state)) fail(409, "INCIDENT_LOCKED", `Kayıt ${inc.state}; yeni deneme için HERMES kararı/yetkisi gerekir`);
    const attempts = inc.attempts + (i.attemptNote ? 1 : 0);
    const log = i.attemptNote ? [...inc.attemptLog, { at: new Date().toISOString(), note: i.attemptNote }] : inc.attemptLog;
    let state = inc.state;
    if (i.resolved) {
      if (!i.rootCause && !inc.rootCause) fail(422, "ROOT_CAUSE_REQUIRED", "Kapatmak için kök neden yazılmalı");
      state = "KAPALI";
    } else if (attempts >= 3) {
      if (!i.rootCause && !inc.rootCause) fail(422, "ROOT_CAUSE_REQUIRED", "3. başarısız denemeden sonra kök neden kaydı zorunlu");
      state = "DURDURULDU";
    }
    const [u] = await tx.update(incidents).set({ attempts, attemptLog: log, state, rootCause: i.rootCause ?? inc.rootCause, updatedAt: new Date() }).where(eq(incidents.id, inc.id)).returning();
    await audit(tx, { actor, action: state === "DURDURULDU" ? "INCIDENT_STOPPED_3_ATTEMPTS" : state === "KAPALI" ? "INCIDENT_CLOSED" : "INCIDENT_ATTEMPT", entityType: "incident", entityId: inc.code, level: state === "DURDURULDU" ? "ERROR" : "INFO", detail: { attempts, state, report: state === "DURDURULDU" ? "HERMES'e rapor verildi; yeni işlem için karar bekleniyor" : undefined } });
    return { incident: u, attemptsLeft: Math.max(0, 3 - attempts) };
  });
}

/* ---------------------------------- audit ---------------------------------- */

export async function queryAudit(q: URLSearchParams) {
  const conds = [];
  if (q.get("actor")) conds.push(eq(auditEvents.actor, q.get("actor")!));
  if (q.get("entityType")) conds.push(eq(auditEvents.entityType, q.get("entityType")!));
  if (q.get("level")) conds.push(eq(auditEvents.level, q.get("level")!));
  if (q.get("action")) conds.push(ilike(auditEvents.action, `%${q.get("action")}%`));
  const limit = Math.min(Number(q.get("limit") ?? 100) || 100, 500);
  return db.select().from(auditEvents).where(conds.length ? and(...conds) : undefined).orderBy(desc(auditEvents.id)).limit(limit);
}

export { UNIT_CODES };
