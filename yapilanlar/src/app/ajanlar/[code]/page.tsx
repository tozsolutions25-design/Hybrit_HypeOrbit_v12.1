import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notebooks, tasks } from "@/db/schema";
import { Empty, GenericChip, LifeChip, PageHeader, Panel, StatusChip } from "@/components/ui";
import { loadAgents } from "@/lib/queries";
import { UNIT_META, type UnitCode } from "@/lib/v99";

export const dynamic = "force-dynamic";

export default async function AgentDetail({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const load = (await loadAgents()).find((l) => l.agent.code === code);
  if (!load) notFound();
  const a = load.agent;
  const isUnit = a.kind === "UNIT";
  const [mine, nb] = await Promise.all([
    db.select().from(tasks).where(eq(tasks.unitCode, code)).orderBy(desc(tasks.updatedAt)).limit(12),
    isUnit ? db.select().from(notebooks).where(and(eq(notebooks.unitCode, code), eq(notebooks.archived, false))).limit(1) : Promise.resolve([]),
  ]);
  return (
    <>
      <PageHeader kicker={`${a.kind === "UNIT" ? "Uzman birim" : a.kind === "CEO" ? "CEO / tek orkestratör" : "Nihai insan otoritesi"} · ${a.authority}`} title={isUnit ? UNIT_META[code as UnitCode].name : a.name}>
        <span className="font-mono-ui">{a.code}</span>{a.cluster ? ` · ${a.cluster}` : ""}
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-4">
          <Panel title="Temel amaç" kicker="Görev kapsamı" i={1}>
            <p className="text-[14.5px]">{a.mission}</p>
            {isUnit && (
              <div className="mt-4 grid grid-cols-4 gap-3 text-center">
                {[["Aktif", load.running, "var(--info)"], ["Bekleyen", load.queued, "var(--muted)"], ["İnceleme", load.review, "var(--wait)"], ["Tamam", load.done, "var(--ok)"]].map(([k, n, c]) => (
                  <div key={k as string} className="rounded-xl border border-[var(--line)] p-3"><div className="font-display text-2xl font-bold" style={{ color: c as string }}>{n as number}</div><div className="kicker">{k as string}</div></div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Görevleri" kicker="Son 12" i={2}>
            {mine.length === 0 ? <Empty>Bu ajana atanmış görev yok.</Empty> : (
              <div className="scroll-x"><table className="tbl"><thead><tr><th>Görev</th><th>Durum</th><th>Teslim</th></tr></thead><tbody>
                {mine.map((t) => (<tr key={t.id}><td><Link href={`/gorevler/${t.code}`} className="hover:underline">{t.title}</Link><div className="font-mono-ui text-[11px] text-[var(--faint)]">{t.code}</div></td><td><LifeChip v={t.lifecycle} /></td><td><StatusChip v={t.status} /></td></tr>))}
              </tbody></table></div>
            )}
          </Panel>
        </div>

        <div className="grid content-start gap-4">
          <Panel title="Yasaklı görevler / sınırlar" kicker="Gorev disi alanlar" i={2}>
            <ul className="grid gap-2 text-[13.5px]">
              {a.forbidden.map((f) => (<li key={f} className="flex gap-2"><span className="text-[var(--err)]" aria-hidden>⊘</span>{f}</li>))}
            </ul>
          </Panel>
          <Panel title="Performans göstergeleri" kicker="Gerçek veriye dayanır" i={3}>
            <ul className="grid gap-1.5 text-[13.5px]">{a.kpis.map((k) => (<li key={k} className="flex gap-2"><span className="text-[var(--accent)]" aria-hidden>◆</span>{k}</li>))}</ul>
            <p className="mt-3 text-[12px] text-[var(--faint)]">Bu panelde sayısal KPI uydurulmaz; ölçüm kaynakları bağlandıkça doldurulur (TODO).</p>
          </Panel>
          <Panel title="Haftalık not defteri" kicker={isUnit ? a.notebook ?? "" : "Defter yok"} i={4}>
            {isUnit && nb[0] ? (
              <div className="flex items-center justify-between"><GenericChip v={nb[0].state} /><Link href="/defterler" className="btn btn-sm">Defteri aç</Link></div>
            ) : (
              <p className="text-[13.5px] text-[var(--muted)]">{a.code === "HERMES" ? "HERMES'in kendi defteri yoktur; 5 birim defterini okur, süzer ve Cuma gündemini sunar." : "Bu rolün defteri yoktur."}</p>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
