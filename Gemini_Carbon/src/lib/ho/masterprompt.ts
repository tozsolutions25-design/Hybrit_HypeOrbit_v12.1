import { audit } from "./audit";
import { loadConfig } from "./paths";
import { HoError } from "./util";
import { routeCategory, systemPrompt } from "@/prompts/masterPrompt";

type RouterCfg = {
  tiers: {
    fast_cloud: { base_url: string; api_key_env: string; model_id: string | null; model_name_filter: string };
  };
};

/** S3 onayli hizli model (router_config'te model_id EKSIK_BILGI olursa yedek). */
const FALLBACK_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";

function stripFences(s: string): string {
  const m = s.match(/^```[a-zA-Z]*\n([\s\S]*?)\n?```$/);
  return (m ? m[1] : s).trim();
}

/**
 * Master Prompt motoru: görev metnini kategoriye göre NVIDIA NIM (fast_cloud) ile
 * geliştirilmiş tek bir master prompt'a çevirir. Model çağrılamazsa HATA döner —
 * uydurma/yerel sahte prompt ÜRETİLMEZ (No-Guess).
 */
export async function optimizePrompt(input: { kind: string; text: string }): Promise<{
  ok: true;
  category: string;
  model: string;
  optimized: string;
}> {
  const text = String(input.text ?? "").trim();
  if (text.length < 20) throw new HoError("BAD_PROMPT", "Metin kısa (en az 20 karakter) — önce emir detayını yaz");
  const category = routeCategory(`${input.kind ?? ""} ${text}`);
  const tier = loadConfig<RouterCfg>("router_config.json").tiers.fast_cloud;
  const model = tier.model_id || FALLBACK_MODEL;
  const keyEnv = tier.api_key_env || "NVIDIA_API_KEY";
  const key = process.env[keyEnv];
  if (!key) {
    throw new HoError("NIM_UNAVAILABLE", `${keyEnv} ortam değişkeni yok — canlı çağrı yapılmaz, uydurma prompt ÜRETİLMEZ`);
  }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 60_000);
  try {
    const res = await fetch(`${tier.base_url}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt(category) },
          { role: "user", content: text },
        ],
        temperature: 0.4,
        max_tokens: 2400,
      }),
      signal: ctl.signal,
    });
    if (!res.ok) throw new HoError("NIM_UNAVAILABLE", `NIM çağrısı HTTP ${res.status} — prompt geliştirilemedi`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const raw = data.choices?.[0]?.message?.content?.trim();
    if (!raw) throw new HoError("NIM_EMPTY", "Model boş yanıt döndürdü — prompt geliştirilemedi");
    const optimized = stripFences(raw);
    await audit("HERMES", "PROMPT_OPTIMIZED", { category, model, chars: optimized.length });
    return { ok: true, category, model, optimized };
  } catch (e) {
    if (e instanceof HoError) throw e;
    const msg = (e as Error).name === "AbortError" ? "60 sn zaman aşımı" : (e as Error).message;
    throw new HoError("NIM_UNAVAILABLE", `NIM çağrısı başarısız (${msg}) — prompt geliştirilemedi`);
  } finally {
    clearTimeout(timer);
  }
}
