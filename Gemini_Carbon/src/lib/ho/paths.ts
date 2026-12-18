import fs from "fs";
import path from "path";

export type RootKey = "SYSTEM" | "DOC" | "LOCAL";

type Tree = {
  roots: Record<RootKey, { device: string; windows: string; sandbox: string }>;
  dirs: Record<RootKey, string[]>;
  files: Record<RootKey, string[]>;
};

const PROJECT = process.cwd();
export const SETUP_DIR = path.join(/*turbopackIgnore: true*/ PROJECT, "setup");
export const SANDBOX = process.env.HYPEORBIT_SANDBOX_ROOT || path.join(/*turbopackIgnore: true*/ PROJECT, "runtime_sandbox");
// V12.1 CANLI MOD: HYPEORBIT_LIVE_ROOTS=1 -> gercek C:\HYPEORBIT_System / D:\HYPEORBIT_Doc
// (GAMER'da E:\LOCAL) kpileri kullanilir. Sanal simulasyon ve "sifirla" bu modda
// bilincli olarak KAPALIDIR (resetSandbox/resetAll korumalari devrede).
export const LIVE_ROOTS = process.env.HYPEORBIT_LIVE_ROOTS === "1";

let treeCache: Tree | null = null;
export function loadTree(): Tree {
  if (!treeCache) {
    treeCache = JSON.parse(fs.readFileSync(path.join(SETUP_DIR, "config", "folder_tree.json"), "utf8")) as Tree;
  }
  return treeCache;
}

export function loadConfig<T = Record<string, unknown>>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(SETUP_DIR, "config", name), "utf8")) as T;
}

export function rootDir(root: RootKey): string {
  if (LIVE_ROOTS) return loadTree().roots[root].windows;
  return path.join(/*turbopackIgnore: true*/ SANDBOX, loadTree().roots[root].sandbox);
}

/** Traversal-safe absolute path resolution inside a root. Returns null if rel escapes the root. */
export function safeResolve(root: RootKey, rel: string): string | null {
  if (rel.includes("\0")) return null;
  const base = rootDir(root);
  const abs = path.resolve(base, rel.replace(/\\/g, "/"));
  if (abs !== base && !abs.startsWith(base + path.sep)) return null;
  return abs;
}

export function normRel(rel: string): string {
  return path.posix.normalize(rel.replace(/\\/g, "/")).replace(/^\/+/, "");
}

export function ensureTree(): { created: number } {
  const tree = loadTree();
  let created = 0;
  for (const r of Object.keys(tree.dirs) as RootKey[]) {
    const base = rootDir(r);
    // Surucu yoksa o koku atla (orn. MONSTER'da E:\LOCAL) -- hata vermez, yaratmaz.
    if (!fs.existsSync(path.parse(base).root)) continue;
    fs.mkdirSync(base, { recursive: true });
    for (const d of tree.dirs[r]) {
      const abs = path.join(base, d);
      if (!fs.existsSync(abs)) created++;
      fs.mkdirSync(abs, { recursive: true });
    }
  }
  // seed config files (deploy step) - system-level provisioning, not agent write
  for (const f of ["config_master.json"]) copySeed(`config/${f}`, `core/${f}`);
  copySeed("config/router_config.json", "models_router/router_config.json");
  copySeed("config/mcp_registry.json", "mcp/mcp_registry.json");
  copySeed("config/registry_skills.json", "skills_shared/registry_skills.json");
  for (const s of fs.readdirSync(path.join(SETUP_DIR, "skills", "core_skills"))) {
    copySeed(`skills/core_skills/${s}`, `skills_shared/core_skills/${s}`);
  }
  for (const f of tree.files.SYSTEM) {
    const abs = path.join(rootDir("SYSTEM"), f);
    if (!fs.existsSync(abs)) fs.writeFileSync(abs, "");
  }
  return { created };
}

function copySeed(fromRel: string, toRelSystem: string) {
  const to = path.join(rootDir("SYSTEM"), toRelSystem);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (fs.existsSync(to)) return; // provisioning never overwrites broker-approved content
  fs.copyFileSync(path.join(SETUP_DIR, fromRel), to);
}

export function resetSandbox() {
  if (LIVE_ROOTS) {
    throw new Error("CANLI MOD (HYPEORBIT_LIVE_ROOTS=1): simulasyon koku silinemez; sanal test icin bayragi kaldirin.");
  }
  fs.rmSync(SANDBOX, { recursive: true, force: true });
  ensureTree();
}

export function walk(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    let isDir = e.isDirectory();
    if (!isDir && e.isSymbolicLink()) {
      // Junction/symlink klasörleri dosya sanıp readFileSync -> EISDIR hatasini onler
      try {
        isDir = fs.statSync(p).isDirectory();
      } catch {
        continue; // kopuk baglanti: atla
      }
    }
    if (isDir) walk(p, out);
    else out.push(p);
  }
  return out;
}
