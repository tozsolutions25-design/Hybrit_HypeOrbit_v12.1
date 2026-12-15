import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiButton, ApiForm } from "@/components/client";
import { Empty, GenericChip, LifeChip, PageHeader, Panel, StatusChip, UnitTag, ago } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { ensureSeed } from "@/lib/seed";
import { gateStatus, getTaskDetail } from "@/lib/services/tasks";
import { A2_CATEGORIES, HANDOVER_FIELDS, PRIORITIES, TASK_STATUSES, UNIT_CODES, fmtDate } from "@/lib/v99";

export const dynamic = "force-dynamic";

const STEPS = ["ATANDI", "CALISIYOR", "INCELEMEDE", "TAMAMLANDI"];
const STEP_LABEL: Record<string, string> = { ATANDI: "Atandı", CALISIYOR: "Çalışıyor", INCELEMEDE: "İncelemede", TAMAMLANDI: "Tamamlandı" };

export default async function TaskDetail({ params }: { params: Promise<{ code: string }> }) {
  await ensureSeed();
  const { code } = await params;
  let d;
  try {
    d = await getTaskDetail(code);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  const t = d.task;
  const gate = await gateStatus(t.code);
  const url = `/v99/orchestrator/tasks/${t.code}/events`;
  const idx = STEPS.indexOf(t.lifecycle === "REVIZYON" ? "CALISIYOR" : t.lifecycle);
  const terminal = ["TAMAMLANDI", "IPTAL"].includes(t.lifecycle);

  return (
    <>
      <PageHeader kicker={`Görev · ${t.code}`} title={t.title}>
        <div className="flex flex-wrap items-center gap-2">
          <UnitTag code={t.unitCode} /> <LifeChip v={t.lifecycle} /> <StatusChip v={t.status} />
          {t.a2Category && <span className="chip c-wait">A2: {A2_CATEGORIES[t.a2Category as keyof typeof A2_CATEGORIES]}</span>}
        </div>
      </PageHeader>

      <Panel i={1} className="mb-4">
        <ol className="grid grid-cols-4 gap-2" aria-label="Yaşam döngüsü">
          {STEPS.map((s, i) => (
            <li key={s} className="text-center">
              <div className="h-1.5 rounded-full" style={{ background: i <= idx && !["HATA", "ENGELLENDI", "IPTAL"].includes(t.lifecycle) ? "var(--accent)" : "var(--line-strong)" }} />
              <p className={`mt-1.5 text-[12px] ${i === idx ? "font-bold" : "text-[var(--muted)]"}`}>{STEP_LABEL[s]}</p>
            </li>
          ))}
        </ol>
        {["HATA", "ENGELLENDI", "IPTAL", "REVIZYON"].includes(t.lifecycle) && (
          <p className="mt-2 text-[13px] text-[var(--warn)]">Durum: <LifeChip v={t.lifecycle} /> — deneme {t.attempts}/{t.maxAttempts}</p>
        )}
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-4">
          <Panel title="Kapsam" kicker="Açıklama · kabul kriterleri" i={2}>
            <p className="text-[14px] text-[var(--muted)]">{t.description || "Açıklama yok."}</p>
            <ul className="mt-3 grid gap-1.5 text-[13.5px]">
              {t.acceptance.map((a) => (<li key={a} className="flex gap-2"><span aria-hidden className="text-[var(--accent)]">◆</span>{a}</li>))}
            </ul>
            <dl className="font-mono-ui mt-4 grid grid-cols-2 gap-2 text-[12px] text-[var(--muted)]">
              <div>Oluşturan: {t.createdBy}</div><div>Öncelik: {t.priority}</div>
              <div>Oluşturma: {fmtDate(t.createdAt)}</div><div>Başlangıç: {fmtDate(t.startedAt)}</div>
            </dl>
            {d.dependencies.length > 0 && (
              <div className="mt-4"><p className="kicker mb-1">Bağımlılıklar</p>
                <ul className="grid gap-1 text-[13px]">{d.dependencies.map((x) => (<li key={x.code} className="flex items-center gap-2"><Link className="font-mono-ui hover:underline" href={`/gorevler/${x.code}`}>{x.code}</Link><LifeChip v={x.lifecycle} /></li>))}</ul></div>
            )}
          </Panel>

          <Panel title="12 maddelik teslim bilgisi" kicker="Kanıt" i={3}>
            {t.handover ? (
              <dl className="grid gap-2 text-[13px]">
                {HANDOVER_FIELDS.map((k) => {
                  const v = (t.handover as Record<string, unknown>)[k];
                  return (
                    <div key={k} className="grid grid-cols-[150px_1fr] gap-3 border-b border-[var(--line)] pb-2">
                      <dt className="font-mono-ui text-[11.5px] text-[var(--faint)]">{k}</dt>
                      <dd>{Array.isArray(v) ? (v.length ? v.join(", ") : "—") : String(v ?? "—")}</dd>
                    </div>
                  );
                })}
              </dl>
            ) : (
              <Empty>Henüz teslim yok. Birim çalışmayı bitirince 12 maddelik teslim göndermelidir.</Empty>
            )}
          </Panel>

          <Panel title="Görev geçmişi" kicker="Denetlenebilirlik" i={4}>
            {d.history.length === 0 ? <Empty>Kayıt yok.</Empty> : (
              <ol className="grid gap-2 text-[13px]">
                {d.history.map((h) => (
                  <li key={h.id} className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-mono-ui text-[12px]">{h.action}</span>
                    <span className="text-[var(--muted)]">{h.actor}</span>
                    <span className="text-[11.5px] text-[var(--faint)]">{fmtDate(h.createdAt)} · {ago(h.createdAt)}</span>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>

        <div className="grid content-start gap-4">
          <Panel title="Broker kapıları" kicker="Kural uygunluğu" i={2}>
            <ul className="grid gap-2 text-[13px]">
              {gate.gates.map((g) => (
                <li key={g.gate} className="flex items-start justify-between gap-3">
                  <span><span className="font-mono-ui text-[12px]">{g.gate}</span><br /><span className="text-[var(--muted)]">{g.detail}</span></span>
                  <span className={`chip ${g.ok ? "c-ok" : "c-err"}`}>{g.ok ? "GEÇTİ" : "ENGEL"}</span>
                </li>
              ))}
            </ul>
            {d.approvals.map((a) => (
              <p key={a.id} className="mt-3 text-[12.5px] text-[var(--muted)]">A2 talebi <span className="font-mono-ui">{a.code}</span> <GenericChip v={a.state} /></p>
            ))}
            {d.activeHalts.map((h) => (<p key={h.id} className="mt-2 text-[13px] text-[var(--err)]">⛨ DUR: {h.reason}</p>))}
          </Panel>

          {!terminal && (
            <Panel title="Aksiyonlar" kicker="Rol kuralları sunucuda zorlanır" i={3}>
              <p className="mb-3 text-[12.5px] text-[var(--muted)]">Üstteki “Aktif rol” menüsünden birim sahibi / HERMES / OZKAN rolünü seçerek akışı deneyin.</p>
              <div className="flex flex-wrap gap-2">
                {["ATANDI", "REVIZYON"].includes(t.lifecycle) && <ApiButton url={url} body={{ type: "START" }} label="▶ Başlat (birim/HERMES)" variant="primary" />}
                {t.lifecycle === "INCELEMEDE" && (<>
                  <ApiButton url={url} body={{ type: "REVIEW", verdict: "PASS" }} label="✓ PASS (HERMES)" variant="ok" />
                  <ApiButton url={url} body={{ type: "REVIEW", verdict: "REVISION_REQUIRED", note: "Düzeltme istendi" }} label="↺ Revizyon" />
                  <ApiButton url={url} body={{ type: "REVIEW", verdict: "FAIL", note: "İnceleme: başarısız" }} label="✕ FAIL" variant="danger" />
                </>)}
                {["CALISIYOR", "INCELEMEDE"].includes(t.lifecycle) && <ApiButton url={url} body={{ type: "FAIL", reason: "Birim hata bildirdi" }} label="Hata bildir" variant="danger" small />}
                <ApiButton url={url} body={{ type: "CANCEL", reason: "OZKAN kararı ile iptal" }} label="İptal (yalnız OZKAN)" variant="danger" small confirmText="Görev iptal edilsin mi?" />
              </div>
              <p className="mt-3 text-[12px] text-[var(--faint)]">Başarısızlıkta {t.maxAttempts} denemeye kadar otomatik yeniden atanır; sonra HATA + arıza kaydı açılır, HERMES birimi değiştirerek yeniden atayabilir (fallback).</p>
            </Panel>
          )}

          {t.lifecycle === "CALISIYOR" && (
            <Panel title="Teslim gönder" kicker="12 madde (taskId/unitId otomatik)" i={4}>
              <ApiForm
                url={url}
                extra={{ type: "HANDOVER" }}
                wrapKey="handover"
                submit="Teslim et"
                columns={1}
                fields={[
                  { name: "deliveryStatus", label: "Teslim durumu", type: "select", required: true, defaultValue: "PASS", options: TASK_STATUSES.map((s) => ({ value: s })) },
                  { name: "description", label: "Açıklama", required: true },
                  { name: "workDone", label: "Yapılan çalışma", type: "textarea", required: true },
                  { name: "filesProduced", label: "Üretilen dosyalar", type: "lines" },
                  { name: "sourcesUsed", label: "Kullanılan kaynaklar", type: "lines" },
                  { name: "testResults", label: "Test / kontrol sonuçları" },
                  { name: "acceptanceStatus", label: "Kabul kriteri durumu", required: true },
                  { name: "knownIssues", label: "Bilinen sorunlar" },
                  { name: "uncertainties", label: "Eksik / belirsiz konular" },
                  { name: "requiredApprovals", label: "Gerekli onaylar", type: "lines" },
                  { name: "nextStep", label: "Önerilen sonraki adım", required: true },
                ]}
              />
            </Panel>
          )}

          {!terminal && (
            <Panel title="Yeniden ata / öncelik" kicker="HERMES · fallback" i={5}>
              <ApiForm
                url={`/v99/orchestrator/tasks/${t.code}/reassign`}
                submit="Güncelle"
                fields={[
                  { name: "unitCode", label: "Birim", type: "select", options: UNIT_CODES.map((c) => ({ value: c })) },
                  { name: "priority", label: "Öncelik", type: "select", options: PRIORITIES.map((p) => ({ value: p })) },
                  { name: "note", label: "Gerekçe", required: true, full: true },
                ]}
              />
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
