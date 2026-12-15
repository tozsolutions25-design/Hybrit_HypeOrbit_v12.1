import Link from "next/link";
import { Chip, PageHeader, Panel } from "@/components/ui";
import { loadAgents } from "@/lib/queries";
import { UNIT_META, type UnitCode } from "@/lib/v99";

export const dynamic = "force-dynamic";

const ST: Record<string, [string, string]> = {
  HALTED: ["DUR", "c-err"],
  BUSY: ["Çalışıyor", "c-info"],
  QUEUED: ["Kuyrukta", "c-wait"],
  IDLE: ["Boşta", "c-mute"],
  ONLINE: ["Aktif", "c-ok"],
};

export default async function AgentsPage() {
  const load = await loadAgents();
  return (
    <>
      <PageHeader kicker="Ajan ofisi" title="Ajanlar ve birimler">
        Tek CEO (HERMES), beş uzman birim ve insan otorite (OZKAN). OPENCODE bu listede yoktur: sistem dışı, yalnızca OZKAN çağırırsa ayrı görev olarak çalışır.
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {load.map((l, i) => {
          const a = l.agent;
          const [label, tone] = ST[l.state];
          return (
            <Link key={a.code} href={`/ajanlar/${a.code}`} className="panel rise block transition-transform hover:-translate-y-1" style={{ ["--i" as string]: i, ["--u" as string]: a.color }}>
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl font-display text-lg font-bold" style={{ background: `color-mix(in srgb, ${a.color} 18%, transparent)`, color: a.color, border: `1px solid ${a.color}` }}>
                  {a.kind === "UNIT" ? a.code.slice(-2) : a.code[0]}
                </span>
                <Chip tone={tone}>{label}</Chip>
              </div>
              <h2 className="font-display mt-3 text-[1.05rem] font-semibold leading-snug">{a.kind === "UNIT" ? UNIT_META[a.code as UnitCode].short : a.name}</h2>
              <p className="font-mono-ui text-[11.5px] text-[var(--faint)]">{a.code} · {a.authority}{a.kind === "UNIT" ? " · " + a.cluster : ""}</p>
              <p className="mt-2 line-clamp-3 text-[13px] text-[var(--muted)]">{a.mission}</p>
              {a.kind === "UNIT" && (
                <p className="font-mono-ui mt-3 flex gap-3 text-[12px]">
                  <span>{l.running} aktif</span><span>{l.queued} bekleyen</span><span>{l.review} inceleme</span><span style={{ color: "var(--ok)" }}>{l.done} ✓</span>{l.failed > 0 && <span style={{ color: "var(--err)" }}>{l.failed} ✕</span>}
                </p>
              )}
            </Link>
          );
        })}
      </div>
    </>
  );
}
