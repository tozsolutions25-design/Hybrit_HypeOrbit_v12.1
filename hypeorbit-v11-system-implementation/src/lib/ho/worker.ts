import { claim, complete, heartbeat } from "./queue";
import { sha256 } from "./util";

type ClaimedJob = {
  code: string;
  stage: string;
  resolution: string | null;
  orderCode: string;
  title: string;
  params: { prompt: string; scene_motion: string; seed: number; workflow: string; timing_audio: string } | null;
  paramLockHash: string | null;
};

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

export type SimOpts = { tamperParamHash?: boolean; tamperSha?: boolean; skipHeartbeat?: boolean };

export async function simWorkerTick(workerId = "SIM-TOZ-GAMER", opts: SimOpts = {}) {
  if (!opts.skipHeartbeat) await heartbeat({ workerId, simulated: true });
  const c = await claim(workerId);
  if (!("job" in c) || !c.job) return { status: c.reason ?? "NO_JOB" } as { status: string; job?: ClaimedJob; sha256?: string; error?: string; code?: string };
  const job = c.job as ClaimedJob;
  const art = renderArtifact(job);
  try {
    const r = await complete({
      jobCode: job.code,
      artifactB64: art.toString("base64"),
      sha256: opts.tamperSha ? sha256("tampered") : sha256(art),
      paramHash: opts.tamperParamHash ? "f".repeat(64) : job.paramLockHash,
      workerId,
    });
    return { status: "DONE", job, sha256: r.sha256 };
  } catch (e) {
    return { status: "ERROR", job, error: (e as Error).message, code: (e as { code?: string }).code };
  }
}
