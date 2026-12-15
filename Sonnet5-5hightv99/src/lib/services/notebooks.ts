import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { notebooks, systemState, vaultCandidates, vaultItems } from "@/db/schema";
import { audit } from "@/lib/audit";
import { ApiError, fail, parse, requireRole } from "@/lib/api";
import {
  UNIT_CODES,
  UNIT_META,
  asciiName,
  containsContactInfo,
  containsSecret,
  isValidAsciiName,
  weekRangeLabel,
  type Actor,
  type UnitCode,
} from "@/lib/v99";
import type { Tx } from "@/lib/services/tasks";

const APPROVED = ["ONAY_VAULT", "ONAY_SKILL", "ONAY_ORTAK_VAULT"];

/* ----------------------------- sablonlar ----------------------------- */

export function renderNotebook(unit: UnitCode, week: number): string {
  const { monday, friday } = weekRangeLabel();
  const m = UNIT_META[unit];
  if (unit === "BIRIM-05") {
    return `# Birim 05 - Guvenlik / Teknik Operasyon / Sentinel - Haftalik Not - HypeOrbit_V99
Firma: TozEcoSolutions
Dijital marka: HypeOrbit_V99
Hazirlayan: Birim 05 Ajani
Birim: 05_Guvenlik_Teknik_Sentinel
Hafta: Hafta ${week} - Pazartesi ${monday} - Cuma ${friday}
Durum: ACIK

## Bu Hafta Ne Korudum / Ne Tamir Ettim?

## Durdurdugum Isler (Sentinel / Broker)

## Ariza Kontrol / Giderme

## Vault Adayi (Sadece duzen / guvenlik dersi olanlar)

## Cuma Icin HERMES'e Sorulacaklar
- [ ] OpenCode cagrilsin mi? - Sadece OZKAN karar verir
`;
  }
  return `# ${m.name} - Haftalik Not Defteri - HypeOrbit_V99
Firma: TozEcoSolutions
Dijital marka: HypeOrbit_V99
Hazirlayan: ${m.short} Ajani
Birim: ${m.cluster.replace("_KUME", "")}
Hafta: Hafta ${week} - Pazartesi ${monday} - Cuma ${friday}
Durum: ACIK

## Bu Hafta Ne Yaptim? (Kanitli)

## Onemli Saydigim Durumlar (Vault Adayi)

## Hata / Yanlis / Suphe

## Cuma Icin HERMES'e Sorulacaklar
`;
}

/* ------------------------------ yardimcilar ------------------------------ */

export function normalizeUnit(input: string): UnitCode {
  const m = input.match(/(\d{1,2})$/);
  const code = m ? `BIRIM-${m[1].padStart(2, "0")}` : input.toUpperCase();
  if (!(UNIT_CODES as readonly string[]).includes(code)) fail(404, "UNIT_NOT_FOUND", `Birim bulunamadı: ${input}`);
  return code as UnitCode;
}

export async function currentWeek(tx: Tx | typeof db = db): Promise<number> {
  const [s] = await tx.select().from(systemState).where(eq(systemState.key, "week"));
  return Number((s?.value as { current?: number } | undefined)?.current ?? 1);
}

export async function getWeekly(unitInput: string) {
  const unit = normalizeUnit(unitInput);
  const week = await currentWeek();
  const [nb] = await db
    .select()
    .from(notebooks)
    .where(and(eq(notebooks.unitCode, unit), eq(notebooks.archived, false)))
    .orderBy(desc(notebooks.id))
    .limit(1);
  if (!nb) fail(404, "NOTEBOOK_NOT_FOUND", "Açık defter yok (ilk kurulum/seed gerekli)");
  const candidates = await db.select().from(vaultCandidates).where(eq(vaultCandidates.notebookId, nb.id)).orderBy(asc(vaultCandidates.id));
  return { unit, week, notebook: nb, candidates };
}

const entrySchema = z.object({ text: z.string().min(3), evidence: z.string().min(3, "Kanıt (dosya/link/hash) zorunlu") });

export async function addEntry(actor: Actor, unitInput: string, body: unknown) {
  const unit = normalizeUnit(unitInput);
  requireRole(actor, [unit, "HERMES"], "Defter girdisi");
  const input = parse(entrySchema, body);
  return db.transaction(async (tx) => {
    const [nb] = await tx.select().from(notebooks).where(and(eq(notebooks.unitCode, unit), eq(notebooks.archived, false))).limit(1);
    if (!nb) fail(404, "NOTEBOOK_NOT_FOUND", "Açık defter yok");
    const lines = nb.content.split("\n");
    const idx = lines.findIndex((l) => l.startsWith("## Bu Hafta"));
    const line = `- ${new Date().toISOString().slice(0, 10)} ${input.text} - Kanit: ${input.evidence}`;
    lines.splice(idx + 1, 0, line);
    await tx.update(notebooks).set({ content: lines.join("\n") }).where(eq(notebooks.id, nb.id));
    await audit(tx, { actor, action: "NOTEBOOK_ENTRY_ADDED", entityType: "notebook", entityId: nb.id, detail: { unit } });
    return { notebookId: nb.id, line };
  });
}

const candidateSchema = z.object({
  title: z.string().min(3).max(120),
  summary: z.string().min(3),
  lesson: z.string().min(3),
  example: z.string().min(3),
  evidence: z.string().default(""),
  proposal: z.enum(["VAULT", "SKILL", "ORTAK", "KALMASIN"]).default("VAULT"),
  links: z.array(z.string()).default([]),
});

export async function addCandidate(actor: Actor, unitInput: string, body: unknown) {
  const unit = normalizeUnit(unitInput);
  requireRole(actor, [unit, "HERMES"], "Vault adayı ekleme");
  const input = parse(candidateSchema, body);
  return db.transaction(async (tx) => {
    const [nb] = await tx.select().from(notebooks).where(and(eq(notebooks.unitCode, unit), eq(notebooks.archived, false))).limit(1);
    if (!nb) fail(404, "NOTEBOOK_NOT_FOUND", "Açık defter yok");
    const [c] = await tx.insert(vaultCandidates).values({ ...input, notebookId: nb.id, unitCode: unit }).returning();
    await audit(tx, { actor, action: "VAULT_CANDIDATE_ADDED", entityType: "vault_candidate", entityId: c.id, detail: { unit, title: c.title } });
    return c;
  });
}

/* --------------------------- 1. KAPI - HERMES --------------------------- */

const preApproveSchema = z.object({
  approveIds: z.array(z.number().int()).default([]),
  rejectIds: z.array(z.number().int()).default([]),
});

export async function preApprove(actor: Actor, body: unknown) {
  requireRole(actor, ["HERMES"], "1. Kapı (HERMES ön onayı)");
  const input = parse(preApproveSchema, body);
  return db.transaction(async (tx) => {
    const all = [...input.approveIds, ...input.rejectIds];
    if (!all.length) fail(422, "EMPTY", "approveIds veya rejectIds gerekli");
    const rows = await tx.select().from(vaultCandidates).where(inArray(vaultCandidates.id, all));
    for (const id of input.approveIds) {
      const c = rows.find((r) => r.id === id);
      if (!c) fail(404, "CANDIDATE_NOT_FOUND", `Aday yok: ${id}`);
      if (c.state !== "ADAY") fail(409, "INVALID_STATE", `Aday ${id} işlenemez: ${c.state}`);
      if (!c.evidence.trim()) fail(422, "NO_EVIDENCE", `Aday ${id} kanıtsız; ön onay verilemez (1. Kapı süzmesi)`);
    }
    if (input.approveIds.length)
      await tx.update(vaultCandidates).set({ hermesPreApproved: true }).where(inArray(vaultCandidates.id, input.approveIds));
    if (input.rejectIds.length)
      await tx.update(vaultCandidates).set({ state: "ELENDI", decision: "RED" }).where(inArray(vaultCandidates.id, input.rejectIds));
    // defter durumlari
    const active = await tx.select().from(notebooks).where(eq(notebooks.archived, false));
    for (const nb of active) {
      if (nb.state === "VAULTA_ISLENDI") continue;
      const [{ n }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(vaultCandidates)
        .where(and(eq(vaultCandidates.notebookId, nb.id), eq(vaultCandidates.hermesPreApproved, true), eq(vaultCandidates.state, "ADAY"), eq(vaultCandidates.decision, "BEKLIYOR")));
      await tx.update(notebooks).set({ state: n > 0 ? "OZKAN_ONAYI_BEKLIYOR" : "CUMA_TOPLANTIYA_HAZIR" }).where(eq(notebooks.id, nb.id));
    }
    await audit(tx, { actor, action: "FRIDAY_PRE_APPROVE", entityType: "friday", entityId: "gate-1", detail: input });
    return { approved: input.approveIds, rejected: input.rejectIds };
  });
}

/* ---------------------------- 2. KAPI - OZKAN ---------------------------- */

const decisionSchema = z.object({
  candidateId: z.number().int(),
  decision: z.enum(["ONAY_VAULT", "ONAY_SKILL", "ONAY_ORTAK_VAULT", "RED", "OPENCODE_GEREKIYOR"]),
});

export async function fridayDecision(actor: Actor, body: unknown) {
  // "OPENCODE GEREKIYOR" ve tum nihai kararlar yalnizca OZKAN'dir.
  requireRole(actor, ["OZKAN"], "2. Kapı (OZKAN final onayı)");
  const input = parse(decisionSchema, body);
  return db.transaction(async (tx) => {
    const [c] = await tx.select().from(vaultCandidates).where(eq(vaultCandidates.id, input.candidateId));
    if (!c) fail(404, "CANDIDATE_NOT_FOUND", "Aday bulunamadı");
    if (c.state !== "ADAY") fail(409, "INVALID_STATE", `Aday ${c.state} durumunda`);
    if (!c.hermesPreApproved) fail(409, "GATE_1_MISSING", "HERMES ön onayı (1. Kapı) olmadan OZKAN kararı alınamaz");
    const terminal = input.decision === "RED" || input.decision === "OPENCODE_GEREKIYOR";
    const [u] = await tx
      .update(vaultCandidates)
      .set({ decision: input.decision, state: terminal ? "ELENDI" : "ADAY" })
      .where(eq(vaultCandidates.id, c.id))
      .returning();
    await audit(tx, {
      actor,
      action: input.decision === "OPENCODE_GEREKIYOR" ? "OPENCODE_REQUESTED_BY_OWNER" : "FRIDAY_OWNER_DECISION",
      entityType: "vault_candidate",
      entityId: c.id,
      detail: {
        decision: input.decision,
        note: input.decision === "OPENCODE_GEREKIYOR" ? "Ayrı teknik görev; sistem akışına/Graphify'a dahil değil" : undefined,
      },
    });
    return u;
  });
}

/* --------------------------- 3. KONTROL - BIRIM-05 --------------------------- */

function renderVault(c: typeof vaultCandidates.$inferSelect, kind: "VAULT" | "SKILL", stem: string, week: number, date: string) {
  const no = c.unitCode.slice(-2);
  const links = c.links.map((l) => `- [[${l.replace(/\.md$/, "")}]]`).join("\n");
  const front = kind === "SKILL" ? `name: ${stem}\n` : "";
  return `${front}# ${c.title}
Firma: TozEcoSolutions
Dijital marka: HypeOrbit_V99
Hazirlayan: Agent Luna
Birim: ${no}
Onay: HERMES On Onayi + OZKAN Final Onayi - ${date}
Kaynak Not: Haftalik Not Defteri - Hafta ${week} + Madde ${c.id}

## Konu / Amac / Hedef
${c.summary}

## Ozet
${c.summary}

## Ders
${c.lesson}

## Uygulama / Ornek
${c.example}

## Kontrol Listesi
- [ ] Konuyu kendi cumlenle anlatabiliyorum
- [ ] Ornek uygulamayi yaptim
- [ ] Vaultu tekrar kullanilabilir hale getirdim

## Kaynaklar
${links}
`;
}

async function runTechCheck(
  c: typeof vaultCandidates.$inferSelect,
  kind: "VAULT" | "SKILL",
  stem: string,
  content: string,
) {
  const known = new Set<string>(Object.values(UNIT_META).map((m) => m.notebook.replace(/\.md$/, "")));
  const items = await db.select({ s: vaultItems.fileStem }).from(vaultItems);
  items.forEach((i) => known.add(i.s));
  const links = c.links.map((l) => l.replace(/\.md$/, ""));
  const unresolved = links.filter((l) => !known.has(l));
  const suffixOk = kind === "SKILL" ? stem.endsWith("_SKILL") : !stem.endsWith("_SKILL");
  const checks = [
    { name: "ISIM_KURALI", ok: isValidAsciiName(stem) && suffixOk, detail: `${stem} (${stem.length}/80)${suffixOk ? "" : " - _SKILL kuralı ihlali"}` },
    { name: "KUME", ok: (UNIT_CODES as readonly string[]).includes(c.unitCode), detail: UNIT_META[c.unitCode as UnitCode]?.cluster ?? "geçersiz birim" },
    { name: "GIZLI_BILGI_YOK", ok: !containsSecret(content), detail: "taranan: .env/token/anahtar kalıpları" },
    { name: "ILETISIM_BILGISI_YOK", ok: !containsContactInfo(content), detail: "mail/telefon/web sitesi (GitHub hariç)" },
    { name: "LINKLER", ok: links.length > 0 && unresolved.length === 0, detail: links.length ? (unresolved.length ? `Çözülemeyen: ${unresolved.join(", ")}` : `${links.length} bağlantı çözüldü`) : "## Kaynaklar için en az 1 [[...]] gerekli" },
  ];
  return { ok: checks.every((x) => x.ok), checks };
}

async function writeToDisk(rel: string, content: string): Promise<string | null> {
  const root = process.env.HYPEORBIT_ROOT;
  if (!root) return null;
  try {
    const full = path.join(root, rel);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, content, "utf8");
    return full;
  } catch {
    return null;
  }
}

const ingestSchema = z.object({ candidateId: z.number().int(), fileName: z.string().optional() });
const skillSchema = z.object({ candidateId: z.number().int(), skillName: z.string().optional() });

async function processCandidate(actor: Actor, kind: "VAULT" | "SKILL", candidateId: number, fileName?: string) {
  requireRole(actor, ["BIRIM-05"], "3. Kontrol (BIRIM-05 teknik kontrol) ve Vault yazımı");
  const [c] = await db.select().from(vaultCandidates).where(eq(vaultCandidates.id, candidateId));
  if (!c) fail(404, "CANDIDATE_NOT_FOUND", "Aday bulunamadı");
  if (c.state === "VAULTA_ISLENDI") fail(409, "ALREADY_INGESTED", "Zaten Vault'a işlendi");
  if (c.state !== "ADAY") fail(409, "INVALID_STATE", `Aday ${c.state} durumunda`);
  if (!c.hermesPreApproved) fail(409, "GATE_1_MISSING", "HERMES ön onayı yok");
  const okDecisions = kind === "SKILL" ? ["ONAY_SKILL"] : ["ONAY_VAULT", "ONAY_ORTAK_VAULT"];
  if (!okDecisions.includes(c.decision)) fail(409, "GATE_2_MISSING", `OZKAN kararı ${okDecisions.join("/")} olmalı (mevcut: ${c.decision})`);
  if (c.haltFlag) fail(409, "SENTINEL_HALT", "BIRIM-05 tarafından durdurulmuş iş Vault'a işlenemez");

  const week = await currentWeek();
  const date = new Date().toISOString().slice(0, 10);
  const stem = fileName ?? (kind === "SKILL" ? asciiName(`${c.title.replace(/[_\s-]*SKILL$/i, "")}_SKILL`) : asciiName(c.title));
  const content = renderVault(c, kind, stem, week, date);
  const tech = await runTechCheck(c, kind, stem, content);
  if (!tech.ok) {
    await db.update(vaultCandidates).set({ techCheck: tech }).where(eq(vaultCandidates.id, c.id));
    await audit(db, { actor, action: "VAULT_TECH_CHECK_FAILED", entityType: "vault_candidate", entityId: c.id, level: "WARN", detail: tech });
    throw new ApiError(422, "TECH_CHECK_FAILED", "BIRIM-05 teknik kontrolü başarısız; Vault yazılmadı, önce düzeltilmeli", tech);
  }
  const rel = kind === "SKILL" ? `02_SKILL/${stem}/skill.md` : `01_Vault/${UNIT_META[c.unitCode as UnitCode].cluster}/${stem}.md`;
  const sourceNote = `Haftalik Not Defteri - Hafta ${week} + Madde ${c.id}`;
  const result = await db.transaction(async (tx) => {
    const [item] = await tx
      .insert(vaultItems)
      .values({ kind, title: c.title, fileStem: stem, unitCode: c.unitCode, path: rel, content, links: c.links, candidateId: c.id, sourceNote })
      .returning();
    await tx.update(vaultCandidates).set({ state: "VAULTA_ISLENDI", techCheck: tech }).where(eq(vaultCandidates.id, c.id));
    const [nb] = await tx.select().from(notebooks).where(eq(notebooks.id, c.notebookId));
    if (nb) {
      const mark = `\nVAULTA_ISLENDI: ${rel} - ${date}\n`;
      const [{ n }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(vaultCandidates)
        .where(and(eq(vaultCandidates.notebookId, nb.id), eq(vaultCandidates.state, "ADAY"), inArray(vaultCandidates.decision, APPROVED)));
      await tx.update(notebooks).set({ content: nb.content + mark, state: n === 0 ? "VAULTA_ISLENDI" : nb.state }).where(eq(notebooks.id, nb.id));
    }
    await audit(tx, { actor, action: kind === "SKILL" ? "SKILL_REGISTERED" : "VAULT_INGESTED", entityType: "vault_item", entityId: item.id, detail: { path: rel, candidateId: c.id } });
    return item;
  });
  const diskPath = await writeToDisk(rel, content);
  if (kind === "SKILL") {
    await writeToDisk(`02_SKILL/${stem}/README.md`, `# ${stem}\n\nKaynak: ${sourceNote}\n`);
  }
  return { item: result, techCheck: tech, diskPath };
}

export async function ingestVault(actor: Actor, body: unknown) {
  const i = parse(ingestSchema, body);
  return processCandidate(actor, "VAULT", i.candidateId, i.fileName);
}

export async function registerSkill(actor: Actor, body: unknown) {
  const i = parse(skillSchema, body);
  return processCandidate(actor, "SKILL", i.candidateId, i.skillName);
}

/* ------------------------- Cuma aksami arsiv + sifirlama ------------------------- */

export async function resetArchive(actor: Actor) {
  requireRole(actor, ["HERMES", "BIRIM-05"], "Cuma arşiv/sıfırlama (HERMES + BIRIM-05)");
  try {
    return await db.transaction(async (tx) => {
      const week = await currentWeek(tx);
      const active = await tx.select().from(notebooks).where(eq(notebooks.archived, false));
      if (active.length !== 5) fail(409, "NOTEBOOK_COUNT", `Aktif defter sayısı 5 olmalı (mevcut: ${active.length})`);

      const [{ n: approvedUnprocessed }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(vaultCandidates)
        .where(and(eq(vaultCandidates.state, "ADAY"), inArray(vaultCandidates.decision, APPROVED)));
      const [{ n: unapprovedInVault }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(vaultItems)
        .innerJoin(vaultCandidates, eq(vaultCandidates.id, vaultItems.candidateId))
        .where(sql`(${vaultCandidates.hermesPreApproved} = false or ${vaultCandidates.decision} not in ('ONAY_VAULT','ONAY_SKILL','ONAY_ORTAK_VAULT'))`);
      const [{ n: haltedInVault }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(vaultItems)
        .innerJoin(vaultCandidates, eq(vaultCandidates.id, vaultItems.candidateId))
        .where(eq(vaultCandidates.haltFlag, true));

      const early = approvedUnprocessed === 0 && unapprovedInVault === 0 && haltedInVault === 0;
      if (!early) {
        throw new ApiError(409, "RESET_VERIFICATION_FAILED", "Hafta kapanmadı: ön doğrulama başarısız", {
          checklist: [
            { item: "Onaylı - İşlenen = 0", ok: approvedUnprocessed === 0, detail: `${approvedUnprocessed} onaylı ama işlenmemiş aday` },
            { item: "Onaysızlar Vault'a gitmedi", ok: unapprovedInVault === 0, detail: `${unapprovedInVault}` },
            { item: "BIRIM-05'in durdurdukları Vault'a gitmedi", ok: haltedInVault === 0, detail: `${haltedInVault}` },
          ],
        });
      }
      // silme yok: arsivle
      await tx.update(notebooks).set({ archived: true, archivedAt: new Date(), state: "SIFIRLANDI" }).where(eq(notebooks.archived, false));
      await tx
        .update(vaultCandidates)
        .set({ state: "ELENDI" })
        .where(and(eq(vaultCandidates.state, "ADAY"), inArray(vaultCandidates.notebookId, active.map((a) => a.id))));
      const next = week + 1;
      for (const u of UNIT_CODES) await tx.insert(notebooks).values({ unitCode: u, week: next, state: "ACIK", content: renderNotebook(u, next) });
      await tx
        .insert(systemState)
        .values({ key: "week", value: { current: next } })
        .onConflictDoUpdate({ target: systemState.key, set: { value: { current: next }, updatedAt: new Date() } });

      const [{ n: archivedN }] = await tx.select({ n: sql<number>`count(*)::int` }).from(notebooks).where(and(eq(notebooks.week, week), eq(notebooks.archived, true)));
      const fresh = await tx.select().from(notebooks).where(and(eq(notebooks.week, next), eq(notebooks.archived, false)));
      const checklist = [
        { item: "5 defter arşivde mi?", ok: archivedN === 5, detail: `${archivedN}/5` },
        { item: "5 yeni boş defter açıldı mı?", ok: fresh.length === 5 && fresh.every((f) => f.state === "ACIK"), detail: `${fresh.length}/5` },
        { item: "Onaylı - İşlenen = 0 mı?", ok: true, detail: "0" },
        { item: "Onaysızlar Vault'a gitmedi mi?", ok: true, detail: "0 ihlal" },
        { item: "BIRIM-05'in durdurduğu işler Vault'a gitmedi mi?", ok: true, detail: "0 ihlal" },
      ];
      if (!checklist.every((c) => c.ok)) throw new ApiError(409, "RESET_VERIFICATION_FAILED", "Hafta kapanmadı", { checklist });
      await tx
        .insert(systemState)
        .values({ key: `closure_w${week}`, value: { closedBy: actor, checklist, at: new Date().toISOString() } })
        .onConflictDoNothing();
      await audit(tx, { actor, action: "WEEK_CLOSED", entityType: "week", entityId: week, detail: { checklist, nextWeek: next } });
      return { closedWeek: week, newWeek: next, checklist };
    });
  } catch (e) {
    if (e instanceof ApiError && e.code === "RESET_VERIFICATION_FAILED")
      await audit(db, { actor, action: "WEEK_CLOSE_REFUSED", entityType: "week", entityId: "-", level: "WARN", detail: { details: e.details } });
    throw e;
  }
}

/* ------------------------------ Graphify indeksi ------------------------------ */

export type GraphNode = { id: string; label: string; type: string; unit?: string; color: string };
export type GraphEdge = { source: string; target: string; type: "AUTHORITY" | "COORDINATION" | "GUARD" | "CLUSTER" | "LINK" };

export async function buildGraph() {
  const items = await db.select().from(vaultItems);
  const nodes: GraphNode[] = [
    { id: "OZKAN", label: "OZKAN", type: "HUMAN", color: "#ffffff" },
    { id: "HERMES", label: "HERMES", type: "CEO", color: "#ffd166" },
    ...UNIT_CODES.map((u) => ({ id: u, label: u, type: "UNIT", unit: u, color: UNIT_META[u].color })),
  ];
  const edges: GraphEdge[] = [{ source: "OZKAN", target: "HERMES", type: "AUTHORITY" }];
  for (const u of UNIT_CODES) edges.push({ source: "HERMES", target: u, type: "COORDINATION" });
  for (const u of UNIT_CODES.filter((x) => x !== "BIRIM-05")) edges.push({ source: "BIRIM-05", target: u, type: "GUARD" });
  const byStem = new Map(items.map((i) => [i.fileStem, i]));
  const linkedBy = new Map<string, Set<string>>();
  for (const i of items) {
    nodes.push({ id: `${i.kind.toLowerCase()}:${i.fileStem}`, label: i.title, type: i.kind, unit: i.unitCode, color: UNIT_META[i.unitCode as UnitCode].color });
    edges.push({ source: i.unitCode, target: `${i.kind.toLowerCase()}:${i.fileStem}`, type: "CLUSTER" });
    for (const raw of i.links) {
      const l = raw.replace(/\.md$/, "");
      const t = byStem.get(l);
      if (t) {
        edges.push({ source: `${i.kind.toLowerCase()}:${i.fileStem}`, target: `${t.kind.toLowerCase()}:${t.fileStem}`, type: "LINK" });
        const s = linkedBy.get(t.fileStem) ?? new Set<string>([t.unitCode]);
        s.add(i.unitCode);
        linkedBy.set(t.fileStem, s);
      }
    }
  }
  const shared = [...linkedBy.entries()].filter(([, s]) => s.size >= 2).map(([stem, s]) => ({ node: stem, units: [...s].sort() }));
  // Kural: OPENCODE dugumu asla olusmaz.
  const safeNodes = nodes.filter((n) => !/opencode/i.test(n.id + n.label));
  return { nodes: safeNodes, edges, sharedVaultCandidates: shared };
}

export async function rebuildIndex(actor: Actor) {
  requireRole(actor, ["HERMES", "BIRIM-05", "OZKAN"], "Graphify indeks yenileme");
  const g = await buildGraph();
  const snapshot = { builtAt: new Date().toISOString(), nodes: g.nodes.length, edges: g.edges.length, shared: g.sharedVaultCandidates.length };
  await db.transaction(async (tx) => {
    await tx.insert(systemState).values({ key: "graph", value: snapshot }).onConflictDoUpdate({ target: systemState.key, set: { value: snapshot, updatedAt: new Date() } });
    await audit(tx, { actor, action: "GRAPH_REBUILT", entityType: "graph", entityId: "index", detail: snapshot });
  });
  return { ...snapshot, sharedVaultCandidates: g.sharedVaultCandidates };
}

export async function graphLinks(nodeId: string) {
  const g = await buildGraph();
  const node = g.nodes.find((n) => n.id === nodeId);
  if (!node) fail(404, "NODE_NOT_FOUND", `Düğüm bulunamadı: ${nodeId}`);
  const edges = g.edges.filter((e) => e.source === nodeId || e.target === nodeId);
  const neighborIds = new Set(edges.map((e) => (e.source === nodeId ? e.target : e.source)));
  const stem = nodeId.split(":")[1];
  return {
    node,
    edges,
    neighbors: g.nodes.filter((n) => neighborIds.has(n.id)),
    sharedVaultCandidates: g.sharedVaultCandidates.filter((s) => s.node === stem || s.units.includes(nodeId)),
  };
}
