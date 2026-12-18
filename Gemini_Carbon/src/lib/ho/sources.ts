/* =========================================================================
   KAYNAK ALANI — emir kaynakları: URL, klasör tarama, sürükle-bırak yükleme
   Depolama: broker/order_sources/<EMIR>.json (manifest) + dosyalar
   02_MAILBOX_IN/projeler/<klasor>/ altında (güvenilmeyen bölge — vault'a
   geçiş yalnız OZKAN onayıyla; bu modül asla vault'a yazmaz).
   ========================================================================= */
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { audit } from "./audit";
import { assertNotKilled, brokerWrite } from "./guard";
import { normRel, safeResolve } from "./paths";
import { scanUntrusted } from "./quarantine";
import { HoError, nowIso, sha256 } from "./util";

const BASE = "02_MAILBOX_IN/projeler";
const MAX_SCAN_FILES = 500;
const MAX_UPLOAD_FILES = 12;
const MAX_UPLOAD_FILE_BYTES = 20 * 1024 * 1024; // dosya başı 20 MB (bigger → manuel kopya + TARA)
const MAX_UPLOAD_TOTAL_BYTES = 80 * 1024 * 1024; // bırakma toplamı 80 MB
const TEXT_EXT = new Set([".md", ".txt", ".json", ".csv", ".html", ".xml", ".yml", ".yaml", ".js", ".ts", ".tsx", ".py", ".sql", ".css"]);

export type SourceFile = { name: string; rel: string; size: number; sha256: string };
export type Manifest = { code: string; folder: string; urls: string[]; files: SourceFile[]; updatedAt: string };

/** ASCII kuralı: yol/isimlerde Türkçe karakter ve path ayıraçları yok. */
export function asciiName(raw: string): string {
  let n = path.basename(String(raw).replace(/\\/g, "/"));
  n = n.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/İ/g, "I");
  n = n.replace(/[^A-Za-z0-9._ -]/g, "_").replace(/\s+/g, "_").replace(/_{2,}/g, "_").replace(/^[_.\s-]+|[_.\s-]+$/g, "");
  if (!n || n === "." || n === "..") throw new HoError("BAD_NAME", `Geçersiz dosya/klasör adı: ${String(raw).slice(0, 60)}`);
  return n.slice(0, 120);
}

function checkCode(code: string): string {
  const c = String(code ?? "").trim().toUpperCase();
  if (!/^EMIR-[A-Z0-9]{4,}$/.test(c)) throw new HoError("BAD_CODE", `Geçersiz emir kodu: ${String(code).slice(0, 40)}`);
  return c;
}

function validUrl(u: string): boolean {
  try {
    const p = new URL(u.trim());
    return p.protocol === "http:" || p.protocol === "https:";
  } catch {
    return false;
  }
}

function hashFile(abs: string): string {
  const h = crypto.createHash("sha256");
  const fd = fs.openSync(abs, "r");
  try {
    const buf = Buffer.allocUnsafe(1024 * 1024);
    let bytes = 0;
     
    while (true) {
      const n = fs.readSync(fd, buf, 0, buf.length, bytes);
      if (n <= 0) break;
      h.update(buf.subarray(0, n));
      bytes += n;
    }
    return h.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}

function emptyManifest(code: string, folder?: string): Manifest {
  return { code, folder: asciiName(folder || code), urls: [], files: [], updatedAt: nowIso() };
}

function manifestAbs(code: string): string | null {
  return safeResolve("SYSTEM", `broker/order_sources/${code}.json`);
}

export function readManifest(codeRaw: string): Manifest | null {
  let code: string;
  try {
    code = checkCode(codeRaw);
  } catch {
    return null;
  }
  const abs = manifestAbs(code);
  if (!abs || !fs.existsSync(abs)) return null;
  try {
    return JSON.parse(fs.readFileSync(abs, "utf8")) as Manifest;
  } catch {
    return null;
  }
}

async function saveManifest(m: Manifest): Promise<Manifest> {
  m.updatedAt = nowIso();
  await brokerWrite({
    root: "SYSTEM",
    rel: `broker/order_sources/${m.code}.json`,
    content: JSON.stringify(m, null, 2),
    purpose: "order_sources",
  });
  return m;
}

function listDir(abs: string): { name: string; size: number }[] {
  if (!fs.existsSync(abs)) return [];
  const out: { name: string; size: number }[] = [];
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    if (e.isFile()) out.push({ name: e.name, size: fs.statSync(path.join(abs, e.name)).size });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** Panel "Kaynak Klasör" seçicisi: 02_MAILBOX_IN/projeler altındaki klasörler. */
export function listFolders(): string[] {
  const abs = safeResolve("DOC", BASE);
  if (!abs) return [];
  if (!fs.existsSync(abs)) fs.mkdirSync(abs, { recursive: true });
  return fs
    .readdirSync(abs, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

/** Emir oluşturulurken çağrılır: ilk manifest (URL'ler + planlanan klasör). */
export async function initSources(codeRaw: string, urls: string[], folder?: string): Promise<Manifest> {
  const code = checkCode(codeRaw);
  const m = readManifest(code) ?? emptyManifest(code, folder);
  if (folder) m.folder = asciiName(folder);
  let added = 0;
  for (const u of urls.map((x) => String(x).trim()).filter(validUrl).slice(0, 20)) {
    if (!m.urls.includes(u)) {
      m.urls.push(u);
      added++;
    }
  }
  await saveManifest(m);
  await audit("OZKAN", "ORDER_SOURCES_INIT", { order: code, folder: m.folder, urls: added });
  return m;
}

export async function addUrls(codeRaw: string, raw: unknown): Promise<{ manifest: Manifest; added: number; rejected: number }> {
  await assertNotKilled("OZKAN", "sources.addUrls");
  const code = checkCode(codeRaw);
  const list = Array.isArray(raw) ? raw.map((x) => String(x).trim()).filter(Boolean) : [];
  if (!list.length) throw new HoError("BAD_URL", "En az bir URL yaz");
  const good = list.filter(validUrl);
  const rejected = list.length - good.length;
  if (!good.length) throw new HoError("BAD_URL", "Geçerli http(s) URL bulunamadı");
  const m = readManifest(code) ?? emptyManifest(code);
  let added = 0;
  for (const u of good.slice(0, 20)) {
    if (!m.urls.includes(u)) {
      m.urls.push(u);
      added++;
    }
  }
  await saveManifest(m);
  await audit("OZKAN", "ORDER_SOURCE_URL_ADDED", { order: code, added, rejected });
  return { manifest: m, added, rejected };
}

/** Klasörü (varsa) oluşturur + dosyaları SHA-256 ile tarar, manifest'e yazar. */
export async function scanFolder(codeRaw: string, folderRaw?: string): Promise<{
  folder: string;
  count: number;
  bytes: number;
  findings: { name: string; findings: string[] }[];
  capped: boolean;
}> {
  await assertNotKilled("OZKAN", "sources.scanFolder");
  const code = checkCode(codeRaw);
  const folder = asciiName(folderRaw || readManifest(code)?.folder || code);
  const abs = safeResolve("DOC", `${BASE}/${folder}`);
  if (!abs) throw new HoError("WRITE_DENIED", "Klasör yolu kök dışına çıkıyor");
  fs.mkdirSync(abs, { recursive: true });

  const files: SourceFile[] = [];
  const findings: { name: string; findings: string[] }[] = [];
  let bytes = 0;
  let capped = false;

  const walk = (dir: string, prefix: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (files.length >= MAX_SCAN_FILES) {
        capped = true;
        return;
      }
      const p = path.join(dir, e.name);
      const rel = prefix ? `${prefix}/${e.name}` : e.name;
      if (e.isDirectory()) walk(p, rel);
      else if (e.isFile()) {
        const st = fs.statSync(p);
        files.push({ name: rel, rel: normRel(`${BASE}/${folder}/${rel}`), size: st.size, sha256: hashFile(p) });
        bytes += st.size;
        if (st.size > 0 && st.size <= 200 * 1024 && TEXT_EXT.has(path.extname(e.name).toLowerCase())) {
          try {
            const s = scanUntrusted(fs.readFileSync(p, "utf8"));
            if (s.suspicious) findings.push({ name: rel, findings: s.findings });
          } catch {
            /* okunamayan metin dosyası atlanır */
          }
        }
      }
    }
  };
  walk(abs, "");

  const m = readManifest(code) ?? emptyManifest(code, folder);
  m.folder = folder;
  m.files = files;
  await saveManifest(m);
  await audit("OZKAN", "ORDER_SOURCE_SCANNED", { order: code, folder, count: files.length, bytes, suspicious: findings.length, capped });
  return { folder, count: files.length, bytes, findings, capped };
}

function b64Size(data: string): number {
  const pad = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((data.length * 3) / 4) - pad);
}

/** Sürükle-bırak yükleme: dosya içeriği gelir (yol gelmez) → 02_MAILBOX_IN'e yazılır. */
export async function uploadFiles(codeRaw: string, raw: unknown): Promise<{ folder: string; added: string[]; flagged: string[] }> {
  await assertNotKilled("OZKAN", "sources.upload");
  const code = checkCode(codeRaw);
  const arr = Array.isArray(raw) ? raw : [];
  if (!arr.length) throw new HoError("BAD_UPLOAD", "Dosya yok");
  if (arr.length > MAX_UPLOAD_FILES) throw new HoError("BAD_UPLOAD", `Tek seferde en fazla ${MAX_UPLOAD_FILES} dosya`);

  const m = readManifest(code) ?? emptyManifest(code);
  const folder = asciiName(m.folder || code);
  const abs = safeResolve("DOC", `${BASE}/${folder}`);
  if (!abs) throw new HoError("WRITE_DENIED", "Klasör yolu kök dışına çıkıyor");
  fs.mkdirSync(abs, { recursive: true });

  const added: string[] = [];
  const findings: { name: string; findings: string[] }[] = [];
  let total = 0;

  for (const f of arr) {
    const rawName = String((f as { name?: string })?.name ?? "");
    const data = String((f as { data?: string })?.data ?? "");
    if (!rawName || !data) continue;
    const size = b64Size(data);
    if (!size) continue;
    if (size > MAX_UPLOAD_FILE_BYTES) {
      throw new HoError("TOO_LARGE", `${asciiName(rawName)}: ${Math.round(size / 1048576)} MB > 20 MB sınırı — büyük dosyayı klasöre kopyala ve TARA`);
    }
    total += size;
    if (total > MAX_UPLOAD_TOTAL_BYTES) throw new HoError("TOO_LARGE", "Bırakma toplamı 80 MB sınırını aştı");

    let name = asciiName(rawName);
    // aynı isim varsa sonuna _2, _3 ekle (ezme yok)
    let target = path.join(abs, name);
    let n = 2;
    while (fs.existsSync(target)) {
      const ext = path.extname(name);
      const stem = name.slice(0, name.length - ext.length);
      name = `${stem}_${n}${ext}`;
      target = path.join(abs, name);
      n++;
      if (n > 50) throw new HoError("BAD_NAME", "Aynı isimde çok fazla dosya");
    }
    const buf = Buffer.from(data, "base64");
    fs.writeFileSync(target, buf);
    const rec: SourceFile = { name, rel: normRel(`${BASE}/${folder}/${name}`), size: buf.length, sha256: sha256(buf) };
    m.files.push(rec);
    added.push(name);
    await audit("OZKAN", "ORDER_SOURCE_FILE_ADDED", { order: code, folder, name, size: buf.length, sha256: rec.sha256 });

    if (TEXT_EXT.has(path.extname(name).toLowerCase()) && buf.length <= 200 * 1024) {
      const s = scanUntrusted(buf.toString("utf8"));
      if (s.suspicious) {
        findings.push({ name, findings: s.findings });
        await audit("SENTINEL", "SOURCE_SCAN_FLAGGED", { order: code, name, findings: s.findings });
      }
    }
  }
  if (!added.length) throw new HoError("BAD_UPLOAD", "Yüklenebilir dosya bulunamadı");
  await saveManifest(m);
  return { folder, added, flagged: findings.map((x) => `${x.name}: ${x.findings.join(", ")}`) };
}

/** Panel kartı için: manifest + canlı klasör listesi + klasör seçici. */
export function getOrderSources(codeRaw: string): {
  manifest: Manifest | null;
  folder: string;
  live: { name: string; size: number }[];
  folders: string[];
} {
  const code = checkCode(codeRaw);
  const m = readManifest(code);
  const folder = asciiName(m?.folder || code);
  const abs = safeResolve("DOC", `${BASE}/${folder}`);
  return { manifest: m, folder, live: abs ? listDir(abs) : [], folders: listFolders() };
}
