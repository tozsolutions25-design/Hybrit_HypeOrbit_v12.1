import fs from "fs";
import path from "path";
import { SETUP_DIR, loadConfig, loadTree, walk } from "./paths";
import { findSecrets } from "./secrets";

export type Finding = { id: string; severity: "INFO" | "UYARI" | "CANLI_ENGEL"; msg: string };

type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Dongu adimi 0.1: statik / mantiksal tutarlilik kontrolu. */
export function staticConsistency(): { pass: boolean; checks: { id: string; pass: boolean; msg: string }[]; findings: Finding[] } {
  const checks: { id: string; pass: boolean; msg: string }[] = [];
  const findings: Finding[] = [];
  const add = (id: string, pass: boolean, msg: string) => checks.push({ id, pass, msg });

  const names = ["config_master.json", "router_config.json", "mcp_registry.json", "registry_skills.json", "folder_tree.json"];
  const cfg: Record<string, J> = {};
  for (const n of names) {
    try {
      cfg[n] = loadConfig<J>(n);
      add(`JSON:${n}`, true, "gecerli JSON");
    } catch (e) {
      add(`JSON:${n}`, false, `parse hatasi: ${(e as Error).message}`);
    }
  }
  if (checks.some((c) => !c.pass)) return { pass: false, checks, findings };

  const master = cfg["config_master.json"];
  const router = cfg["router_config.json"];
  const mcp = cfg["mcp_registry.json"];
  const skills = cfg["registry_skills.json"];
  const tree = loadTree();

  const unitIds = (master.units as J[]).map((u) => u.id);
  add("UNITS", unitIds.length === 6 && new Set(unitIds).size === 6 && unitIds.every((id, i) => id === `BIRIM-0${i + 1}`), "6 benzersiz birim (BIRIM-01..06)");
  const dirSet = new Set(tree.dirs.DOC);
  add("UNIT_VAULT_DIRS", (master.units as J[]).every((u) => dirSet.has(`01_VAULT/${u.vault_dir}`)), "her birimin vault_dir klasoru agacta var");
  add("UNIT_NOTE_FILES", (master.units as J[]).every((u) => /^BIRIM-0\d_[A-Za-z0-9_]+\.md$/.test(u.note_file)), "not dosya adlari ASCII ve kalibi uygun");

  const allDirs = [...tree.dirs.SYSTEM, ...tree.dirs.DOC, ...tree.dirs.LOCAL];
  const zonesOk = Object.values(master.write_zones as Record<string, string[]>).flat().filter((z) => z !== "*").every((z) => allDirs.includes(z));
  add("WRITE_ZONES", zonesOk, "write_zones icindeki tum yollar klasor agacinda var");
  add("PROTECTED_ZONES", (master.protected_zones as string[]).every((z) => allDirs.includes(z)), "protected_zones klasor agacinda var");
  const hdWrite = (master.write_zones.HERMES_DESKTOP as string[]).every((z) => !(master.protected_zones as string[]).some((p) => z === p || z.startsWith(p + "/")));
  add("DESKTOP_NO_PROTECTED_WRITE", hdWrite, "HERMES_DESKTOP korunan bolgeye yazma yetkisi almiyor");
  add("ORCH_NO_OWNER_POWER", master.orchestrator.can_approve_for_owner === false, "HERMES OZKAN yerine onay veremez");

  const tiers = Object.keys(router.tiers);
  add("ROUTER_ROUTES", (router.routes as J[]).every((r) => tiers.includes(r.tier)), "tum rotalar tanimli katmanlara baglanir");
  add("ROUTER_FALLBACK", Object.entries(router.fallback as Record<string, string>).every(([k, v]) => tiers.includes(k) && (tiers.includes(v) || v === "QUEUE_WAIT")), "fallback zinciri tutarli");
  add("ROUTER_KEY_ENV_ONLY", router.tiers.fast_cloud.api_key_env === "NVIDIA_API_KEY" && (master.secrets.env_names as string[]).includes("NVIDIA_API_KEY"), "anahtar yalnizca ortam degiskeni adiyla referanslanir");

  add("MCP_SCOPES", (mcp.servers as J[]).every((s) => (s.scopes as string[]).every((z) => allDirs.includes(z))), "MCP kapsamlari klasor agacinda var");
  add("MCP_PENDING_APPROVAL", (mcp.servers as J[]).every((s) => String(s.status).includes("ONAY")), "hicbir MCP onaysiz CANLI isaretli degil");
  const mcpWriteBad = (mcp.servers as J[]).filter((s) => s.access === "write" && (s.scopes as string[]).some((z) => !["02_MAILBOX_IN", "03_OUTBOX_AJAN"].includes(z)));
  add("MCP_WRITE_SCOPE", mcpWriteBad.length === 0, "yazma yapan MCP yalnizca MAILBOX_IN/OUTBOX_AJAN");

  const skillFilesOk = (skills.skills as J[]).every((s) => fs.existsSync(path.join(SETUP_DIR, "skills", s.file)));
  add("SKILL_FILES", skillFilesOk, "registry_skills.json'daki tum skill dosyalari mevcut");

  const rootFiles = tree.files.SYSTEM.filter((f) => f.endsWith(".json"));
  add("TREE_JSON_SEED", rootFiles.every((f) => fs.existsSync(path.join(SETUP_DIR, "config", path.basename(f)))), "agactaki JSON dosyalarinin tohum kaynagi setup/config altinda var");

  const states: string[] = master.queue.job_states;
  add("STATE_MACHINE", ["QUEUED", "READY_TO_START", "RUNNING", "DONE", "FAILED", "CANCELLED"].every((s) => states.includes(s)), "kuyruk durum seti eksiksiz");
  add("MODES", master.queue.modes.includes(master.queue.default_mode), "varsayilan mod gecerli");
  add("DECISIONS", master.queue.promotion_decisions.length === 3 && master.friday_decisions.length === 5, "APPROVE_HIGHRES/REVISE_DRAFT/REJECT_CANCEL ve 5 Cuma karari tanimli");

  const nonAscii: string[] = [];
  for (const f of walk(path.join(SETUP_DIR, "config")).concat(walk(path.join(SETUP_DIR, "skills")))) {
    if (/[^\x00-\x7f]/.test(fs.readFileSync(f, "utf8"))) nonAscii.push(path.basename(f));
  }
  add("ASCII_ONLY", nonAscii.length === 0, nonAscii.length ? `ASCII disi karakter: ${nonAscii.join(", ")}` : "yapilandirma ve skill dosyalari ASCII");
  const leaks = walk(path.join(SETUP_DIR, "config")).filter((f) => findSecrets(fs.readFileSync(f, "utf8")).length > 0);
  add("NO_SECRETS_IN_CONFIG", leaks.length === 0, "yapilandirmada anahtar/sir degeri yok");

  // Canli kurulumu engelleyen eksik bilgiler (sanal teste engel degil)
  if (master.devices["TOZ-GAMER"].host === "EKSIK_BILGI") findings.push({ id: "F-01", severity: "CANLI_ENGEL", msg: "TOZ-GAMER sabit IP/hostname bildirilmedi" });
  if (master.devices["MONSTER"].host === "EKSIK_BILGI") findings.push({ id: "F-02", severity: "CANLI_ENGEL", msg: "MONSTER sabit IP/hostname bildirilmedi" });
  if (master.network.dashboard_port === null) findings.push({ id: "F-03", severity: "CANLI_ENGEL", msg: "Dashboard portu belirtilmedi (oneri: 8710, yalniz LAN)" });
  if (router.tiers.fast_cloud.model_id === null) findings.push({ id: "F-04", severity: "CANLI_ENGEL", msg: "Nemotron model kimligi belirtilmedi" });
  if (router.tiers.deep_cloud.provider === "EKSIK_BILGI") findings.push({ id: "F-05", severity: "CANLI_ENGEL", msg: "Derin muhakeme bulut saglayici/model belirtilmedi" });

  return { pass: checks.every((c) => c.pass), checks, findings };
}
