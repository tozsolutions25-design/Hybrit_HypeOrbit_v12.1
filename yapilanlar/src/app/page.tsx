import Link from "next/link";
import { Orbit } from "@/components/orbit";
import { Empty, GenericChip, LifeChip, Panel, StatusChip, UnitTag, ago } from "@/components/ui";
import { loadOverview } from "@/lib/queries";
import { A2_CATEGORIES } from "@/lib/v99";

export const dynamic = "force-dynamic";

export default async function Home() {
  const o = await loadOverview();
  const kpis = [
    { k: "Devam eden", n: o.counts.running, c: "var(--info)", href: "/gorevler?f=CALISIYOR" },
    { k: "Bekleyen", n: o.counts.waiting, c: "var(--muted)", href: "/gorevler?f=ATANDI" },
    { k: "İncelemede", n: o.counts.review, c: "var(--wait)", href: "/gorevler?f=INCELEMEDE" },
    { k: "Onay bekleyen", n: o.counts.a2, c: "var(--accent)", href: "/onaylar" },
    { k: "Tamamlanan", n: o.counts.done, c: "var(--ok)", href: "/gorevler?f=TAMAMLANDI" },
    { k: "Hata / engelli", n: o.counts.failed, c: "var(--err)", href: "/gorevler?f=HATA" },
  ];
  const active = o.all.filter((t) => !["TAMAMLANDI", "IPTAL"].includes(t.lifecycle)).slice(0, 7);
  return (
    <>
      <header className="rise mb-7">
        <p className="kicker">TozEcoSolutions · HypeOrbit_V99</p>
        <h1 className="h-title font-display mt-1 max-w-3xl">
          OZKAN onaylar, <span style={{ color: "var(--accent)" }}>HERMES yönetir</span>, beş birim üretir ve korur.
        </h1>
      </header>

      {o.halts.length > 0 && (
        <Link href="/sentinel" className="rise mb-5 flex items-center gap-3 rounded-2xl border border-[var(--err)] bg-[color-mix(in_srgb,var(--err)_12%,transparent)] px-4 py-3 text-[14px]">
          <span aria-hidden>⛨</span>
          <strong className="text-[var(--err)]">{o.halts.length} aktif DUR sinyali</strong>
          <span className="text-[var(--muted)]">— BIRIM-05 durdurdu; HERMES onayı olmadan iş devam edemez.</span>
        </Link>
      )}

      <section className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6" aria-label="Görev özeti">
        {kpis.map((k, i) => (
          <Link key={k.k} href={k.href} className="panel kpi rise" style={{ ["--i" as string]: i }}>
            <span className="kicker">{k.k}</span>
            <span className="kpi-n font-display" style={{ color: k.c }}>{k.n}</span>
          </Link>
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel title="Organizasyon Haritası" kicker="Canlı orkestrasyon" i={2} action={<span className="chip c-ok">OPENCODE: sistem dışı</span>}>
          <Orbit load={o.load} />
        </Panel>

        <div className="grid content-start gap-4">
          <Panel title="OZKAN kararı bekleyenler" kicker="A2 kuyruğu" i={3} action={<Link href="/onaylar" className="btn btn-sm">Onay merkezi</Link>}>
            {o.pending.length === 0 ? (
              <Empty>Bekleyen A2 talebi yok.</Empty>
            ) : (
              <ul className="grid gap-2">
                {o.pending.slice(0, 4).map(({ a, taskCode }) => (
                  <li key={a.id} className="rounded-xl border border-[var(--line)] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="chip c-wait">{A2_CATEGORIES[a.category as keyof typeof A2_CATEGORIES] ?? a.category}</span>
                      <span className="font-mono-ui text-[11px] text-[var(--faint)]">{a.code} · {ago(a.createdAt)}</span>
                    </div>
                    <p className="mt-2 text-[13.5px]">{a.summary}</p>
                    {taskCode && <p className="font-mono-ui mt-1 text-[11px] text-[var(--muted)]">{taskCode}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Hafta durumu" kicker="Defter · Cuma çift kapı" i={4} action={<Link href="/defterler" className="btn btn-sm">Aç</Link>}>
            <ul className="grid gap-1.5 text-[13px]">
              {o.notebooks.sort((a, b) => a.unitCode.localeCompare(b.unitCode)).map((n) => (
                <li key={n.id} className="flex items-center justify-between gap-2">
                  <UnitTag code={n.unitCode} />
                  <GenericChip v={n.state} />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[12.5px] text-[var(--muted)]">{o.candidateCount} Vault/Skill adayı karar bekliyor.</p>
          </Panel>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel title="Açık işler" kicker="Son hareketler" i={5} action={<Link href="/gorevler" className="btn btn-sm">Tüm görevler</Link>}>
          {active.length === 0 ? (
            <Empty>Açık görev yok.</Empty>
          ) : (
            <div className="scroll-x">
              <table className="tbl">
                <thead><tr><th>Görev</th><th>Birim</th><th>Durum</th><th>Teslim</th></tr></thead>
                <tbody>
                  {active.map((t) => (
                    <tr key={t.id}>
                      <td><Link href={`/gorevler/${t.code}`} className="font-medium hover:underline">{t.title}</Link><div className="font-mono-ui text-[11px] text-[var(--faint)]">{t.code}</div></td>
                      <td><UnitTag code={t.unitCode} /></td>
                      <td><LifeChip v={t.lifecycle} /></td>
                      <td><StatusChip v={t.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Canlı aktivite" kicker="Denetim akışı" i={6} action={<Link href="/aktivite" className="btn btn-sm">Tümü</Link>}>
          <ol className="grid gap-2.5">
            {o.events.map((e) => (
              <li key={e.id} className="flex gap-3 text-[13px]">
                <span className="mt-1.5 h-2 w-2 flex-none rounded-full" style={{ background: e.level === "SECURITY" ? "var(--err)" : e.level === "ERROR" ? "var(--err)" : e.level === "WARN" ? "var(--warn)" : "var(--ok)" }} aria-hidden />
                <div className="min-w-0">
                  <p className="truncate"><span className="font-mono-ui text-[12px]">{e.action}</span> <span className="text-[var(--muted)]">· {e.entityId}</span></p>
                  <p className="text-[11.5px] text-[var(--faint)]">{e.actor} · {ago(e.createdAt)}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  );
}
