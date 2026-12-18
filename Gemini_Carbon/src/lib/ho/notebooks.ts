import fs from "fs";
import path from "path";
import { db } from "@/db";
import { hoApprovals } from "@/db/schema";
import { audit } from "./audit";
import { brokerWrite } from "./guard";
import { loadApproval, markApproval, requireOwner } from "./owner";
import { loadConfig, rootDir } from "./paths";
import { ingestUntrusted, scanUntrusted } from "./quarantine";
import { HoError, isoWeek, nowIso, sha256, slug } from "./util";

/* =========================================================================
   AGENT NOTEBOOKS (K1b/K3) — ajanlar gorev notlarini deftere yazar;
   hafta sonu toplantisi (HERMES CEO + B-06 on-elemesi) tek VAULT_BATCH
   karti olusturur; Vault'a son yazim (commit) yalnizca OZKAN onayiyla yapilir
   ve wipe (arsivleme) ancak commit + audit kaydindan SONRA calisir.
   Izolasyon: her defter {agent}/{week_id}.jsonl — wipe yalnizca o haftanin
   dosyalarini tasir; yeni haftanin notlari onceki haftanin isleminde
   ASLA etkilenmez.
   ========================================================================= */

type Unit = { id: string; name: string; vault_dir: string; note_file: string };
type MasterCfg = { units: Unit[] };

export type NotebookEntry = {
  ts: string;
  agent: string;
  kind: string; // GOREV | NOT | VAULT_ADAY | SKILL_ADAY
  unit?: string;
  title?: string;
  content: string;
  sha256: string;
};

type BatchItem = { i: number; agent: string; unit: string; kind: string; title: string; content: string; sha256: string };
type DroppedItem = { agent: string; reason: string; findings?: string[]; title?: string };
type BatchPayload = { week: string; items: BatchItem[]; dropped: DroppedItem[] };

const AGENT_RE = /^[A-Za-z0-9_-]{1,40}$/;
const WEEK_RE = /^\d{4}-W\d{2}$/;
const ENTRY_KINDS = new Set(["GOREV", "NOT", "VAULT_ADAY", "SKILL_ADAY"]);

function units(): Unit[] {
  return loadConfig<MasterCfg>("config_master.json").units;
}

function unitById(id: string): Unit | null {
  return units().find((u) => u.id === id) ?? null;
}

function activeRoot(): string {
  return path.join(rootDir("SYSTEM"), "notebooks");
}

function archiveRoot(): string {
  return path.join(rootDir("SYSTEM"), "notebooks", ".archived");
}

function validate(agent: string, week: string) {
  if (!AGENT_RE.test(agent)) throw new HoError("BAD_AGENT", `Gecersiz ajan kimligi: ${agent}`);
  if (!WEEK_RE.test(week)) throw new HoError("BAD_WEEK", `Gecersiz hafta (YYYY-Www): ${week}`);
}

function readJsonl(file: string): NotebookEntry[] {
  if (!fs.existsSync(file)) return [];
  const out: NotebookEntry[] = [];
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      out.push(JSON.parse(line) as NotebookEntry);
    } catch {
      /* bozuk satir yoksayilir */
    }
  }
  return out;
}

/** Ajan / worker defterine bir kayit ekler. Icerik karantina taramasindan gecer. */
export async function appendNotebook(args: {
  agent: string;
  week?: string;
  kind: string;
  unit?: string;
  title?: string;
  content: string;
}) {
  const week = args.week && WEEK_RE.test(args.week) ? args.week : isoWeek(new Date());
  validate(args.agent, week);
  const kind = ENTRY_KINDS.has(args.kind) ? args.kind : "NOT";
  const title = String(args.title ?? "").slice(0, 200);
  const content = String(args.content ?? "").slice(0, 8000);
  if (!content.trim()) throw new HoError("BAD_INPUT", "Defter icerigi bos olamaz");

  // Guvenlik: karantina taramasi (B-06 kurallari) — supheliyse dosyaya yazilmaz.
  const scan = scanUntrusted(`${title}\n${content}`);
  if (scan.suspicious) {
    const q = await ingestUntrusted({ source: `notebook:${args.agent}`, filename: `${title || "defter"}.txt`, content });
    return { blocked: true as const, quarantine: q };
  }

  const entry: NotebookEntry = {
    ts: nowIso(),
    agent: args.agent,
    kind,
    ...(args.unit ? { unit: args.unit } : {}),
    ...(title ? { title } : {}),
    content,
    sha256: sha256(content),
  };
  const rel = `notebooks/${args.agent}/${week}.jsonl`;
  const abs = path.join(activeRoot(), args.agent, `${week}.jsonl`);
  const prev = readJsonl(abs).map((e) => JSON.stringify(e));
  const next = [...prev, JSON.stringify(entry)].join("\n") + "\n";
  await brokerWrite({ root: "SYSTEM", rel, content: next, purpose: "notebook_append" });
  await audit(args.agent, "NOTEBOOK_APPENDED", { week, kind, sha256: entry.sha256 });
  return { blocked: false as const, entry };
}

/** Salt okunur defter durumu: haftalar (aktif + arsiv) ve istenen haftanin kayitlari. */
export function listNotebooks(week?: string) {
  const cur = week && WEEK_RE.test(week) ? week : isoWeek(new Date());
  type W = { week: string; archived: boolean; agents: string[]; count: number };
  const weeks = new Map<string, W>();
  const touch = (w: string, agent: string, archived: boolean) => {
    const key = `${w}|${archived ? "A" : "N"}`;
    if (!weeks.has(key)) weeks.set(key, { week: w, archived, agents: [], count: 0 });
    const rec = weeks.get(key)!;
    if (!rec.agents.includes(agent)) rec.agents.push(agent);
    rec.count++;
  };
  const scanDir = (base: string, archived: boolean, collectEntries: boolean, out: (NotebookEntry & { archived: boolean })[]) => {
    if (!fs.existsSync(base)) return;
    for (const agent of fs.readdirSync(base)) {
      const ad = path.join(base, agent);
      if (!fs.statSync(ad).isDirectory() || !AGENT_RE.test(agent)) continue;
      for (const f of fs.readdirSync(ad)) {
        const m = /^(\d{4}-W\d{2})\.jsonl$/.exec(f);
        if (!m) continue;
        touch(m[1], agent, archived);
        if (collectEntries && m[1] === cur) {
          for (const e of readJsonl(path.join(ad, f))) out.push({ ...e, archived });
        }
      }
    }
  };
  const entries: (NotebookEntry & { archived: boolean })[] = [];
  scanDir(activeRoot(), false, true, entries);
  scanDir(archiveRoot(), true, false, entries);
  const list = [...weeks.values()].sort((a, b) => (a.week === b.week ? Number(b.archived) - Number(a.archived) : b.week.localeCompare(a.week)));
  return { week: cur, weeks: list, entries };
}

/** Hafta sonu toplantisi: topla -> B-06 guvenlik + HERMES CEO on-elemesi -> TEK VAULT_BATCH karti. */
export async function weekendMeeting(week: string) {
  if (!WEEK_RE.test(week)) throw new HoError("BAD_WEEK", `Gecersiz hafta: ${week}`);

  // Idempotens: bu hafta icin kart zaten varsa yenisi olusturulmaz.
  const existing = await db.select().from(hoApprovals);
  const dup = existing.find((a) => a.kind === "VAULT_BATCH" && (a.payload as BatchPayload)?.week === week && (a.status === "PENDING" || a.status === "APPROVED"));
  if (dup) return { already: true as const, approvalId: dup.id, status: dup.status };

  // 1) Topla — yalnizca o haftanin AKTIF defterleri (arsivdeki haftalar dokunulmaz).
  const gather = listNotebooks(week);
  const active = gather.entries.filter((e) => !e.archived);
  if (!active.length) throw new HoError("NOT_FOUND", `${week} icin aktif defter kaydi yok`);

  const items: BatchItem[] = [];
  const dropped: DroppedItem[] = [];

  for (const e of active) {
    // 2a) B-06 on-elemesi: guvenlik / enjeksiyon / sema
    const scan = scanUntrusted(`${e.title ?? ""}\n${e.content}`);
    if (scan.suspicious) {
      await ingestUntrusted({ source: `notebook:${e.agent}`, filename: `${e.title || "defter"}.txt`, content: e.content });
      dropped.push({ agent: e.agent, reason: "B06_KARANTINA", findings: scan.findings, title: e.title });
      continue;
    }
    if (!ENTRY_KINDS.has(e.kind) || !e.content?.trim() || e.content.length < 10) {
      dropped.push({ agent: e.agent, reason: "SCHEMA_YADA_BOS", title: e.title });
      continue;
    }
    // 2b) HERMES CEO on-elemesi: deger/egitim — birime bağlanabilen, anlamli notlar
    const unit = e.unit && unitById(e.unit) ? e.unit : unitById(e.agent)?.id;
    if (!unit) {
      dropped.push({ agent: e.agent, reason: "BIRIM_YOK", title: e.title });
      continue;
    }
    items.push({
      i: items.length,
      agent: e.agent,
      unit,
      kind: e.kind,
      title: e.title || `${e.kind} ${e.ts.slice(0, 10)}`,
      content: e.content,
      sha256: e.sha256 || sha256(e.content),
    });
  }
  if (!items.length) throw new HoError("BAD_STATE", `On-elemeden gecen madde yok (dusen: ${dropped.length})`);

  // 3) Tek VAULT_BATCH karti (K1b): onay kuyrugunda TEK kart, icinden tekil madde cikarilabilir.
  const payload: BatchPayload = { week, items, dropped };
  const [ap] = await db
    .insert(hoApprovals)
    .values({ kind: "VAULT_BATCH", title: `[${week}] Defter Toplantisi — ${items.length} madde`, payload: payload as unknown as Record<string, unknown> })
    .returning();
  await audit("HERMES", "NOTEBOOK_MEETING", { week, approvalId: ap.id, items: items.length, dropped: dropped.length });
  return { already: false as const, approvalId: ap.id, items: items.length, dropped: dropped.length };
}

/**
 * VAULT_BATCH karari (yalnizca OZKAN).
 * APPROVE: karttaki (distilmemis) maddeler vault'a yazilir; dropItems ile
 * tekil maddeler cikarilabilir; SONRA yalnizca o haftanin defterleri arsivlenir (wipe).
 * REJECT: defterler SILENMEZ, oldugu gibi kalir.
 */
export async function decideNotebookBatch(approvalId: number, decision: string, actor: string, params?: { dropItems?: number[] }) {
  await requireOwner(actor, `notebook_batch:${decision}`, { approvalId });
  const ap = await loadApproval(approvalId);
  if (ap.kind !== "VAULT_BATCH") throw new HoError("BAD_KIND", "Bu karar yalnizca VAULT_BATCH kartlari icin");
  if (ap.status !== "PENDING") throw new HoError("BAD_STATE", `Onay zaten ${ap.status}`);
  const p = ap.payload as unknown as BatchPayload;

  if (decision !== "APPROVE") {
    await markApproval(ap.id, "REJECTED", decision === "REJECT" ? "REJECT" : decision, "OZKAN");
    await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, week: p.week, note: "defterler korundu (wipe yok)" });
    return { ok: true, written: [], wiped: [], rejected: true };
  }

  const drop = new Set(Array.isArray(params?.dropItems) ? params!.dropItems!.map(Number) : []);
  const kept = p.items.filter((it) => !drop.has(it.i));
  if (!kept.length) throw new HoError("BAD_STATE", "Tum maddeler cikarildi — toplu onay yerine RED kullanin");

  await markApproval(ap.id, "APPROVE" === decision ? "APPROVED" : "APPROVED", "APPROVE", "OZKAN");
  await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision: "APPROVE", week: p.week, items: kept.length, droppedByOwner: drop.size });

  // 4) Vault'a yazim (commit) — broker, onay kaydini zorunlu kilar.
  const written: { rel: string; sha256: string }[] = [];
  for (const it of kept) {
    const u = unitById(it.unit);
    if (!u) throw new HoError("BAD_UNIT", `Birim bulunamadi: ${it.unit}`);
    const rel = `01_VAULT/${u.vault_dir}/${p.week}_M${String(it.i).padStart(2, "0")}_${slug(it.title) || "defter_maddesi"}.md`;
    const bodySha = sha256(it.content);
    const content = `---\nkaynak: notebook_batch#${ap.id}\nhafta: ${p.week}\nbirim: ${it.unit}\najan: ${it.agent}\nonay_id: ${ap.id}\nonaylayan: OZKAN\nonay_zamani: ${nowIso()}\nicerik_sha256: ${bodySha}\n---\n# ${it.title}\n\n${it.content}\n`;
    const w = await brokerWrite({ root: "DOC", rel, content, approvalId: ap.id, purpose: "notebook_batch_commit" });
    written.push({ rel, sha256: w.sha256 });
  }
  await audit("BROKER", "NOTEBOOK_BATCH_COMMITTED", { week: p.week, approvalId, written, droppedCount: p.items.length - kept.length + drop.size });

  // 5) Wipe — YALNIZCA onaylanan bu haftanin defterleri arsivlenir (week_id izolasyonu).
  const wiped = await wipeWeek(p.week, ap.id);
  return { ok: true, written, wiped, rejected: false };
}

/** Belirli bir haftanin aktif defter dosyalarini .archived altina tasiyip siler. Yalnizca onayli hafta. */
async function wipeWeek(week: string, approvalId: number) {
  const aps = await db.select().from(hoApprovals);
  const ok = aps.some((a) => a.kind === "VAULT_BATCH" && a.status === "APPROVED" && a.decidedBy === "OZKAN" && (a.payload as BatchPayload)?.week === week);
  if (!ok) {
    await audit("BROKER", "NOTEBOOK_WIPE_REFUSED", { week, approvalId, reason: "ONAY_YOK" });
    throw new HoError("WRITE_DENIED", `${week} icin onayli VAULT_BATCH yok — wipe reddedildi`);
  }
  const base = activeRoot();
  if (!fs.existsSync(base)) return [];
  const wiped: string[] = [];
  for (const agent of fs.readdirSync(base)) {
    const f = path.join(base, agent, `${week}.jsonl`);
    if (!fs.existsSync(f)) continue;
    const content = fs.readFileSync(f, "utf8");
    await brokerWrite({ root: "SYSTEM", rel: `notebooks/.archived/${agent}/${week}.jsonl`, content, purpose: "notebook_archive" });
    fs.unlinkSync(f);
    wiped.push(`${agent}/${week}.jsonl`);
  }
  if (wiped.length) await audit("BROKER", "NOTEBOOK_WIPED", { week, approvalId, files: wiped, note: "yalnizca bu hafta; diger haftalar etkilenmedi" });
  return wiped;
}
