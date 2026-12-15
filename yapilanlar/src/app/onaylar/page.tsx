import Link from "next/link";
import { ApiButton, ApiForm } from "@/components/client";
import { Empty, GenericChip, PageHeader, Panel, ago } from "@/components/ui";
import { ensureSeed } from "@/lib/seed";
import { listApprovals } from "@/lib/services/tasks";
import { A2_CATEGORIES, fmtDate } from "@/lib/v99";

export const dynamic = "force-dynamic";

export default async function ApprovalsPage() {
  await ensureSeed();
  const rows = await listApprovals();
  const pending = rows.filter((r) => r.a.state === "BEKLIYOR");
  const decided = rows.filter((r) => r.a.state !== "BEKLIYOR");
  return (
    <>
      <PageHeader kicker="A2 · nihai insan onayı" title="Onay Merkezi">
        Dış yayın, ilk müşteri iletişimi, ödeme, veri silme, üretim deploy, yeni izin, güvenlik politikası ve hassas model değişikliği yalnızca OZKAN kararıyla ilerler. HERMES kendiliğinden onaylayamaz.
      </PageHeader>

      <Panel title={`${pending.length} karar bekliyor`} kicker="Kuyruk" i={1}>
        {pending.length === 0 ? <Empty>Bekleyen A2 talebi yok.</Empty> : (
          <ul className="grid gap-3">
            {pending.map(({ a, taskCode, taskTitle }) => (
              <li key={a.id} className="rounded-2xl border border-[var(--line-strong)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="chip c-wait">{A2_CATEGORIES[a.category as keyof typeof A2_CATEGORIES] ?? a.category}</span>
                  <span className="font-mono-ui text-[11.5px] text-[var(--faint)]">{a.code} · talep eden {a.requestedBy} · {ago(a.createdAt)}</span>
                </div>
                <p className="mt-2 font-medium">{a.summary}</p>
                {taskCode && <p className="mt-1 text-[12.5px] text-[var(--muted)]">Görev: <Link className="font-mono-ui hover:underline" href={`/gorevler/${taskCode}`}>{taskCode}</Link> {taskTitle}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <ApiButton url={`/v99/approvals/a2/${a.code}/decision`} body={{ decision: "ONAY", note: "OZKAN onayı" }} label="✓ Onayla" variant="ok" />
                  <ApiButton url={`/v99/approvals/a2/${a.code}/decision`} body={{ decision: "RED", note: "OZKAN reddi" }} label="✕ Reddet" variant="danger" confirmText="Talep reddedilsin mi?" />
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[12px] text-[var(--faint)]">Karar için aktif rol OZKAN olmalıdır; başka rolde sunucu 403 döner.</p>
      </Panel>

      <Panel title="Karar geçmişi" kicker="Denetlenebilir" i={2} className="mt-4">
        {decided.length === 0 ? <Empty>Henüz karar yok.</Empty> : (
          <div className="scroll-x"><table className="tbl"><thead><tr><th>Kod</th><th>Kategori</th><th>Özet</th><th>Karar</th><th>Tarih</th></tr></thead><tbody>
            {decided.map(({ a }) => (<tr key={a.id}><td className="font-mono-ui text-[12px]">{a.code}</td><td>{A2_CATEGORIES[a.category as keyof typeof A2_CATEGORIES] ?? a.category}</td><td>{a.summary}<div className="text-[12px] text-[var(--faint)]">{a.note}</div></td><td><GenericChip v={a.state} /></td><td className="text-[12.5px]">{fmtDate(a.decidedAt)}</td></tr>))}
          </tbody></table></div>
        )}
      </Panel>

      <Panel title="Manuel A2 talebi aç" kicker="HERMES / birimler" i={3} className="mt-4">
        <ApiForm
          url="/v99/approvals/a2/requests"
          submit="Talep oluştur"
          fields={[
            { name: "category", label: "Kategori", type: "select", required: true, options: Object.entries(A2_CATEGORIES).map(([value, label]) => ({ value, label })) },
            { name: "taskCode", label: "Görev kodu (opsiyonel)", placeholder: "T-V99-0001" },
            { name: "summary", label: "Özet", required: true, full: true },
          ]}
        />
      </Panel>
    </>
  );
}
