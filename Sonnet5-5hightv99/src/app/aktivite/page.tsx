import Link from "next/link";
import { Empty, PageHeader, Panel, ago } from "@/components/ui";
import { ensureSeed } from "@/lib/seed";
import { queryAudit } from "@/lib/services/ops";
import { ACTORS, fmtDate } from "@/lib/v99";

export const dynamic = "force-dynamic";

const LEVELS = ["", "INFO", "WARN", "ERROR", "SECURITY"];
const TONE: Record<string, string> = { INFO: "c-ok", WARN: "c-warn", ERROR: "c-err", SECURITY: "c-err" };

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ level?: string; actor?: string }> }) {
  await ensureSeed();
  const { level = "", actor = "" } = await searchParams;
  const q = new URLSearchParams({ limit: "150" });
  if (level) q.set("level", level);
  if (actor) q.set("actor", actor);
  const rows = await queryAudit(q);
  const href = (l: string, a: string) => `/aktivite?${new URLSearchParams({ ...(l ? { level: l } : {}), ...(a ? { actor: a } : {}) })}`;
  return (
    <>
      <PageHeader kicker="05_AUDIT · değiştirilemez akış" title="Aktivite ve denetim">
        Her durum değişikliği, onay ve DUR kararı kaydedilir. Kayıtlar yazılmadan önce maskelenir; anahtar, token ve .env değerleri hiçbir kayıtta görünmez.
      </PageHeader>
      <Panel i={1} className="mb-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtreler">
          {LEVELS.map((l) => (<Link key={l} href={href(l, actor)} className={`btn btn-sm ${level === l ? "btn-primary" : ""}`}>{l || "Tüm seviyeler"}</Link>))}
          <span className="mx-1 w-px bg-[var(--line-strong)]" aria-hidden />
          <Link href={href(level, "")} className={`btn btn-sm ${!actor ? "btn-primary" : ""}`}>Tüm roller</Link>
          {ACTORS.map((a) => (<Link key={a} href={href(level, a)} className={`btn btn-sm ${actor === a ? "btn-primary" : ""}`}>{a}</Link>))}
        </div>
      </Panel>
      <Panel i={2} title={`${rows.length} olay`} kicker="Son kayıtlar">
        {rows.length === 0 ? <Empty>Kayıt yok.</Empty> : (
          <div className="scroll-x"><table className="tbl"><thead><tr><th>Zaman</th><th>Seviye</th><th>Aktör</th><th>Olay</th><th>Varlık</th><th>Detay</th></tr></thead><tbody>
            {rows.map((e) => (<tr key={e.id}><td className="whitespace-nowrap text-[12px]">{fmtDate(e.createdAt)}<div className="text-[var(--faint)]">{ago(e.createdAt)}</div></td><td><span className={`chip ${TONE[e.level] ?? "c-mute"}`}>{e.level}</span></td><td className="font-mono-ui text-[12px]">{e.actor}</td><td className="font-mono-ui text-[12px]">{e.action}</td><td className="font-mono-ui text-[12px]">{e.entityType}:{e.entityId}</td><td className="font-mono-ui max-w-[360px] truncate text-[11.5px] text-[var(--muted)]" title={JSON.stringify(e.detail)}>{JSON.stringify(e.detail)}</td></tr>))}
          </tbody></table></div>
        )}
      </Panel>
    </>
  );
}
