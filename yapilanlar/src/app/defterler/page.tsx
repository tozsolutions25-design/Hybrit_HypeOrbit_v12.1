import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notebooks, vaultCandidates } from "@/db/schema";
import { ApiButton, ApiForm } from "@/components/client";
import { Empty, GenericChip, PageHeader, Panel, UnitTag } from "@/components/ui";
import { ensureSeed } from "@/lib/seed";
import { currentWeek } from "@/lib/services/notebooks";
import { UNIT_CODES, UNIT_META, type UnitCode } from "@/lib/v99";

export const dynamic = "force-dynamic";

const DECISIONS: Array<[string, string, "ok" | "danger" | ""]> = [
  ["ONAY_VAULT", "Vault", "ok"],
  ["ONAY_SKILL", "Skill", "ok"],
  ["ONAY_ORTAK_VAULT", "Ortak", "ok"],
  ["RED", "Red", "danger"],
  ["OPENCODE_GEREKIYOR", "OpenCode gerekiyor", ""],
];

export default async function NotebooksPage() {
  await ensureSeed();
  const week = await currentWeek();
  const [nbs, cands, archived] = await Promise.all([
    db.select().from(notebooks).where(eq(notebooks.archived, false)).orderBy(asc(notebooks.unitCode)),
    db.select().from(vaultCandidates).orderBy(desc(vaultCandidates.id)),
    db.select().from(notebooks).where(eq(notebooks.archived, true)).orderBy(desc(notebooks.id)).limit(5),
  ]);
  const live = new Set(nbs.map((n) => n.id));
  const open = cands.filter((c) => live.has(c.notebookId));

  return (
    <>
      <PageHeader kicker={`Hafta ${week} · Pazartesi → Cuma`} title="Defterler ve Cuma çift kapı">
        Beş birim defteri vardır; HERMES'in defteri yoktur. Süzme zinciri: 1. Kapı HERMES ön onayı → 2. Kapı OZKAN final → 3. Kontrol BIRIM-05 → Vault. Hafta sonu silme yok, yalnızca arşiv.
      </PageHeader>

      <Panel i={1} className="mb-4" title="Cuma zinciri" kicker="Gate durumu">
        <ol className="grid gap-3 md:grid-cols-4">
          {[
            ["1. Kapı", "HERMES ön onayı", "Perşembe akşamı; kanıtsız aday elenir"],
            ["2. Kapı", "OZKAN final onayı", "Vault / Skill / Ortak / Red / OpenCode"],
            ["3. Kontrol", "BIRIM-05 teknik kontrol", "İsim, küme, gizli bilgi, link"],
            ["Sıfırlama", "HERMES + BIRIM-05", "Arşivle → 5 yeni defter → 5 maddelik doğrulama"],
          ].map(([a, b, c], i) => (
            <li key={a} className="rounded-xl border border-[var(--line)] p-3">
              <p className="kicker">{a}</p><p className="font-display font-semibold">{b}</p><p className="mt-1 text-[12.5px] text-[var(--muted)]">{c}</p>
              <span className="font-mono-ui mt-2 inline-block text-[11px] text-[var(--accent)]">0{i + 1}</span>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel i={2} title="Vault / Skill adayları" kicker={`${open.length} aday (bu hafta)`}>
        {open.length === 0 ? <Empty>Bu hafta aday yok.</Empty> : (
          <div className="grid gap-3">
            {open.map((c) => {
              const tc = c.techCheck as { ok?: boolean; checks?: Array<{ name: string; ok: boolean; detail: string }> } | null;
              return (
                <article key={c.id} className="rounded-2xl border border-[var(--line)] p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <UnitTag code={c.unitCode} />
                    <h3 className="font-display font-semibold">{c.title}</h3>
                    <GenericChip v={c.state} />
                    {c.hermesPreApproved && <span className="chip c-ok">1. Kapı ✓</span>}
                    {c.decision !== "BEKLIYOR" && <GenericChip v={c.decision} />}
                    <span className="font-mono-ui ml-auto text-[11px] text-[var(--faint)]">#{c.id} · öneri {c.proposal}</span>
                  </div>
                  <p className="mt-2 text-[13.5px] text-[var(--muted)]">{c.summary}</p>
                  <p className="mt-1 text-[12.5px]"><span className="text-[var(--faint)]">Kanıt:</span> {c.evidence || <em className="text-[var(--err)]">yok — 1. Kapı ön onay vermez</em>}</p>
                  {tc && !tc.ok && (
                    <ul className="mt-2 text-[12.5px]">
                      {tc.checks?.map((k) => (<li key={k.name} className={k.ok ? "text-[var(--ok)]" : "text-[var(--err)]"}>{k.ok ? "✓" : "✕"} {k.name} — {k.detail}</li>))}
                    </ul>
                  )}
                  {c.state === "ADAY" && (
                    <div className="mt-3 flex flex-wrap items-start gap-2">
                      {!c.hermesPreApproved && (<>
                        <ApiButton url="/v99/friday/pre-approve" body={{ approveIds: [c.id] }} label="1. Kapı: ön onay (HERMES)" small variant="primary" />
                        <ApiButton url="/v99/friday/pre-approve" body={{ rejectIds: [c.id] }} label="Ele" small variant="danger" />
                      </>)}
                      {c.hermesPreApproved && c.decision === "BEKLIYOR" && DECISIONS.map(([d, l, v]) => (
                        <ApiButton key={d} url="/v99/friday/decision" body={{ candidateId: c.id, decision: d }} label={`2. Kapı: ${l}`} small variant={v} />
                      ))}
                      {c.decision === "ONAY_SKILL" && <ApiButton url="/v99/skills/register" body={{ candidateId: c.id }} label="3. Kontrol + Skill kaydet (BIRIM-05)" small variant="primary" />}
                      {["ONAY_VAULT", "ONAY_ORTAK_VAULT"].includes(c.decision) && <ApiButton url="/v99/vault/ingest" body={{ candidateId: c.id }} label="3. Kontrol + Vault'a işle (BIRIM-05)" small variant="primary" />}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel i={3} className="mt-4" title="Haftalık not defterleri" kicker="5 defter · HERMES defteri yok">
        <div className="grid gap-3">
          {nbs.map((n) => (
            <details key={n.id} className="rounded-2xl border border-[var(--line)] p-4">
              <summary className="flex cursor-pointer flex-wrap items-center gap-3">
                <UnitTag code={n.unitCode} link={false} />
                <span className="font-mono-ui text-[12px] text-[var(--muted)]">{UNIT_META[n.unitCode as UnitCode].notebook}</span>
                <span className="ml-auto"><GenericChip v={n.state} /></span>
              </summary>
              <pre className="font-mono-ui mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-[var(--bg-2)] p-3 text-[12px]">{n.content}</pre>
              <div className="mt-4 grid gap-5 lg:grid-cols-2">
                <div>
                  <p className="kicker mb-2">Kanıtlı girdi ekle (birim/HERMES)</p>
                  <ApiForm url={`/v99/notebooks/weekly/${n.unitCode}/entries`} submit="Girdi ekle" columns={1} fields={[{ name: "text", label: "İş / durum", required: true }, { name: "evidence", label: "Kanıt (dosya / link / hash)", required: true }]} />
                </div>
                <div>
                  <p className="kicker mb-2">Vault adayı ekle</p>
                  <ApiForm url={`/v99/notebooks/weekly/${n.unitCode}/candidates`} submit="Aday ekle" fields={[
                    { name: "title", label: "Başlık", required: true },
                    { name: "proposal", label: "Öneri", type: "select", defaultValue: "VAULT", options: ["VAULT", "SKILL", "ORTAK", "KALMASIN"].map((v) => ({ value: v })) },
                    { name: "summary", label: "Özet", required: true, full: true },
                    { name: "lesson", label: "Ders", type: "textarea", required: true },
                    { name: "example", label: "Uygulama / örnek", type: "textarea", required: true },
                    { name: "evidence", label: "Kanıt" },
                    { name: "links", label: "[[bağlantılar]] (dosya adı)", type: "lines", placeholder: UNIT_META[n.unitCode as UnitCode].notebook.replace(".md", "") },
                  ]} />
                </div>
              </div>
            </details>
          ))}
        </div>
      </Panel>

      <Panel i={4} className="mt-4" title="Cuma akşamı: arşivle ve sıfırla" kicker="Silme yok">
        <p className="mb-3 text-[13.5px] text-[var(--muted)]">Aktif rol HERMES veya BIRIM-05. Onaylı ama işlenmemiş aday varsa hafta kapanmaz. 5 maddelik doğrulama tamamlanmazsa tüm işlem geri alınır.</p>
        <ApiButton url="/v99/friday/reset-archive" label="Haftayı kapat → ARSIV + 5 yeni defter" variant="primary" confirmText="Hafta arşivlenip yeni defterler açılsın mı?" />
        {archived.length > 0 && (
          <p className="mt-4 text-[12.5px] text-[var(--muted)]">Arşivde: {archived.map((a) => `Hafta ${a.week}/${a.unitCode.slice(-2)}`).join(" · ")}</p>
        )}
      </Panel>
      <p className="mt-3 text-[12px] text-[var(--faint)]">Birimler: {UNIT_CODES.join(", ")}.</p>
    </>
  );
}
