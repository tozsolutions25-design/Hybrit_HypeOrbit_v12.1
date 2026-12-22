import fs from "fs";
import path from "path";
import { audit } from "./audit";
import { loadConfig, rootDir } from "./paths";

/**
 * FAZ3-B GERCEK GPU WORKER (OZKAN 22.12 onayli akis):
 *   panel -> AgentBridge (192.168.1.100:5080) -> ComfyUI (127.0.0.1:8188)
 * Sozlesme (22.12 duman testi ile kanitli):
 *   POST /api/submit  {job_id:<uuid>, workflow:{...}} -> 202 {prompt_id}
 *   GET  /api/jobs/<prompt_id> -> ComfyUI /history (biten is: outputs+status)
 *   GET  /api/view?filename&subfolder&type -> PNG baytlari
 *   auth = yalniz IP allowlist (192.168.1.13), token yok.
 * Durum dosyalari: SYSTEM/gpu_jobs/<jobCode>.json (cikti bolgesi disinda).
 */

type BridgeTier = { bridge_url?: string; comfyui_url?: string };
type RouterCfg = { tiers: Record<string, BridgeTier> };

/** Submit ilk denemesi: gamer kapaliysa acilmayi bekler. */
export const GPU_SUBMIT_TIMEOUT_MS = 30 * 60 * 1000;
/** Render suresi: ilk is 11.4 dk kanitli (model yukleme dahil), 1080p icin pay. */
export const GPU_RENDER_TIMEOUT_MS = 30 * 60 * 1000;
/** Art arda basarisiz submit/poll (5 sn tick ile ~5 dk). */
export const GPU_MAX_CONSECUTIVE_FAILS = 60;
/** Durum dosyasi olmadan RUNNING kalan is icin son tuzak. */
export const GPU_STUCK_MS = 35 * 60 * 1000;

export type GpuState = {
  jobCode: string;
  /** "" = submit henuz basarili olmadi (sonraki tick tekrar dener). */
  promptId: string;
  firstAttemptAt: number;
  /** promptId alindigi an (render sayaci buradan baslar). */
  renderStartedAt: number;
  attempts: number;
  fails: number;
};

const stateDir = () => path.join(rootDir("SYSTEM"), "gpu_jobs");

export function readGpuState(jobCode: string): GpuState | null {
  try {
    const f = path.join(stateDir(), jobCode + ".json");
    if (!fs.existsSync(f)) return null;
    return JSON.parse(fs.readFileSync(f, "utf8")) as GpuState;
  } catch {
    return null;
  }
}

export function listGpuStates(): GpuState[] {
  try {
    const d = stateDir();
    if (!fs.existsSync(d)) return [];
    const out: GpuState[] = [];
    for (const f of fs.readdirSync(d)) {
      if (!f.endsWith(".json")) continue;
      try {
        out.push(JSON.parse(fs.readFileSync(path.join(d, f), "utf8")) as GpuState);
      } catch {
        /* bozuk dosya atla */
      }
    }
    return out;
  } catch {
    return [];
  }
}

export function writeGpuState(s: GpuState): void {
  const d = stateDir();
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, s.jobCode + ".json"), JSON.stringify(s));
}

export function clearGpuState(jobCode: string): void {
  try {
    fs.unlinkSync(path.join(stateDir(), jobCode + ".json"));
  } catch {
    /* zaten yok */
  }
}

/** router_config.json -> tiers.local_gpu.bridge_url (gecersiz/placeholder ise null). */
export function bridgeUrl(): string | null {
  try {
    const cfg = loadConfig<RouterCfg>("router_config.json");
    const u = cfg.tiers?.local_gpu?.bridge_url;
    return u && /^https?:\/\/[^\s]+$/i.test(u) && !u.includes("EKSIK") ? u : null;
  } catch {
    return null;
  }
}

/**
 * Z-Image Turbo API workflow'u — 22.12 duman testinde GAMER ComfyUI'inde
 * birebir calisan grafikten (10 node) yeniden kuruldu.
 */
export function buildZImageWorkflow(a: {
  prompt: string;
  width: number;
  height: number;
  seed: number;
  prefix: string;
}): Record<string, { class_type: string; inputs: Record<string, unknown> }> {
  return {
    "28": { class_type: "UNETLoader", inputs: { unet_name: "z_image_turbo_bf16.safetensors", weight_dtype: "default" } },
    "30": { class_type: "CLIPLoader", inputs: { clip_name: "qwen_3_4b.safetensors", type: "lumina2", device: "default" } },
    "29": { class_type: "VAELoader", inputs: { vae_name: "ae.safetensors" } },
    "27": { class_type: "CLIPTextEncode", inputs: { clip: ["30", 0], text: a.prompt } },
    "33": { class_type: "ConditioningZeroOut", inputs: { conditioning: ["27", 0] } },
    "13": { class_type: "EmptySD3LatentImage", inputs: { width: a.width, height: a.height, batch_size: 1 } },
    "11": { class_type: "ModelSamplingAuraFlow", inputs: { model: ["28", 0], shift: 3, sampling: "flow" } },
    "3": {
      class_type: "KSampler",
      inputs: {
        model: ["11", 0],
        positive: ["27", 0],
        negative: ["33", 0],
        latent_image: ["13", 0],
        seed: a.seed,
        steps: 8,
        cfg: 1,
        sampler_name: "res_multistep",
        scheduler: "simple",
        denoise: 1,
      },
    },
    "8": { class_type: "VAEDecode", inputs: { samples: ["3", 0], vae: ["29", 0] } },
    "63": { class_type: "SaveImage", inputs: { images: ["8", 0], filename_prefix: a.prefix } },
  };
}

async function bridgeJson(url: string, init?: RequestInit, timeoutMs = 15000): Promise<unknown> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  const text = await res.text();
  let body: unknown = null;
  try {
    body = JSON.parse(text);
  } catch {
    /* non-json govde */
  }
  if (!res.ok) {
    const err = (body as { error?: string } | null)?.error;
    throw new Error(typeof err === "string" && err ? err : `HTTP_${res.status}`);
  }
  return body;
}

export async function bridgeSubmit(args: { jobId: string; workflow: Record<string, unknown> }): Promise<string> {
  const base = bridgeUrl();
  if (!base) throw new Error("BRIDGE_URL_YOK");
  const body = await bridgeJson(
    `${base}/api/submit`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ job_id: args.jobId, workflow: args.workflow }),
    },
    30000,
  );
  const pid = (body as { prompt_id?: unknown } | null)?.prompt_id;
  if (typeof pid !== "string" || !pid) throw new Error("PROMPT_ID_YOK");
  return pid;
}

export type GpuImage = { filename: string; subfolder: string; type: string };
export type PollResult = { state: "running" } | { state: "done"; images: GpuImage[] } | { state: "error"; message: string };

export async function bridgePoll(promptId: string): Promise<PollResult> {
  const base = bridgeUrl();
  if (!base) throw new Error("BRIDGE_URL_YOK");
  const body = await bridgeJson(`${base}/api/jobs/${encodeURIComponent(promptId)}`);
  const entry = (body as Record<string, unknown> | null)?.[promptId] as
    | { outputs?: Record<string, { images?: unknown[] }>; status?: { status_str?: string; messages?: unknown[] } }
    | undefined;
  if (!entry) return { state: "running" }; // history = yalnizca biten isler; {} = henuz bitmedi
  const images: GpuImage[] = [];
  for (const o of Object.values(entry.outputs ?? {})) {
    for (const raw of o.images ?? []) {
      const im = raw as { filename?: unknown; subfolder?: unknown; type?: unknown };
      if (im && typeof im.filename === "string") {
        images.push({
          filename: im.filename,
          subfolder: typeof im.subfolder === "string" ? im.subfolder : "",
          type: typeof im.type === "string" ? im.type : "output",
        });
      }
    }
  }
  if (entry.status?.status_str === "error") {
    let message = "render_hatasi";
    for (const m of entry.status.messages ?? []) {
      if (Array.isArray(m) && m[0] === "execution_error") {
        const d = (m[1] ?? {}) as { exception_message?: string; node_type?: string };
        message = `${d.node_type ?? "?"}: ${(d.exception_message ?? "hata").slice(0, 180)}`;
      }
    }
    return { state: "error", message };
  }
  if (images.length) return { state: "done", images };
  return { state: "running" };
}

export async function bridgeView(img: GpuImage): Promise<Buffer> {
  const base = bridgeUrl();
  if (!base) throw new Error("BRIDGE_URL_YOK");
  const q = new URLSearchParams({ filename: img.filename, subfolder: img.subfolder, type: img.type });
  const res = await fetch(`${base}/api/view?${q.toString()}`, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`VIEW_HTTP_${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 100) throw new Error("VIEW_BOS");
  return buf;
}

/** PNG/JPG/WEBP sihirli baytlarindan uzanti; digerleri bin. */
export function extFor(buf: Buffer): string {
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  return "bin";
}

export async function auditGpu(event: string, data: Record<string, unknown>): Promise<void> {
  await audit("WORKER", event, data);
}
