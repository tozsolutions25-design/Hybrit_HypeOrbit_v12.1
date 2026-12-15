import { getActivity } from "@/lib/store";
import { PageHead, Panel, PanelHead } from "@/components/ui";
import { Reveal } from "@/components/reveal";

export const dynamic = "force-dynamic";

const KINDS = ["GOREV", "ONAY", "VAULT", "SENTINEL", "SISTEM", "HAFTALIK"];

const LEVEL_COLOR: Record<string, string> = {
  INFO: "#2DD4BF",
  WARN: "#F2A93B",
  CRITICAL: "#F0794A",
};

function stamp(ts: Date) {
  const d = new Date(ts);
  return d.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const all = await getActivity(200);
  const rows = kind ? all.filter((r) => r.kind === kind) : all;

  return (
    <div>
      <PageHead
        channel="KANAL 04 · DENETİM"
        title="Olay ve denetim kaydı"
        description="Görev, onay, Vault, Sentinel ve sistem olayları değiştirilemez kayıt mantığıyla tutulur. A2 kararları, durdurmalar ve hafta kapanışları bu akışta görünür."
        right={
          <div className="flex flex-wrap gap-2">
            <a
              href="/denetim"
              className={`rounded-sm border px-3 py-1.5 font-mono text-[10.5px] tracking-wider uppercase ${!kind ? "border-teal/60 bg-teal/10 text-teal" : "border-line text-muted hover:text-text"}`}
            >
              TÜMÜ
            </a>
            {KINDS.map((k) => (
              <a
                key={k}
                href={`/denetim?kind=${k}`}
                className={`rounded-sm border px-3 py-1.5 font-mono text-[10.5px] tracking-wider uppercase ${kind === k ? "border-teal/60 bg-teal/10 text-teal" : "border-line text-muted hover:text-text"}`}
              >
                {k}
              </a>
            ))}
          </div>
        }
      />

      <Reveal>
        <Panel>
          <PanelHead
            channel="GET /v99/audit/events"
            title={`${rows.length} kayıt${kind ? ` · ${kind}` : ""}`}
            right={<span className="label hidden sm:inline">TS · AKTÖR · SEVİYE</span>}
          />
          <div className="hidden grid-cols-[112px_130px_96px_1fr_110px] gap-3 px-4 py-2 md:grid">
            <span className="label">Zaman</span>
            <span className="label">Aktör</span>
            <span className="label">Tür</span>
            <span className="label">Mesaj</span>
            <span className="label">Kayıt</span>
          </div>
          <ul className="divide-y divide-line">
            {rows.map((e) => (
              <li
                key={e.id}
                className="grid grid-cols-1 gap-1 px-4 py-3 md:grid-cols-[112px_130px_96px_1fr_110px] md:items-baseline md:gap-3"
              >
                <span className="tnum font-mono text-[11px] text-muted">
                  {stamp(e.ts)}
                </span>
                <span className="flex items-center gap-2 font-mono text-[11px] text-text/90">
                  <i
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: LEVEL_COLOR[e.level] ?? "#8A96A6",
                      boxShadow: `0 0 6px ${LEVEL_COLOR[e.level] ?? "#8A96A6"}66`,
                    }}
                  />
                  {e.actor}
                </span>
                <span className="font-mono text-[10.5px] tracking-wider text-muted uppercase">
                  {e.kind}
                </span>
                <span className="text-[13px] leading-snug text-text/90">
                  {e.message}
                </span>
                <span className="font-mono text-[10.5px] text-muted">
                  {e.ref ?? "—"}
                </span>
              </li>
            ))}
            {rows.length === 0 && (
              <li className="px-4 py-14 text-center text-[13px] text-muted">
                Bu filtrede kayıt yok.
              </li>
            )}
          </ul>
        </Panel>
      </Reveal>
    </div>
  );
}
