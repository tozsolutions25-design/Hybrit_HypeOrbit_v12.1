import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, deliverables, intakeRequests, tasks } from "@/db/schema";
import { ApiButton, ApiForm } from "@/components/client";
import { Empty, GenericChip, PageHeader, Panel, ago } from "@/components/ui";
import { ensureSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

const NEXT = ["INCELEMEDE", "TEKLIF", "ONAY_BEKLIYOR", "AKTIF", "TAMAMLANDI", "RED"];

export default async function CustomersPage() {
  await ensureSeed();
  const [cs, intake, dels] = await Promise.all([
    db.select().from(customers).orderBy(desc(customers.id)),
    db.select().from(intakeRequests).orderBy(desc(intakeRequests.id)),
    db.select({ d: deliverables, code: tasks.code }).from(deliverables).leftJoin(tasks, eq(tasks.id, deliverables.taskId)).orderBy(desc(deliverables.id)),
  ]);
  const name = (id: number | null) => cs.find((c) => c.id === id)?.name ?? "—";
  return (
    <>
      <PageHeader kicker="BIRIM-03 · Vault: 03_KUME_TICARET_PAZARLAMA_BUYUME" title="Müşteri ve gelen iş kayıtları">
        Gelen iş/talep, müşteri/hesap ve proje-teslim kanıtları. İlk dış müşteri iletişimi yalnızca A2 onayıyla yapılır; bu panel iletişim göndermez, yalnızca kayıt ve onay talebi tutar.
      </PageHeader>

      <Panel i={1} title="Gelen iş / talepler" kicker={`${intake.length} kayıt`}>
        {intake.length === 0 ? <Empty>Kayıt yok.</Empty> : (
          <div className="grid gap-3">
            {intake.map((r) => (
              <article key={r.id} className="rounded-2xl border border-[var(--line)] p-4">
                <div className="flex flex-wrap items-center gap-2"><span className="font-mono-ui text-[12px]">{r.code}</span><strong>{r.title}</strong><GenericChip v={r.state} /><span className="ml-auto text-[12px] text-[var(--faint)]">{name(r.customerId)} · {ago(r.createdAt)}</span></div>
                <p className="mt-1 text-[13px] text-[var(--muted)]">{r.brief}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{NEXT.filter((s) => s !== r.state).map((s) => (<ApiButton key={s} small url={`/v99/intake/requests/${r.code}/state`} body={{ state: s }} label={s.replaceAll("_", " ")} />))}</div>
              </article>
            ))}
          </div>
        )}
        <div className="mt-5 border-t border-[var(--line)] pt-4">
          <p className="kicker mb-2">Yeni gelen iş (BIRIM-03 / HERMES / OZKAN)</p>
          <ApiForm url="/v99/intake/requests" submit="Kaydet" fields={[{ name: "title", label: "Başlık", required: true }, { name: "customerName", label: "Müşteri adı" }, { name: "brief", label: "Brief", type: "textarea" }]} />
        </div>
      </Panel>

      <Panel i={2} className="mt-4" title="Müşteri / hesap kayıtları" kicker={`${cs.length} kayıt`}>
        {cs.length === 0 ? <Empty>Kayıt yok.</Empty> : (
          <div className="scroll-x"><table className="tbl"><thead><tr><th>Müşteri</th><th>Segment</th><th>Durum</th><th>Dış iletişim (A2)</th><th></th></tr></thead><tbody>
            {cs.map((c) => (<tr key={c.id}><td><strong>{c.name}</strong><div className="text-[12px] text-[var(--faint)]">{c.notes}</div></td><td>{c.segment || "—"}</td><td><GenericChip v={c.status} /></td><td><GenericChip v={c.externalContact} /></td><td>{c.externalContact === "YOK" && <ApiButton small url="/v99/customers/accounts" body={{ name: c.name, segment: c.segment, status: c.status, notes: c.notes, requestExternalContact: { summary: "İlk dış iletişim izni" } }} label="A2: ilk iletişim talebi" />}</td></tr>))}
          </tbody></table></div>
        )}
        <div className="mt-5 border-t border-[var(--line)] pt-4">
          <p className="kicker mb-2">Müşteri ekle / güncelle</p>
          <ApiForm url="/v99/customers/accounts" submit="Kaydet" fields={[{ name: "name", label: "Ad", required: true }, { name: "segment", label: "Segment" }, { name: "status", label: "Durum", type: "select", defaultValue: "ADAY", options: ["ADAY", "AKTIF", "TAMAMLANDI", "PASIF"].map((v) => ({ value: v })) }, { name: "notes", label: "Not" }]} />
        </div>
      </Panel>

      <Panel i={3} className="mt-4" title="Proje ve teslim kanıtları" kicker="HERMES + OZKAN + BIRIM-05 denetimi">
        {dels.length === 0 ? <Empty>Kanıt yok. Yalnızca HERMES PASS vermiş (Tamamlandı) görevler için kanıt işlenir.</Empty> : (
          <ul className="grid gap-2 text-[13.5px]">{dels.map(({ d, code }) => (<li key={d.id} className="rounded-xl border border-[var(--line)] p-3"><strong>{d.title}</strong> <span className="font-mono-ui text-[12px] text-[var(--faint)]">{code} · {d.recordedBy}</span><ul className="ml-4 list-disc text-[12.5px] text-[var(--muted)]">{d.evidence.map((e, i) => (<li key={i}>{e.kind}: {e.ref}</li>))}</ul></li>))}</ul>
        )}
        <div className="mt-5 border-t border-[var(--line)] pt-4">
          <p className="kicker mb-2">Teslim kanıtı kaydet</p>
          <ApiForm url="/v99/deliverables/evidence" submit="Kanıtı işle" fields={[{ name: "taskCode", label: "Görev kodu (TAMAMLANDI)", required: true, placeholder: "T-V99-0003" }, { name: "intakeCode", label: "Gelen iş kodu", placeholder: "GIS-0001" }, { name: "title", label: "Başlık", required: true, full: true }, { name: "kind", label: "Kanıt türü (dosya/link/hash)", required: true }, { name: "ref", label: "Kanıt referansı", required: true }]} />
          <p className="mt-2 text-[12px] text-[var(--faint)]">Birden fazla kanıt için API’de <code className="font-mono-ui">evidence: [{"{"}kind, ref{"}"}]</code> dizisi kullanılır.</p>
        </div>
      </Panel>
    </>
  );
}
