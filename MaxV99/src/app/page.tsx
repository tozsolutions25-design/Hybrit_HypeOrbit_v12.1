import Link from "next/link";
import { getActivity, getApprovals, getTasks, getUnits, summarize } from "@/lib/store";
import { LED, Metric, Panel, PanelHead, PageHead, StatusPill, StageTag } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { NewTaskForm } from "@/components/new-task";

export const dynamic = "force-dynamic";

const UNIT_COLOR: Record<string, string> = {
  "BIRIM-01": "#E879A8",
  "BIRIM-02": "#5B9CF8",
  "BIRIM-03": "#9B87F5",
  "BIRIM-04": "#34D399",
  "BIRIM-05": "#F0794A",
};

const LEVEL_COLOR: Record<string, string> = {
  INFO: "#2DD4BF",
  WARN: "#F2A93B",
  CRITICAL: "#F0794A",
};

function ago(ts: Date) {
  const mins = Math.max(1, Math.round((Date.now() - new Date(ts).getTime()) / 60000));
  if (mins < 60) return `${mins} dk`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} sa`;
  return `${Math.round(h / 24)} g`;
}

export default async function DashboardPage() {
  const [units, tasks, approvals, activity] = await Promise.all([
    getUnits(),
    getTasks(),
    getApprovals(),
    getActivity(14),
  ]);
  const s = summarize(tasks, approvals);
  const openApprovals = approvals.filter((a) => a.state === "BEKLIYOR" || a.state === "DURDURULDU");
  const recent = tasks.slice(0, 6);

  return (
    <div>
      {/* --- Hero band: gece uçuş kontrol odası --- */}
      <Reveal>
        <div className="relative mb-6 overflow-hidden border border-line">
          <img
            src="images/console.jpg"
            alt="Gece vardiyasında uçuş kontrol konsolu"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
          <div className="relative px-5 py-8 md:px-8 md:py-11">
            <div className="label mb-3">
              TOZECO SOLUTIONS · HYPEORBIT_V99 · SİSTEM SÜRÜMÜ V99
            </div>
            <h1 className="max-w-2xl font-display text-[30px] leading-[1.05] font-semibold tracking-tight md:text-[46px]">
              OZKAN onaylar,{" "}
              <span className="text-teal">HERMES yönetir</span>, 5 birim üretir
              ve korur.
            </h1>
            <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-muted">
              Görev atama, A2 onay kapıları, haftalık defter akışı ve denetim
              kaydı tek konsolda. OPENCODE sistem dışındadır — yalnızca OZKAN
              çağırır.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <NewTaskForm units={units} />
              <Link
                href="/onaylar"
                className="inline-flex items-center gap-2 rounded-sm border border-amber/50 bg-amber/10 px-4 py-2.5 font-mono text-[11px] tracking-wider text-amber uppercase transition-colors hover:bg-amber/20"
              >
                A2 KAPISI · {s.a2Open} BEKLİYOR
              </Link>
              <Link
                href="/dokumantasyon"
                className="font-mono text-[11px] tracking-wider text-muted uppercase underline decoration-line2 underline-offset-4 hover:text-text"
              >
                Teknik mimari dokümanı
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      {/* --- KPI kanalları --- */}
      <Reveal delay={0.05}>
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-6">
          <Metric label="Toplam görev" value={s.total} foot="V99 KUYRUK" />
          <Metric label="Devam eden" value={s.running} accent="#2DD4BF" foot="SAHNE: ÜRETİM" />
          <Metric label="Tamamlanan" value={s.done} accent="#34D399" foot="TESLİM: PASS" />
          <Metric label="Bekleyen" value={s.queued} accent="#9B87F5" foot="KUYRUK + PLANLAMA" />
          <Metric label="Hata / blok" value={s.failed} accent="#F0794A" foot="FAIL + BLOCKED" />
          <Metric label="Onay bekleyen" value={s.awaiting} accent="#5B9CF8" foot="PENDING_APPROVAL" />
        </div>
      </Reveal>

      {/* --- Asimetrik konsol: 8/4 --- */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <Reveal delay={0.1}>
            <Panel>
              <PanelHead
                channel="KANAL 01 · GÖREV AKIŞI"
                title="Son görev hareketleri"
                right={
                  <Link
                    href="/gorevler"
                    className="font-mono text-[10px] tracking-wider text-teal uppercase hover:underline"
                  >
                    Tümü →
                  </Link>
                }
              />
              <div className="divide-y divide-line">
                {recent.map((t) => (
                  <div
                    key={t.code}
                    className="grid grid-cols-1 gap-1.5 px-4 py-3 sm:grid-cols-[88px_1fr_150px_112px] sm:items-center sm:gap-3"
                  >
                    <span className="font-mono text-[11px] text-muted">{t.code}</span>
                    <span className="truncate text-[13.5px] text-text">{t.title}</span>
                    <span className="flex items-center gap-1.5">
                      <LED color={UNIT_COLOR[t.unitId] ?? "#8A96A6"} />
                      <span
                        className="font-mono text-[11px]"
                        style={{ color: UNIT_COLOR[t.unitId] ?? "#8A96A6" }}
                      >
                        {t.unitId}
                      </span>
                      <StageTag stage={t.stage} />
                    </span>
                    <StatusPill status={t.status} />
                  </div>
                ))}
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.15}>
            <Panel>
              <PanelHead
                channel="KANAL 02 · DENETİM AKIŞI"
                title="Canlı olay kaydı"
                right={
                  <Link
                    href="/denetim"
                    className="font-mono text-[10px] tracking-wider text-teal uppercase hover:underline"
                  >
                    Denetim →
                  </Link>
                }
              />
              <ul className="divide-y divide-line">
                {activity.map((e) => (
                  <li key={e.id} className="flex gap-3 px-4 py-2.5">
                    <span className="tnum w-12 shrink-0 pt-0.5 font-mono text-[10px] text-muted">
                      {ago(e.ts)}
                    </span>
                    <i
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: LEVEL_COLOR[e.level] ?? "#8A96A6",
                        boxShadow: `0 0 6px ${LEVEL_COLOR[e.level] ?? "#8A96A6"}66`,
                      }}
                    />
                    <span className="min-w-0">
                      <span className="font-mono text-[10px] tracking-wider text-muted uppercase">
                        {e.actor} · {e.kind}
                      </span>
                      <span className="block text-[13px] leading-snug text-text/90">
                        {e.message}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </Reveal>
        </div>

        {/* --- Sağ telemetri rayı --- */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-[60px] lg:self-start">
          <Reveal delay={0.12}>
            <Panel>
              <PanelHead channel="TELEMETRİ" title="Kuyruk nabzı" />
              <div className="space-y-3 p-4">
                {units.map((u) => {
                  const count = tasks.filter((t) => t.unitId === u.id).length;
                  const active = tasks.filter(
                    (t) => t.unitId === u.id && t.stage === "URETIM",
                  ).length;
                  return (
                    <div key={u.id} className="flex items-center gap-3">
                      <LED color={u.color} pulse={active > 0} />
                      <span
                        className="w-[74px] shrink-0 font-mono text-[11px]"
                        style={{ color: u.color }}
                      >
                        {u.id}
                      </span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#161d26]">
                        <span
                          className="block h-full rounded-full transition-all"
                          style={{
                            width: `${Math.min(100, (count / Math.max(1, tasks.length)) * 260)}%`,
                            backgroundColor: u.color,
                            opacity: 0.85,
                          }}
                        />
                      </span>
                      <span className="tnum w-6 text-right font-mono text-[11px] text-muted">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.18}>
            <Panel
              className={s.sentinel > 0 ? "border-u05/60" : ""}
            >
              <PanelHead
                channel="SENTINEL / BROKER"
                title={s.sentinel > 0 ? "Durdurma aktif" : "Kapılar temiz"}
                right={
                  <i
                    className={`h-2 w-2 rounded-full ${s.sentinel > 0 ? "led bg-u05" : "bg-teal"}`}
                    style={{ color: s.sentinel > 0 ? "#F0794A" : "#2DD4BF" }}
                  />
                }
              />
              <div className="p-4">
                <p className="text-[12.5px] leading-relaxed text-muted">
                  {s.sentinel > 0
                    ? `${s.sentinel} işlem BIRIM-05 tarafından durduruldu. Açık kayıt yalnızca OZKAN (A2) kararıyla açılır.`
                    : "BIRIM-05 tarafından durdurulmuş açık işlem yok. Kritik riskte derhal durdurma uygulanır."}
                </p>
                <Link
                  href="/onaylar"
                  className="mt-3 inline-block font-mono text-[10px] tracking-wider text-amber uppercase hover:underline"
                >
                  Kapı durumunu incele →
                </Link>
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.22}>
            <Panel>
              <PanelHead channel="A2 KAPISI" title="Karar bekleyenler" />
              <ul className="divide-y divide-line">
                {openApprovals.slice(0, 4).map((a) => (
                  <li key={a.code} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] text-muted">
                        {a.code}
                      </span>
                      <span
                        className="font-mono text-[9.5px] tracking-wider uppercase"
                        style={{
                          color:
                            a.state === "DURDURULDU" ? "#F0794A" : "#F2A93B",
                        }}
                      >
                        {a.state}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] leading-snug text-text/90">
                      {a.title}
                    </p>
                  </li>
                ))}
                {openApprovals.length === 0 && (
                  <li className="px-4 py-6 text-center text-[12.5px] text-muted">
                    Bekleyen A2 talebi yok.
                  </li>
                )}
              </ul>
            </Panel>
          </Reveal>
        </aside>
      </div>
    </div>
  );
}
