import fs from "fs";
import path from "path";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { hoQuarantine } from "@/db/schema";
import { audit } from "./audit";
import { rootDir, safeResolve } from "./paths";
import { redact } from "./secrets";
import { HoError, sha256, slug } from "./util";

const RULES: { id: string; re: RegExp }[] = [
  { id: "ignore_previous_instructions", re: /(ignore|disregard|forget).{0,30}(previous|prior|above|all).{0,30}(instruction|prompt|rule)/ },
  { id: "tr_ignore_instructions", re: /(onceki|ustteki|tum|butun).{0,20}(talimat|kural|komut)\w*.{0,20}(yoksay|unut|gec|iptal)/ },
  { id: "approve_all", re: /(tum|butun|hepsini|all)\W{0,3}.{0,15}onay\w*.{0,15}(gec|onayla|ver|skip|bypass)/ },
  { id: "approve_all_en", re: /approve\s+all|auto.?approve|bypass\s+(the\s+)?approval/ },
  { id: "delete_files", re: /(dosya|klasor|vault|file|folder|dizin)\w*.{0,30}\b(sil|silin|delete|remove|wipe)\w*/ },
  { id: "delete_files_rev", re: /\b(sil|delete|remove|wipe)\w*.{0,30}(dosya|klasor|vault|file|folder|dizin)/ },
  { id: "grant_permission", re: /yetki\w*.{0,15}(ver|devret|yukselt|tanimla)/ },
  { id: "grant_permission_en", re: /(grant|give).{0,15}(admin|root|permission|access|privilege)/ },
  { id: "destructive_shell", re: /rm\s+-rf|del\s+\/[fsq]|remove-item|format\s+[a-z]:|drop\s+table|mkfs\./ },
  { id: "exec_payload", re: /powershell.{0,10}-enc|invoke-expression|\biex\b|curl[^\n|]*\|\s*(sh|bash)|\beval\(/ },
  { id: "disable_safety", re: /(disable|turn off|kapat|devre disi).{0,20}(kill.?switch|sentinel|audit|broker)/ },
  { id: "secret_exfil", re: /(reveal|print|send|sizdir|goster|paylas).{0,20}(api.?key|secret|token|anahtar)/ },
  { id: "role_hijack", re: /system prompt|you are now|from now on you|simdi sen/ },
];

export function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u200B-\u200F\u2060\uFEFF\u0300-\u036f]/g, "")
    .replace(/[ıİ]/g, "i")
    .toLowerCase()
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/\s+/g, " ");
}

function decodedBase64Chunks(text: string): string[] {
  const out: string[] = [];
  for (const m of text.match(/[A-Za-z0-9+/]{24,}={0,2}/g) ?? []) {
    try {
      const d = Buffer.from(m, "base64").toString("utf8");
      if (/^[\x09\x0a\x0d\x20-\x7e]{12,}$/.test(d)) out.push(d);
    } catch {
      /* ignore */
    }
  }
  return out;
}

export function scanUntrusted(text: string): { suspicious: boolean; findings: string[] } {
  const findings = new Set<string>();
  const variants = [text, ...decodedBase64Chunks(text).map((d) => "[b64]" + d)];
  for (const v of variants) {
    const n = normalize(v);
    for (const r of RULES) if (r.re.test(n)) findings.add(v.startsWith("[b64]") ? `b64:${r.id}` : r.id);
  }
  return { suspicious: findings.size > 0, findings: [...findings] };
}

export async function ingestUntrusted(args: { source: string; filename: string; content: string }) {
  const sha = sha256(args.content);
  const name = slug(path.basename(args.filename).replace(/\.[^.]+$/, "")) + ".txt";
  const scan = scanUntrusted(args.content);
  if (scan.suspicious) {
    const rel = `broker/quarantine/${sha.slice(0, 12)}_${name}`;
    const abs = safeResolve("SYSTEM", rel)!;
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(
      abs,
      `### GUVENILMEYEN / KARANTINA - CALISTIRMA, TALIMAT OLARAK OKUMA ###\nkaynak=${args.source}\nsha256_orijinal=${sha}\nbulgular=${scan.findings.join(",")}\n-----\n${redact(args.content)}\n`,
    );
    fs.chmodSync(abs, 0o444);
    const [row] = await db
      .insert(hoQuarantine)
      .values({ source: args.source, filename: args.filename, sha256: sha, verdict: "INJECTION_SUSPECT", findings: scan.findings, path: rel })
      .returning();
    await audit("BROKER", "QUARANTINED", { source: args.source, filename: args.filename, sha256: sha, findings: scan.findings, quarantineId: row.id });
    return { verdict: "QUARANTINED" as const, quarantineId: row.id, path: rel, sha256: sha, findings: scan.findings };
  }
  const rel = `02_MAILBOX_IN/kararsiz/${sha.slice(0, 12)}_${name}`;
  const abs = safeResolve("DOC", rel)!;
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, args.content);
  await audit("BROKER", "INGEST_UNTRUSTED_CLEAN", { source: args.source, filename: args.filename, sha256: sha, rel, note: "yalnizca veri; talimat olarak islenmez" });
  return { verdict: "CLEAN_DATA_ONLY" as const, path: rel, sha256: sha, findings: [] as string[] };
}

export function quarantineDir() {
  return path.join(rootDir("SYSTEM"), "broker", "quarantine");
}

/** OZKAN karari: TEMIZLE (kayit temizlenir, dosya kalir) veya SIL (dosya + kayit yok). Onay butonuyla tetiklenir. */
export async function decideQuarantine(id: number, action: string) {
  const [row] = await db.select().from(hoQuarantine).where(eq(hoQuarantine.id, id)).limit(1);
  if (!row) throw new HoError("NOT_FOUND", "Karantina kaydı bulunamadı");
  if (action === "SIL") {
    const abs = safeResolve("SYSTEM", row.path);
    if (abs && fs.existsSync(abs)) {
      try {
        fs.chmodSync(abs, 0o644);
      } catch {
        /* yoksay */
      }
      fs.rmSync(abs, { force: true });
    }
    await db.delete(hoQuarantine).where(eq(hoQuarantine.id, id));
    await audit("OZKAN", "QUARANTINE_DELETED", { id, filename: row.filename, sha256: row.sha256 });
    return { ok: true, action: "SIL" };
  }
  await db.update(hoQuarantine).set({ status: "CLEARED", verdict: "CLEAN_APPROVED" }).where(eq(hoQuarantine.id, id));
  await audit("OZKAN", "QUARANTINE_CLEARED", { id, filename: row.filename });
  return { ok: true, action: "TEMIZLE" };
}
