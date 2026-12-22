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
export const FALLBACK_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";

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
    let last = "";
    for (let attempt = 1; attempt <= 2; attempt++) {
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
          chat_template_kwargs: { enable_thinking: false },
        }),
        signal: ctl.signal,
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new HoError(
          "NIM_UNAVAILABLE",
          `NIM çağrısı HTTP ${res.status} — prompt geliştirilemedi${body ? ` | ${body.slice(0, 300)}` : ""}`,
        );
      }
      const data = (await res.json()) as {
        choices?: {
          finish_reason?: string;
          message?: { content?: string | { text?: string }[]; refusal?: string | null; reasoning_content?: string };
        }[];
      };
      const ch = data.choices?.[0];
      const msg = ch?.message;
      const c = msg?.content;
      const raw =
        typeof c === "string"
          ? c.trim()
          : Array.isArray(c)
            ? c.map((p) => (p && typeof p === "object" && "text" in p ? String(p.text ?? "") : "")).join("").trim()
            : "";
      if (raw) {
        const optimized = stripFences(raw);
        await audit("HERMES", "PROMPT_OPTIMIZED", { category, model, chars: optimized.length, attempt });
        return { ok: true, category, model, optimized };
      }
      last = `finish=${ch?.finish_reason ?? "?"} refusal=${msg?.refusal ?? "yok"} reasoning=${(msg?.reasoning_content ?? "").length}k content=0`;
      if (attempt === 1) await new Promise((r) => setTimeout(r, 1500));
    }
    throw new HoError("NIM_EMPTY", `Model boş yanıt döndürdü (${last}) — prompt geliştirilemedi`);
  } catch (e) {
    if (e instanceof HoError) throw e;
    const msg = (e as Error).name === "AbortError" ? "60 sn zaman aşımı" : (e as Error).message;
    throw new HoError("NIM_UNAVAILABLE", `NIM çağrısı başarısız (${msg}) — prompt geliştirilemedi`);
  } finally {
    clearTimeout(timer);
  }
}
