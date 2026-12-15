import { desc } from "drizzle-orm";
import { db } from "@/db";
import { gpuJobs, mediaBriefs, releases } from "@/db/schema";
import { ApiButton, ApiForm } from "@/components/client";
import { Empty, GenericChip, PageHeader, Panel, ago } from "@/components/ui";
import { ensureSeed } from "@/lib/seed";
import { telemetry } from "@/lib/services/ops";

export const dynamic = "force-dynamic";

function Meter({ label, pct, sub }: { label: string; pct: number | null; sub: string }) {
  const p = pct ?? 0;
  const c = p > 85 ? "var(--err)" : p > 65 ? "var(--warn)" : "var(--ok)";
  return (
    <div>
      <div className="flex items-baseline justify-between"><span className="kicker">{label}</span><span className="font-mono-ui text-[12px]">{pct === null ? "—" : `${p}%`}</span></div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--line)]" role="meter" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full transition-all" style={{ width: `${p}%`, background: c }} />
      </div>
      <p className="mt-1 text-[11.5px] text-[var(--faint)]">{sub}</p>
    </div>
  );
}

export default async function GpuPage() {
  await ensureSeed();
  const [t, jobs, briefs, rels] = await Promise.all([
    telemetry(),
    db.select().from(gpuJobs).orderBy(desc(gpuJobs.id)).limit(20),
    db.select().from(mediaBriefs).orderBy(desc(mediaBriefs.id)).limit(10),
    db.select().from(releases).orderBy(desc(releases.id)).limit(10),
  ]);
  const ram = t.ram;
  const ramPct = Math.round((1 - ram.freeGiB / ram.totalGiB) * 100);
  const disk = t.disk as { available: boolean; totalGiB?: number; freeGiB?: number };
  const diskPct = disk.available && disk.totalGiB ? Math.round((1 - disk.freeGiB! / disk.totalGiB) * 100) : null;
  const gpu = t.gpu as { available: boolean; reason?: string; gpus?: Array<{ name: string; utilPct: number; memUsedMiB: number; memTotalMiB: number; tempC: number }> };
  return (
    <>
      <PageHeader kicker="BIRIM-04 · TOZ-GAMER · LAN" title="GPU üssü ve üretim kuyrukları">
        Metrikler bu uygulamanın çalıştığı makineden okunur; uydurma değer gösterilmez. GPU yoksa “kullanılamıyor” yazar. TOZ-GAMER uzak ajanı henüz bağlı değil (TODO).
      </PageHeader>

      <Panel i={1} title="Kaynak telemetrisi" kicker={t.platform} action={<span className="chip c-ok">canlı örnek</span>}>
        <div className="grid gap-5 md:grid-cols-4">
          <Meter label="CPU" pct={t.cpu.usagePct} sub={`${t.cpu.cores} çekirdek`} />
          <Meter label="RAM" pct={ramPct} sub={`${(ram.totalGiB - ram.freeGiB).toFixed(1)} / ${ram.totalGiB} GiB`} />
          <Meter label="Disk" pct={diskPct} sub={disk.available ? `${disk.freeGiB} GiB boş / ${disk.totalGiB} GiB` : "okunamadı"} />
          {gpu.available && gpu.gpus ? (
            gpu.gpus.map((g) => <Meter key={g.name} label={`GPU ${g.name}`} pct={g.utilPct} sub={`VRAM ${g.memUsedMiB}/${g.memTotalMiB} MiB · ${g.tempC}°C`} />)
          ) : (
            <div><span className="kicker">GPU</span><p className="mt-2 text-[13px] text-[var(--muted)]">Kullanılamıyor — {gpu.reason}</p></div>
          )}
        </div>
        <p className="mt-4 text-[11.5px] text-[var(--faint)]">{t.source}</p>
      </Panel>

      <Panel i={2} className="mt-4" title="GPU iş kuyruğu" kicker={`${jobs.length} iş`}>
        {jobs.length === 0 ? <Empty>Kuyruk boş.</Empty> : (
          <div className="scroll-x"><table className="tbl"><thead><tr><th>#</th><th>Tür</th><th>İş</th><th>Durum</th><th>Talep</th><th>Worker bildirimi</th></tr></thead><tbody>
            {jobs.map((j) => (<tr key={j.id}><td className="font-mono-ui">{j.id}</td><td>{j.kind}</td><td>{j.title}</td><td><GenericChip v={j.status} /></td><td className="text-[12.5px] text-[var(--muted)]">{j.requestedBy} · {ago(j.createdAt)}</td><td>{["KUYRUKTA", "CALISIYOR"].includes(j.status) && (<span className="flex gap-1">{["CALISIYOR", "TAMAM", "HATA"].map((s) => (<ApiButton key={s} small url={`/v99/gpu/jobs/${j.id}/status`} body={{ status: s }} label={s} />))}</span>)}</td></tr>))}
          </tbody></table></div>
        )}
        <div className="mt-5 border-t border-[var(--line)] pt-4"><p className="kicker mb-2">İşi kuyruğa al (BIRIM-04 / HERMES)</p>
          <ApiForm url="/v99/gpu/jobs/queue" submit="Kuyruğa al" fields={[{ name: "kind", label: "Tür", type: "select", required: true, options: ["LLM", "GORSEL", "SES", "RENDER", "MONTAJ"].map((v) => ({ value: v })) }, { name: "title", label: "Başlık", required: true }, { name: "briefRef", label: "Brief referansı" }, { name: "modelProviderChange", label: "Hassas model/sağlayıcı değişikliği içeriyor (A2)", type: "checkbox" }]} /></div>
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel i={3} title="Medya briefleri" kicker="BIRIM-01 / BIRIM-04">
          {briefs.length === 0 ? <Empty>Brief yok.</Empty> : <ul className="mb-4 grid gap-1.5 text-[13.5px]">{briefs.map((b) => (<li key={b.id} className="flex items-center gap-2"><GenericChip v={b.kind} /> {b.title} <span className="ml-auto text-[11.5px] text-[var(--faint)]">{b.unitCode}</span></li>))}</ul>}
          <ApiForm url="/v99/media/briefs" submit="Brief kaydet" fields={[{ name: "unitCode", label: "Birim", type: "select", required: true, defaultValue: "BIRIM-01", options: [{ value: "BIRIM-01" }, { value: "BIRIM-04" }] }, { name: "kind", label: "Tür", type: "select", required: true, options: ["ICERIK", "MARKA", "KAMPANYA", "RENDER"].map((v) => ({ value: v })) }, { name: "title", label: "Başlık", required: true, full: true }, { name: "body", label: "İçerik", type: "textarea" }]} />
        </Panel>
        <Panel i={4} title="Web/SaaS sürüm paketleri" kicker="BIRIM-02 · üretim → A2">
          {rels.length === 0 ? <Empty>Sürüm paketi yok.</Empty> : <ul className="mb-4 grid gap-1.5 text-[13.5px]">{rels.map((r) => (<li key={r.id} className="flex items-center gap-2"><strong>{r.project}</strong> {r.version} <GenericChip v={r.targetEnv} /><GenericChip v={r.status} />{r.approvalCode && <span className="font-mono-ui text-[11px] text-[var(--faint)]">{r.approvalCode}</span>}</li>))}</ul>}
          <ApiForm url="/v99/web-saas/releases/prepare" submit="Paket hazırla" fields={[{ name: "project", label: "Proje", required: true }, { name: "version", label: "Sürüm", required: true, placeholder: "0.1.0" }, { name: "targetEnv", label: "Hedef", type: "select", defaultValue: "TEST", required: true, options: [{ value: "TEST" }, { value: "URETIM" }] }]} />
        </Panel>
      </div>
    </>
  );
}
