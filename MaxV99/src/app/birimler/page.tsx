import { getTasks, getUnits } from "@/lib/store";
import { LED, PageHead, Panel, PanelHead, StatusPill } from "@/components/ui";
import { Reveal } from "@/components/reveal";

export const dynamic = "force-dynamic";

export default async function UnitsPage() {
  const [units, tasks] = await Promise.all([getUnits(), getTasks()]);

  return (
    <div>
      <PageHead
        channel="KANAL 03 · AJAN OFİSİ"
        title="5 uzman birim"
        description="Tüm birimler tek yönetim merkezine (HERMES) bağlıdır; birbirine doğrudan emir veremez. OPENCODE haritada düğüm değildir, yalnızca OZKAN çağırır."
        right={
          <div className="panel px-4 py-3">
            <div className="label">Organizasyon</div>
            <div className="mt-1 font-mono text-[11.5px] tracking-wide text-text">
              OZKAN (A2) → HERMES (A1) → BIRIM-01..05
            </div>
          </div>
        }
      />

      <div className="flex flex-col gap-5">
        {units.map((u, i) => {
          const own = tasks.filter((t) => t.unitId === u.id);
          const running = own.filter((t) => t.stage === "URETIM").length;
          return (
            <Reveal key={u.id} delay={i * 0.05}>
              <Panel>
                <div
                  className="absolute top-0 left-0 h-[2px] w-full"
                  style={{ background: u.color }}
                  aria-hidden="true"
                />
                <div className="grid gap-0 lg:grid-cols-[300px_1fr]">
                  {/* Kimlik */}
                  <div className="border-b border-line p-4 lg:border-r lg:border-b-0">
                    <div className="flex items-center gap-2">
                      <LED color={u.color} pulse={running > 0} />
                      <span
                        className="font-mono text-[12px] tracking-wider"
                        style={{ color: u.color }}
                      >
                        {u.id}
                      </span>
                      <span className="label ml-auto">{u.authority}</span>
                    </div>
                    <h2 className="mt-2 font-display text-[17px] leading-tight tracking-tight text-text">
                      {u.name}
                    </h2>
                    <dl className="mt-3 space-y-1.5 font-mono text-[10.5px] tracking-wide">
                      <div className="flex gap-2">
                        <dt className="text-muted">KÜME</dt>
                        <dd className="text-text/85">{u.cluster}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-muted">DEFTER</dt>
                        <dd className="break-all text-text/85">{u.notebook}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-muted">İSTASYON</dt>
                        <dd className="text-text/85">{u.station}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-muted">DURUM</dt>
                        <dd
                          style={{
                            color:
                              u.status === "ONLINE"
                                ? "#34D399"
                                : u.status === "DEGRADED"
                                  ? "#F2A93B"
                                  : "#F0794A",
                          }}
                        >
                          {u.status}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-3 border-t border-line pt-3 text-[12.5px] leading-relaxed text-muted">
                      {u.purpose}
                    </p>
                    <div className="mt-3 flex gap-4">
                      <span className="label">
                        GÖREV {own.length}
                      </span>
                      <span className="label text-teal">ÜRETİMDE {running}</span>
                    </div>
                  </div>

                  {/* Kapsam / çıktı / kabul */}
                  <div className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-3">
                    <ListBlock title="Görev kapsamı" items={u.scope} color={u.color} />
                    <ListBlock
                      title="Görev dışı (yasak)"
                      items={u.outOfScope}
                      color="#F0794A"
                      muted
                    />
                    <ListBlock title="Çıktılar" items={u.outputs} color="#8A96A6" />
                    <ListBlock title="Kabul kriterleri" items={u.acceptance} color="#2DD4BF" />
                    <ListBlock title="Performans göstergeleri" items={u.metrics} color="#9B87F5" />

                    <div>
                      <div className="label mb-2">Birimler arası ilişkiler</div>
                      <ul className="space-y-1.5">
                        {u.relations.map((r) => (
                          <li
                            key={r.unit}
                            className="border-l border-line pl-2 text-[12px] leading-snug"
                          >
                            <span className="font-mono text-[10.5px] text-teal">
                              {r.unit}
                            </span>
                            <span className="block text-muted">{r.note}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Görevler şeridi */}
                <div className="border-t border-line px-4 py-3">
                  <div className="label mb-2">Bu birime bağlı görevler</div>
                  <div className="flex flex-wrap gap-2">
                    {own.map((t) => (
                      <span
                        key={t.code}
                        className="flex items-center gap-2 rounded-sm border border-line px-2 py-1"
                      >
                        <span className="font-mono text-[10.5px] text-muted">
                          {t.code}
                        </span>
                        <span className="max-w-[240px] truncate text-[12px] text-text/90">
                          {t.title}
                        </span>
                        <StatusPill status={t.status} />
                      </span>
                    ))}
                    {own.length === 0 && (
                      <span className="text-[12.5px] text-muted">
                        Bu birime atanmış görev yok.
                      </span>
                    )}
                  </div>
                </div>
              </Panel>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}

function ListBlock({
  title,
  items,
  color,
  muted = false,
}: {
  title: string;
  items: readonly string[];
  color: string;
  muted?: boolean;
}) {
  return (
    <div>
      <div className="label mb-2 flex items-center gap-1.5">
        <i className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
        {title}
      </div>
      <ul className="space-y-1.5">
        {items.map((it) => (
          <li
            key={it}
            className={`border-l pl-2 text-[12.5px] leading-snug ${muted ? "text-muted" : "text-text/85"}`}
            style={{ borderColor: `${color}66` }}
          >
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}
