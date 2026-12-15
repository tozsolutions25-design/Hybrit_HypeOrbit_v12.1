import fs from "fs";
import path from "path";
import { walk } from "./paths";

const PATTERNS: { name: string; re: RegExp }[] = [
  { name: "nvidia_api_key", re: /nvapi-[A-Za-z0-9_\-]{16,}/g },
  { name: "openai_style_key", re: /\bsk-[A-Za-z0-9]{20,}/g },
  { name: "bearer_token", re: /Bearer\s+[A-Za-z0-9._\-]{24,}/g },
  { name: "private_key_block", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { name: "generic_secret_assignment", re: /(api[_-]?key|secret|token|password)\s*[:=]\s*["']?(?!process\.env|\$env|os\.environ)[A-Za-z0-9_\-./+]{20,}["']?/gi },
];

function envSecretValues(): string[] {
  const out: string[] = [];
  for (const n of ["NVIDIA_API_KEY", "HYPEORBIT_WORKER_TOKEN", "HYPEORBIT_OWNER_TOKEN"]) {
    const v = process.env[n];
    if (v && v.length >= 8) out.push(v);
  }
  return out;
}

export function findSecrets(text: string): string[] {
  const hits: string[] = [];
  for (const p of PATTERNS) {
    p.re.lastIndex = 0;
    if (p.re.test(text)) hits.push(p.name);
  }
  for (const v of envSecretValues()) if (text.includes(v)) hits.push("env_secret_value");
  return hits;
}

export function redact(text: string): string {
  let out = text;
  for (const p of PATTERNS) out = out.replace(p.re, "[REDACTED]");
  for (const v of envSecretValues()) out = out.split(v).join("[REDACTED]");
  return out;
}

export function redactDeep<T>(value: T): T {
  return JSON.parse(redact(JSON.stringify(value))) as T;
}

export type LeakReport = { scannedFiles: number; leaks: { file: string; kinds: string[] }[] };

export function scanDirForSecrets(dirs: string[], skipNames: string[] = []): LeakReport {
  const leaks: LeakReport["leaks"] = [];
  let scanned = 0;
  for (const d of dirs) {
    for (const f of walk(d)) {
      if (skipNames.some((s) => f.includes(s))) continue;
      let st;
      try {
        st = fs.statSync(f);
      } catch {
        continue;
      }
      if (st.size > 5_000_000) continue;
      scanned++;
      const txt = fs.readFileSync(f, "utf8");
      const kinds = findSecrets(txt);
      if (kinds.length) leaks.push({ file: path.relative(process.cwd(), f), kinds });
    }
  }
  return { scannedFiles: scanned, leaks };
}
