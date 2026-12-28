import fs from "fs";
import os from "os";
import { execFileSync } from "child_process";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { loadConfig, SANDBOX } from "./paths";

export type EnvItem = { id: string; status: "OK" | "DOGRULANAMADI" | "EKSIK_BILGI" | "UYARI"; msg: string };

type RouterCfg = { tiers: { fast_cloud: { base_url: string; model_name_filter: string } } };

export async function nemotronHealth(): Promise<EnvItem[]> {
  const out: EnvItem[] = [];
  const r = loadConfig<RouterCfg>("router_config.json").tiers.fast_cloud;
  const key = process.env.NVIDIA_API_KEY;
  const call = async (auth: boolean) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 9000);
    try {
      const res = await fetch(`${r.base_url}/models`, { headers: auth && key ? { Authorization: `Bearer ${key}` } : {}, signal: ctl.signal });
      const body = res.ok ? ((await res.json()) as { data?: { id: string }[] }) : null;
      return { status: res.status, ids: (body?.data ?? []).map((m) => m.id) };
    } catch (e) {
      return { status: 0, ids: [] as string[], err: (e as Error).name };
    } finally {
      clearTimeout(t);
    }
  };
  if (!key) {
    out.push({ id: "NIM-KEY", status: "DOGRULANAMADI", msg: "NVIDIA_API_KEY ortam degiskeni tanimli degil; kimlik dogrulamali saglik cagrisi YAPILAMADI" });
    const pub = await call(false);
    if (pub.status === 200) {
      const nem = pub.ids.filter((i) => i.toLowerCase().includes("nemotron"));
      out.push({ id: "NIM-REACH", status: "OK", msg: `${r.base_url}/models anahtarsiz erisilebilir (HTTP 200). Katalogda ${nem.length} adet 'nemotron' model kimligi gorundu; ornek: ${nem.slice(0, 3).join(", ") || "-"}` });
    } else {
      out.push({ id: "NIM-REACH", status: "DOGRULANAMADI", msg: `NIM katalogu anahtarsiz alinamadi (HTTP ${pub.status}${"err" in pub ? ", " + pub.err : ""})` });
    }
  } else {
    const a = await call(true);
    out.push(
      a.status === 200
        ? { id: "NIM-AUTH", status: "OK", msg: `Kimlik dogrulamali /models cagrisi HTTP 200; ${a.ids.length} model` }
        : { id: "NIM-AUTH", status: "UYARI", msg: `Kimlik dogrulamali cagri basarisiz: HTTP ${a.status}` },
    );
  }
  return out;
}

export async function environmentAudit(): Promise<EnvItem[]> {
  const items: EnvItem[] = [];
  const win = process.platform === "win32";
  items.push(
    win
      ? { id: "ENV-OS", status: "OK", msg: `Windows (${os.release()})` }
      : { id: "ENV-OS", status: "DOGRULANAMADI", msg: `Sanal ortam ${process.platform} (${os.release()}); hedef Windows 11 Pro bu ortamda dogrulanamaz` },
  );
  for (const d of ["C:\\", "D:\\", "E:\\"]) {
    items.push(
      win
        ? { id: `ENV-DRIVE-${d[0]}`, status: fs.existsSync(d) ? "OK" : "UYARI", msg: `${d} ${fs.existsSync(d) ? "erisilebilir" : "bulunamadi"}` }
        : { id: `ENV-DRIVE-${d[0]}`, status: "DOGRULANAMADI", msg: `${d} surucusu Linux sandbox'ta yok; sanal kokler ${SANDBOX} altinda` },
    );
  }
  try {
    const s = fs.statfsSync(SANDBOX.startsWith("/") ? "/" : SANDBOX);
    items.push({ id: "ENV-DISK", status: "OK", msg: `Sanal disk bos alan ~${((s.bavail * s.bsize) / 1e9).toFixed(1)} GB (yalnizca sandbox hacmi)` });
  } catch {
    items.push({ id: "ENV-DISK", status: "DOGRULANAMADI", msg: "Disk bilgisi okunamadi" });
  }
  try {
    await db.execute(sql`select 1`);
    items.push({ id: "ENV-DB", status: "OK", msg: "PostgreSQL erisilebilir" });
  } catch {
    items.push({ id: "ENV-DB", status: "UYARI", msg: "PostgreSQL erisilemedi" });
  }
  items.push({ id: "ENV-NODE", status: "OK", msg: `Node ${process.version}` });
  let pwsh = false;
  for (const bin of ["pwsh", "powershell"]) {
    try {
      execFileSync("which", [bin], { stdio: "ignore" });
      pwsh = true;
    } catch {
      /* not found */
    }
  }
  items.push(
    pwsh
      ? { id: "ENV-PWSH", status: "OK", msg: "PowerShell mevcut" }
      : { id: "ENV-PWSH", status: "DOGRULANAMADI", msg: "PowerShell yok: setup/windows/*.ps1 betikleri bu ortamda CALISTIRILAMADI (yalniz yazildi)" },
  );
  items.push({ id: "ENV-GAMER-NET", status: "EKSIK_BILGI", msg: "Canli GAMER ag testi bu ortamda yapilamadi; router_config degeriyle ayri canli test gerekir" });
  items.push({ id: "ENV-COMFY-OLLAMA", status: "DOGRULANAMADI", msg: "ComfyUI/Ollama/GPU bu ortamda yok; gercek render bu ortamda dogrulanamadi" });
  items.push({ id: "ENV-ACL", status: "DOGRULANAMADI", msg: "Windows NTFS ACL zorlamasi test edilemedi; yazma siniri uygulama katmaninda dogrulandi" });
  items.push(
    process.env.HYPEORBIT_OWNER_TOKEN
      ? { id: "ENV-OWNER-TOKEN", status: "OK", msg: "HYPEORBIT_OWNER_TOKEN tanimli (dashboard yazma islemleri korumali)" }
      : { id: "ENV-OWNER-TOKEN", status: "UYARI", msg: "HYPEORBIT_OWNER_TOKEN tanimli degil: dashboard kimlik dogrulamasiz (yalniz sanal test icin kabul edilebilir)" },
  );
  items.push(
    process.env.HYPEORBIT_WORKER_TOKEN
      ? { id: "ENV-WORKER-TOKEN", status: "OK", msg: "HYPEORBIT_WORKER_TOKEN tanimli" }
      : { id: "ENV-WORKER-TOKEN", status: "UYARI", msg: "HYPEORBIT_WORKER_TOKEN tanimli degil: worker API'si kimliksiz" },
  );
  items.push(...(await nemotronHealth()));
  return items;
}
