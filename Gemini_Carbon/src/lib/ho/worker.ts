import { randomUUID } from "crypto";
import { and, eq, inArray, lt } from "drizzle-orm";
import { db } from "@/db";
import { hoJobs, hoOrders, hoParamLocks } from "@/db/schema";
import { audit } from "./audit";
import {
  bridgePoll,
  bridgeSubmit,
  bridgeView,
  bridgeUrl,
  buildZImageWorkflow,
  clearGpuState,
  extFor,
  GPU_MAX_CONSECUTIVE_FAILS,
  GPU_RENDER_TIMEOUT_MS,
  GPU_STUCK_MS,
  GPU_SUBMIT_TIMEOUT_MS,
  listGpuStates,
  readGpuState,
  writeGpuState,
  type GpuState,
} from "./gpu";
import { claim, complete, failJob, heartbeat, type LockParams } from "./queue";
import { sha256 } from "./util";
import { renderModeForClaim } from "./workerPolicy";

type ClaimedJob = {
  code: string;
  stage: string;
  resolution: string | null;
  orderCode: string;
  title: string;
  params: { prompt: string; scene_motion: string; seed: number; workflow: string; timing_audio: string } | null;
  paramLockHash: string | null;
};

type JobRow = typeof hoJobs.$inferSelect;
type TickResult = { status: string; job?: ClaimedJob; sha256?: string; error?: string; code?: string; promptId?: string };

/** Deterministic SIMULATED render (no GPU, no ComfyUI): same params + resolution => same bytes. */
export function renderArtifact(job: ClaimedJob): Buffer {
  const seed = job.params?.seed ?? 1;
  const lines = [
    `SIMULATED_RENDER stage=${job.stage} resolution=${job.resolution}`,
    `order=${job.orderCode} param_lock=${job.paramLockHash ?? "-"}`,
    `prompt=${job.params?.prompt ?? job.title}`,
    `scene_motion=${job.params?.scene_motion ?? "-"} workflow=${job.params?.workflow ?? "-"} timing_audio=${job.params?.timing_audio ?? "-"}`,
    `seed=${seed}`,
  ];
  let x = seed;
  const frames = job.stage === "FINAL_HIGHRES" ? 12 : 4;
  for (let i = 0; i < frames; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    lines.push(`frame_${String(i).padStart(3, "0")} noise=${x.toString(16)}`);
  }
  return Buffer.from(lines.join("\n") + "\n", "utf8");
}

export type SimOpts = {
  tamperParamHash?: boolean;
  tamperSha?: boolean;
  skipHeartbeat?: boolean;
  /** FAZ3-B: true = gercek AgentBridge/ComfyUI render (panel autotick); false = sim (testler). */
  real?: boolean;
};

function claimedOf(j: JobRow): ClaimedJob {
  return {
    code: j.code,
    stage: j.stage,
    resolution: j.resolution,
    orderCode: "",
    title: "",
    params: null,
    paramLockHash: j.paramLockHash,
  };
}

async function getJobRow(code: string): Promise<JobRow | null> {
  const [j] = await db.select().from(hoJobs).where(eq(hoJobs.code, code)).limit(1);
  return j ?? null;
}

async function submitFor(job: JobRow): Promise<string> {
  if (!bridgeUrl()) throw new Error("BRIDGE_URL_YOK");
  const [wStr, hStr] = (job.resolution || "1024x1024").split("x");
  const width = parseInt(wStr, 10) || 1024;
  const height = parseInt(hStr, 10) || 1024;
  const lock = job.lockId
    ? (await db.select().from(hoParamLocks).where(eq(hoParamLocks.id, job.lockId)).limit(1))[0]
    : null;
  const params = (lock?.params as LockParams | undefined) ?? null;
  const [order] = await db.select().from(hoOrders).where(eq(hoOrders.id, job.orderId)).limit(1);
  const prompt = (params?.prompt?.trim() || order?.title || "gorsel").slice(0, 1500);
  const seed = Number(params?.seed ?? 1) || 1;
  const workflow = buildZImageWorkflow({ prompt, width, height, seed, prefix: job.code });
  return await bridgeSubmit({ jobId: randomUUID(), workflow });
}

/** Durum dosyasi olan is: submit/poll/timeout/hata yonetimi. null = is yok, claim'e devam. */
async function realGpuTickInFlight(wid: string): Promise<TickResult | null> {
  const states = listGpuStates();
  if (!states.length) {
    // Son tuzak: durum dosyasi olmayan 35+ dk RUNNING gercek isler (crash araligi)
    const cutoff = new Date(Date.now() - GPU_STUCK_MS);
    const stuck = await db
      .select()
      .from(hoJobs)
      .where(
        and(
          eq(hoJobs.status, "RUNNING"),
          inArray(hoJobs.stage, ["DRAFT_LOWRES", "FINAL_HIGHRES"]),
          lt(hoJobs.updatedAt, cutoff),
        ),
      );
    for (const j of stuck) {
      if (!readGpuState(j.code)) {
        await failJob(j.id, j.code, "GPU_STUCK_NO_STATE");
        await audit("WORKER", "GPU_STUCK_FAILED", { job: j.code });
      }
    }
    return null;
  }
  const st = states[0];
  const job = await getJobRow(st.jobCode);
  if (!job || job.status !== "RUNNING") {
    clearGpuState(st.jobCode);
    return { status: "GPU_STATE_CLEARED" };
  }
  const now = Date.now();

  // --- submit: promptId henuz yok (gamer kapali olabilir, tekrar dener) ---
  if (!st.promptId) {
    if (now - st.firstAttemptAt > GPU_SUBMIT_TIMEOUT_MS) {
      clearGpuState(st.jobCode);
      await failJob(job.id, job.code, "GPU_SUBMIT_TIMEOUT", { fails: st.fails });
      return { status: "ERROR", error: "GPU_SUBMIT_TIMEOUT", code: "GPU_SUBMIT_TIMEOUT" };
    }
    try {
      const pid = await submitFor(job);
      st.promptId = pid;
      st.renderStartedAt = now;
      st.fails = 0;
      writeGpuState(st);
      await audit("WORKER", "GPU_SUBMIT", {
        job: job.code,
        stage: job.stage,
        prompt_id: pid,
        resolution: job.resolution,
      });
      return { status: "SUBMITTED", job: claimedOf(job), promptId: pid };
    } catch (e) {
      st.fails += 1;
      st.attempts += 1;
      writeGpuState(st);
      if (st.fails >= GPU_MAX_CONSECUTIVE_FAILS) {
        clearGpuState(st.jobCode);
        await failJob(job.id, job.code, "BRIDGE_ULASILAMIYOR", { error: (e as Error).message });
        return { status: "ERROR", error: "BRIDGE_ULASILAMIYOR", code: "BRIDGE_ULASILAMIYOR" };
      }
      return { status: "SUBMIT_WAIT", job: claimedOf(job), error: (e as Error).message };
    }
  }

  // --- render suresi siniri (ilk is 11.4 dk kanitli; 1080p icin 30 dk pay) ---
  if (now - st.renderStartedAt > GPU_RENDER_TIMEOUT_MS) {
    clearGpuState(st.jobCode);
    await failJob(job.id, job.code, "GPU_TIMEOUT", {
      prompt_id: st.promptId,
      minutes: Math.round((now - st.renderStartedAt) / 60000),
    });
    return { status: "ERROR", error: "GPU_TIMEOUT", code: "GPU_TIMEOUT" };
  }

  // --- poll -> done -> indir -> tamamla ---
  try {
    const p = await bridgePoll(st.promptId);
    st.attempts += 1;
    if (p.state === "running") {
      st.fails = 0;
      writeGpuState(st);
      return { status: "POLLING", job: claimedOf(job), promptId: st.promptId };
    }
    if (p.state === "error") {
      clearGpuState(st.jobCode);
      await failJob(job.id, job.code, "GPU_RENDER_HATASI", { prompt_id: st.promptId, detail: p.message });
      return { status: "ERROR", error: p.message, code: "GPU_RENDER_HATASI" };
    }
    const buf = await bridgeView(p.images[0]);
    clearGpuState(st.jobCode);
    const r = await complete({
      jobCode: job.code,
      artifactB64: buf.toString("base64"),
      sha256: sha256(buf),
      paramHash: job.paramLockHash,
      workerId: wid,
      ext: extFor(buf),
    });
    return { status: "DONE", job: claimedOf(job), sha256: r.sha256 };
  } catch (e) {
    st.fails += 1;
    st.attempts += 1;
    writeGpuState(st);
    if (st.fails >= GPU_MAX_CONSECUTIVE_FAILS) {
      clearGpuState(st.jobCode);
      await failJob(job.id, job.code, "BRIDGE_ULASILAMIYOR", {
        error: (e as Error).message,
        prompt_id: st.promptId,
      });
      return { status: "ERROR", error: "BRIDGE_ULASILAMIYOR", code: "BRIDGE_ULASILAMIYOR" };
    }
    return { status: "POLL_RETRY", error: (e as Error).message };
  }
}

/** Yeni gercek is baslat: durumu yaz, ilk submit'i dene. */
async function startRealRender(job: JobRow, wid: string): Promise<TickResult> {
  if (!bridgeUrl()) {
    await failJob(job.id, job.code, "BRIDGE_URL_YOK");
    return { status: "ERROR", error: "BRIDGE_URL_YOK", code: "BRIDGE_URL_YOK" };
  }
  const st: GpuState = {
    jobCode: job.code,
    promptId: "",
    firstAttemptAt: Date.now(),
    renderStartedAt: 0,
    attempts: 0,
    fails: 0,
  };
  try {
    const pid = await submitFor(job);
    st.promptId = pid;
    st.renderStartedAt = Date.now();
    writeGpuState(st);
    await audit("WORKER", "GPU_SUBMIT", {
      job: job.code,
      stage: job.stage,
      prompt_id: pid,
      resolution: job.resolution,
    });
    return { status: "SUBMITTED", job: claimedOf(job), promptId: pid };
  } catch (e) {
    writeGpuState(st); // gamer kapali olabilir -> sonraki tick submit'i tekrar dener
    return { status: "SUBMIT_WAIT", job: claimedOf(job), error: (e as Error).message };
  }
}

export async function simWorkerTick(workerId = "SIM-TOZ-GAMER", opts: SimOpts = {}) {
  const wid = opts.real ? "GPU-TOZ-GAMER" : workerId;
  // A panel tick must never create a GAMER heartbeat. Only the real worker's
  // authenticated /api/worker/heartbeat endpoint can mark GAMER online.
  if (!opts.skipHeartbeat && !opts.real) await heartbeat({ workerId: wid, simulated: true });
  if (opts.real) {
    try {
      const inflight = await realGpuTickInFlight(wid);
      if (inflight) return inflight;
    } catch (e) {
      return { status: "ERROR", error: (e as Error).message, code: "GPU_TICK_ERROR" } as TickResult;
    }
  }
  const c = await claim(wid);
  if (!("job" in c) || !c.job) return { status: c.reason ?? "NO_JOB" } as { status: string; job?: ClaimedJob; sha256?: string; error?: string; code?: string };
  const job = c.job as ClaimedJob;
  const mode = renderModeForClaim(job.stage, !!opts.real);
  if (mode === "unsupported") {
    const row = await getJobRow(job.code);
    if (row) await failJob(row.id, row.code, "REAL_RENDER_UNSUPPORTED_STAGE");
    return { status: "ERROR", error: "REAL_RENDER_UNSUPPORTED_STAGE", code: "REAL_RENDER_UNSUPPORTED_STAGE", job };
  }
  if (mode === "real") {
    const row = await getJobRow(job.code);
    if (!row) return { status: "ERROR", error: "JOB_ROW_MISSING", code: "JOB_ROW_MISSING", job };
    return await startRealRender(row, wid);
  }
  // renderArtifact is reachable only through the explicit simulation mode.
  const art = renderArtifact(job);
  try {
    const r = await complete({
      jobCode: job.code,
      artifactB64: art.toString("base64"),
      sha256: opts.tamperSha ? sha256("tampered") : sha256(art),
      paramHash: opts.tamperParamHash ? "f".repeat(64) : job.paramLockHash,
      workerId: wid,
    });
    return { status: "DONE", job, sha256: r.sha256 };
  } catch (e) {
    return { status: "ERROR", job, error: (e as Error).message, code: (e as { code?: string }).code };
  }
}

/** Production tick: never emits a heartbeat and never falls back to simulation. */
export async function realWorkerTick() {
  return simWorkerTick("GPU-TOZ-GAMER", { real: true, skipHeartbeat: true });
}
