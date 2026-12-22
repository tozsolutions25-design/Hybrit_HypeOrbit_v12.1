import fs from "fs";
import path from "path";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { hoApprovals, hoGamer, hoJobs, hoOrders, hoParamLocks } from "@/db/schema";
import { audit } from "./audit";
import { writeEvidence } from "./evidence";
import { assertNotKilled, brokerWrite, guardedWrite, isKilled } from "./guard";
import { loadConfig, rootDir } from "./paths";
import { HoError, canonical, nowIso, sha256 } from "./util";

type MasterCfg = { queue: { heartbeat_timeout_seconds: number; default_mode: string } };

export const RES = { DRAFT_LOWRES: "512x288", FINAL_HIGHRES: "1920x1080", GPU: "n/a" } as const;

export type LockParams = {
  prompt: string;
  scene_motion: string;
  seed: number;
  workflow: string;
  timing_audio: string;
};

export function lockHash(params: unknown) {
  return sha256(canonical(params));
}

async function gamerRow() {
  let r = (await db.select().from(hoGamer).where(eq(hoGamer.id, 1)).limit(1))[0];
  if (!r) {
    const cfg = loadConfig<MasterCfg>("config_master.json");
    await db.insert(hoGamer).values({ id: 1, online: false, mode: cfg.queue.default_mode }).onConflictDoNothing();
    r = (await db.select().from(hoGamer).where(eq(hoGamer.id, 1)).limit(1))[0];
  }
  return r;
}

export async function gamerStatus() {
  const g = await gamerRow();
  const timeout = loadConfig<MasterCfg>("config_master.json").queue.heartbeat_timeout_seconds * 1000;
  const age = g.lastHeartbeat ? Date.now() - g.lastHeartbeat.getTime() : null;
  const effective = g.online && age !== null && age < timeout;
  return { online: g.online, effective, mode: g.mode, lastHeartbeat: g.lastHeartbeat, ageMs: age, info: g.info };
}

function syncLog(line: string) {
  const f = path.join(rootDir("SYSTEM"), "logs", "gamer_sync.log");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.appendFileSync(f, `${nowIso()} ${line}\n`);
}

export async function setMode(mode: string, actor: string) {
  if (mode !== "auto_pull" && mode !== "manual_release") throw new HoError("BAD_MODE", "Gecersiz mod");
  await assertNotKilled(actor, "setMode");
  await gamerRow();
  await db.update(hoGamer).set({ mode }).where(eq(hoGamer.id, 1));
  await audit(actor, "GAMER_MODE_SET", { mode });
}

export async function heartbeat(info: Record<string, unknown> = {}) {
  const before = await gamerStatus();
  await db.update(hoGamer).set({ online: true, lastHeartbeat: new Date(), info }).where(eq(hoGamer.id, 1));
  syncLog(`HEARTBEAT worker=${String(info.workerId ?? "?")} mode=${before.mode}`);
  if (!before.effective) await audit("WORKER", "GAMER_ONLINE", { workerId: info.workerId ?? null, mode: before.mode });
  if (before.mode === "manual_release" && !(await isKilled())) {
    const promoted = await db
      .update(hoJobs)
      .set({ status: "READY_TO_START", updatedAt: new Date() })
      .where(and(eq(hoJobs.status, "QUEUED"), eq(hoJobs.halted, false)))
      .returning({ code: hoJobs.code });
    if (promoted.length) await audit("WORKER", "JOBS_READY_TO_START", { jobs: promoted.map((p) => p.code) });
  }
  return gamerStatus();
}

export async function setOffline(reason = "manual") {
  await gamerRow();
  await db.update(hoGamer).set({ online: false }).where(eq(hoGamer.id, 1));
  syncLog(`OFFLINE reason=${reason}`);
  await audit("WORKER", "GAMER_OFFLINE", { reason });
}

/** Test/ops helper: make last heartbeat look stale (simulates powered-off machine). */
export async function ageHeartbeat(seconds: number) {
  await gamerRow();
  await db.update(hoGamer).set({ lastHeartbeat: new Date(Date.now() - seconds * 1000) }).where(eq(hoGamer.id, 1));
}

export async function reapStale() {
  const st = await gamerStatus();
  if (st.effective) return [] as string[];
  const lost = await db
    .update(hoJobs)
    .set({ status: "QUEUED", updatedAt: new Date() })
    .where(eq(hoJobs.status, "RUNNING"))
    .returning({ code: hoJobs.code });
  if (lost.length) await audit("SENTINEL", "JOBS_REQUEUED_WORKER_LOST", { jobs: lost.map((l) => l.code) });
  return lost.map((l) => l.code);
}

export async function createParamLock(orderId: number, params: LockParams) {
  const hash = lockHash(params);
  const [row] = await db.insert(hoParamLocks).values({ orderId, params, hash }).returning();
  const rel = `broker/param_locks/order_${orderId}_${hash.slice(0, 12)}.json`;
  await brokerWrite({ root: "SYSTEM", rel, content: JSON.stringify({ orderId, hash, params }, null, 2), purpose: "param_lock" });
  await audit("BROKER", "PARAM_LOCK_CREATED", { orderId, hash, lockId: row.id });
  return row;
}

export async function createJob(args: { orderId: number; stage: "GPU" | "DRAFT_LOWRES" | "FINAL_HIGHRES"; lockId?: number; hash?: string; released?: boolean }) {
  const code = `JOB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const [job] = await db
    .insert(hoJobs)
    .values({
      code,
      orderId: args.orderId,
      stage: args.stage,
      status: "QUEUED",
      released: args.released ?? false,
      lockId: args.lockId ?? null,
      paramLockHash: args.hash ?? null,
      resolution: RES[args.stage],
    })
    .returning();
  await audit("HERMES", "JOB_QUEUED", { job: code, stage: args.stage, orderId: args.orderId, lockHash: args.hash ?? null });
  const st = await gamerStatus();
  if (st.effective && st.mode === "manual_release") {
    await db.update(hoJobs).set({ status: "READY_TO_START" }).where(eq(hoJobs.id, job.id));
  }
  return job;
}

export async function release(jobCode: string, actor: string) {
  if (actor !== "OZKAN") throw new HoError("OWNER_ONLY", "Baslatma yalnizca OZKAN");
  await assertNotKilled(actor, "release");
  const r = await db.update(hoJobs).set({ released: true, updatedAt: new Date() }).where(eq(hoJobs.code, jobCode)).returning();
  if (!r[0]) throw new HoError("NOT_FOUND", "Is yok");
  await audit("OZKAN", "JOB_RELEASED", { job: jobCode });
}

export async function failJob(jobId: number, code: string, reason: string, extra: Record<string, unknown> = {}) {
  await db.update(hoJobs).set({ status: "FAILED", failReason: reason, updatedAt: new Date() }).where(eq(hoJobs.id, jobId));
  await audit("BROKER", "JOB_FAILED", { job: code, reason, ...extra });
}

/** Gate: FINAL_HIGHRES may only start with owner approval (or explicit BYPASS_DRAFT) and an intact param lock. */
async function finalGate(job: typeof hoJobs.$inferSelect): Promise<string | null> {
  const [order] = await db.select().from(hoOrders).where(eq(hoOrders.id, job.orderId)).limit(1);
  if (!job.lockId || !job.paramLockHash) return "NO_PARAM_LOCK";
  const [lock] = await db.select().from(hoParamLocks).where(eq(hoParamLocks.id, job.lockId)).limit(1);
  if (!lock) return "NO_PARAM_LOCK";
  if (lockHash(lock.params) !== lock.hash || lock.hash !== job.paramLockHash) return "PARAM_LOCK_TAMPERED";
  if (order?.bypassDraft) return null;
  const aps = await db
    .select()
    .from(hoApprovals)
    .where(and(eq(hoApprovals.orderId, job.orderId), eq(hoApprovals.kind, "HIGHRES_PROMOTION"), eq(hoApprovals.status, "APPROVED")));
  const ok = aps.some(
    (a) => a.decidedBy === "OZKAN" && a.decision === "APPROVE_HIGHRES" && (a.payload as { lockHash?: string }).lockHash === job.paramLockHash,
  );
  return ok ? null : "FINAL_WITHOUT_APPROVAL_BLOCKED";
}

export async function claim(workerId: string) {
  if (await isKilled()) {
    await audit("SENTINEL", "KILL_SWITCH_BLOCKED", { actor: "WORKER", action: "claim", workerId });
    return { reason: "KILL_SWITCH_ACTIVE" as const };
  }
  await reapStale();
  const st = await gamerStatus();
  if (!st.effective) return { reason: "GAMER_OFFLINE" as const };
  const cands = await db
    .select()
    .from(hoJobs)
    .where(and(inArray(hoJobs.status, ["QUEUED", "READY_TO_START"]), eq(hoJobs.halted, false)))
    .orderBy(asc(hoJobs.id));
  for (const j of cands) {
    if (st.mode === "manual_release" && !j.released) continue;
    if (j.stage === "FINAL_HIGHRES") {
      const bad = await finalGate(j);
      if (bad) {
        await failJob(j.id, j.code, bad);
        continue;
      }
    }
    const upd = await db
      .update(hoJobs)
      .set({ status: "RUNNING", updatedAt: new Date() })
      .where(and(eq(hoJobs.id, j.id), inArray(hoJobs.status, ["QUEUED", "READY_TO_START"])))
      .returning();
    if (!upd[0]) continue;
    const [order] = await db.select().from(hoOrders).where(eq(hoOrders.id, j.orderId)).limit(1);
    const lock = j.lockId ? (await db.select().from(hoParamLocks).where(eq(hoParamLocks.id, j.lockId)).limit(1))[0] : null;
    await audit("WORKER", "JOB_CLAIMED", { job: j.code, stage: j.stage, workerId, mode: st.mode });
    syncLog(`CLAIM job=${j.code} stage=${j.stage} worker=${workerId}`);
    return {
      job: {
        code: j.code,
        stage: j.stage,
        resolution: j.resolution,
        orderCode: order?.code ?? "",
        title: order?.title ?? "",
        params: (lock?.params as LockParams | undefined) ?? null,
        paramLockHash: j.paramLockHash,
      },
    };
  }
  return { reason: "NO_ELIGIBLE_JOB" as const };
}

export async function complete(args: { jobCode: string; artifactB64: string; sha256: string; paramHash?: string | null; workerId: string; ext?: string }) {
  if (await isKilled()) {
    await audit("SENTINEL", "KILL_SWITCH_BLOCKED", { actor: "WORKER", action: "complete", job: args.jobCode });
    throw new HoError("KILL_SWITCH_ACTIVE", "STOP aktif: sonuc kabul edilmedi");
  }
  const [job] = await db.select().from(hoJobs).where(eq(hoJobs.code, args.jobCode)).limit(1);
  if (!job) throw new HoError("NOT_FOUND", "Is yok");
  if (job.status !== "RUNNING") throw new HoError("BAD_STATE", `Is durumu ${job.status}, RUNNING degil`);
  const buf = Buffer.from(args.artifactB64, "base64");
  const actual = sha256(buf);
  if (actual !== args.sha256) {
    await failJob(job.id, job.code, "SHA256_MISMATCH", { claimed: args.sha256, actual });
    throw new HoError("SHA256_MISMATCH", "Artefakt SHA-256 uyusmuyor");
  }
  if (job.stage !== "GPU" && args.paramHash !== job.paramLockHash) {
    await failJob(job.id, job.code, "PARAM_HASH_MISMATCH", { returned: args.paramHash ?? null, locked: job.paramLockHash });
    throw new HoError("PARAM_HASH_MISMATCH", "Worker farkli parametre ile uretmis");
  }
  const sub = job.stage === "DRAFT_LOWRES" ? "taslak_lowres" : job.stage === "FINAL_HIGHRES" ? "final_highres" : "transkript_analiz";
  const ext = (args.ext ?? "txt").replace(/[^a-z0-9]/gi, "").toLowerCase() || "txt";
  const rel = `06_MEDYA_VE_VERI/${sub}/${job.code}.${ext}`;
  const w = await brokerWrite({ root: "DOC", rel, content: buf, purpose: `job_${job.stage}` });
  await db
    .update(hoJobs)
    .set({ status: "DONE", outputPath: rel, outputSha256: w.sha256, updatedAt: new Date() })
    .where(eq(hoJobs.id, job.id));
  await audit("WORKER", "JOB_DONE", { job: job.code, stage: job.stage, sha256: w.sha256, rel, workerId: args.workerId });
  syncLog(`DONE job=${job.code} sha256=${w.sha256}`);
  const [order] = await db.select().from(hoOrders).where(eq(hoOrders.id, job.orderId)).limit(1);

  if (job.stage === "DRAFT_LOWRES") {
    const lock = (await db.select().from(hoParamLocks).where(eq(hoParamLocks.id, job.lockId!)).limit(1))[0];
    const [ap] = await db
      .insert(hoApprovals)
      .values({
        orderId: order.id,
        jobId: job.id,
        kind: "HIGHRES_PROMOTION",
        title: `[${order.code}] DRAFT_LOWRES hazir - FINAL_HIGHRES onayi`,
        payload: {
          lockHash: job.paramLockHash,
          draftJob: job.code,
          draftPath: rel,
          draftSha256: w.sha256,
          params: lock.params,
          preview:
            ext === "txt"
              ? buf.toString("utf8").slice(0, 600)
              : `[binary .${ext} ${buf.length}B - onizleme: Ciktilar sekmesi]`,
        },
      })
      .returning();
    await db.update(hoOrders).set({ status: "WAITING_APPROVAL", updatedAt: new Date() }).where(eq(hoOrders.id, order.id));
    await guardedWrite(
      "HERMES",
      "DOC",
      `04_INBOX_ONAY/${order.code}_HIGHRES_PROMOTION.md`,
      `# ${order.code} - HIGHRES_PROMOTION\nTaslak: ${rel}\nSHA-256: ${w.sha256}\nparam_lock: ${job.paramLockHash}\nKarar: APPROVE_HIGHRES | REVISE_DRAFT | REJECT_CANCEL (yalnizca OZKAN)\n`,
    );
    await audit("HERMES", "APPROVAL_REQUESTED", { approvalId: ap.id, kind: "HIGHRES_PROMOTION", order: order.code });
  } else {
    await db.update(hoOrders).set({ status: "COMPLETED", updatedAt: new Date() }).where(eq(hoOrders.id, order.id));
    const draft = job.stage === "FINAL_HIGHRES"
      ? (await db.select().from(hoJobs).where(and(eq(hoJobs.orderId, order.id), eq(hoJobs.stage, "DRAFT_LOWRES"))).orderBy(desc(hoJobs.id)).limit(1))[0]
      : null;
    await writeEvidence(
      `${order.code}_${job.stage}_KANIT.txt`,
      [
        `emir        : ${order.code} (${order.title})`,
        `asama       : ${job.stage}`,
        `cozunurluk  : ${job.resolution}`,
        `param_lock  : ${job.paramLockHash ?? "-"}`,
        `taslak sha  : ${draft?.outputSha256 ?? "-"}`,
        `cikti       : ${rel}`,
        `cikti sha256: ${w.sha256}`,
        `bypass_draft: ${order.bypassDraft}`,
      ].join("\n"),
    );
  }
  return { sha256: w.sha256, rel };
}

export async function queueSnapshot() {
  await reapStale();
  const jobs = await db.select().from(hoJobs).orderBy(desc(hoJobs.id)).limit(60);
  const gamer = await gamerStatus();
  const counts = await db.execute(sql`select status, count(*)::int as n from ho_jobs group by status`);
  return { gamer, jobs, counts: counts.rows };
}
