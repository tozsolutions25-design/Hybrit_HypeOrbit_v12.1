// HypeOrbit V11 - TOZ-GAMER worker_agent (E:\LOCAL\worker_agent\worker_agent.mjs)
// Calisma: heartbeat -> claim -> render -> SHA-256 -> complete. Sir yalnizca ortam degiskenlerinden okunur.
//   MONSTER_URL                (zorunlu)   ornek http://<MONSTER-IP>:<PORT>
//   HYPEORBIT_WORKER_TOKEN     (onerilir)  Monster ile ayni deger
//   RENDER_MODE                simulated | comfyui   (varsayilan simulated)
//   WORK_DIR                   E:\LOCAL\gpu_work (varsayilan ./gpu_work)
//   WORKER_ID                  varsayilan hostname
// Bayrak: --once  (tek tur calis ve cik)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

const MONSTER = (process.env.MONSTER_URL || "").replace(/\/$/, "");
const TOKEN = process.env.HYPEORBIT_WORKER_TOKEN || "";
const MODE = process.env.RENDER_MODE || "simulated";
const WORK = process.env.WORK_DIR || path.join(process.cwd(), "gpu_work");
const ID = process.env.WORKER_ID || os.hostname();
const ONCE = process.argv.includes("--once");
const HB_MS = 15000;

if (!MONSTER) {
  console.error("MONSTER_URL tanimli degil (EKSIK_BILGI) - cikiliyor");
  process.exit(2);
}
if (MODE === "comfyui") {
  console.error("RENDER_MODE=comfyui HENUZ UYGULANMADI: ComfyUI adresi ve kilitli workflow bilgisi EKSIK_BILGI. Simulated kullanin.");
  process.exit(3);
}

const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const log = (...a) => {
  const line = `${new Date().toISOString()} ${a.join(" ")}`;
  console.log(line);
  try {
    fs.mkdirSync(path.join(WORK, "..", "logs_local"), { recursive: true });
    fs.appendFileSync(path.join(WORK, "..", "logs_local", "worker.log"), line + "\n");
  } catch {}
};

async function post(action, body) {
  const res = await fetch(`${MONSTER}/api/worker/${action}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-worker-token": TOKEN },
    body: JSON.stringify({ workerId: ID, ...body }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${action} HTTP ${res.status}: ${data.error || ""} ${data.code || ""}`);
  return data;
}

// Monster tarafindaki renderArtifact ile birebir ayni (deterministik, SIMULE).
function render(job) {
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

async function cycle() {
  const hb = await post("heartbeat", { host: os.hostname(), renderMode: MODE });
  log("heartbeat ok mode=" + hb.mode);
  const c = await post("claim", {});
  if (!c.job) {
    log("is yok:", c.reason);
    return false;
  }
  const job = c.job;
  log("is alindi", job.code, job.stage, job.resolution);
  const dir = path.join(WORK, job.stage === "FINAL_HIGHRES" ? "stage2_highres" : "stage1_lowres");
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(path.join(WORK, "outbox_verified"), { recursive: true });
  const art = render(job);
  const file = path.join(dir, `${job.code}.txt`);
  fs.writeFileSync(file, art);
  const sum = sha256(fs.readFileSync(file));
  const r = await post("complete", { jobCode: job.code, artifactB64: art.toString("base64"), sha256: sum, paramHash: job.paramLockHash });
  fs.copyFileSync(file, path.join(WORK, "outbox_verified", `${job.code}.txt`));
  log("tamamlandi", job.code, "sha256=" + r.sha256);
  // B-05 otomatik defter kaydi (K1b) - basarisiz olsa da gorev sonucunu etkilemez.
  try {
    await post("note", {
      agent: "BIRIM-05",
      unit: "BIRIM-05",
      kind: "GOREV",
      title: `Gorev tamamlandi ${job.code}`,
      content: `${job.code} stage=${job.stage} resolution=${job.resolution} sha256=${sum} order=${job.orderCode ?? "-"} param_lock=${job.paramLockHash ?? "-"}`,
    });
    log("defter kaydi ok", job.code);
  } catch (e) {
    log("defter kaydi atlandi", e.message);
  }
  return true;
}

(async () => {
  log(`worker basladi id=${ID} mode=${MODE} monster=${MONSTER}`);
  do {
    try {
      let more = await cycle();
      while (more && !ONCE) more = await cycle();
    } catch (e) {
      log("HATA", e.message);
    }
    if (ONCE) break;
    await new Promise((r) => setTimeout(r, HB_MS));
  } while (true);
})();
