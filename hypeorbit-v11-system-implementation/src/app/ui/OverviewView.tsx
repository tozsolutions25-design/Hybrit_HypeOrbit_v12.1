"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckSquare,
  Cpu,
  Crown,
  Database,
  FolderLock,
  Layers,
  Orbit,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { staggerContainer, staggerItem } from "./motion";
import { Badge, CopyHash, KpiCard, Panel, PulseDot, UnitPill, btnBase, btnPrimary } from "./primitives";
import { ROUTE_LABEL, fmtBytes, fmtTime, shortHash, unitTheme } from "./theme";

/* eslint-disable @typescript-eslint/no-explicit-any */
type S = any;

export function OverviewView({
  st,
  onSelectUnit,
  onNavigate,
  onQuickOrder,
}: {
  st: S;
  onSelectUnit: (unitId: string) => void;
  onNavigate: (tab: string) => void;
  onQuickOrder: (unitId: string) => void;
}) {
  const [unitFilter, setUnitFilter] = useState<"ALL" | "BUSY">("ALL");
  const units: S[] = st.units ?? [];
  const vs = st.vaultSummary ?? {};
  const gamer = st.queue?.gamer ?? {};
  const auditMeta = st.auditMeta ?? {};
  const sys = st.systemSummary ?? {};

  const activeJobs = (st.queue?.jobs ?? []).filter((j: S) => ["QUEUED", "READY_TO_START", "RUNNING"].includes(j.status)).length;
  const completedOrders = (st.orders ?? []).filter((o: S) => o.status === "COMPLETED" || o.status === "APPLIED").length;

  const visibleUnits =
    unitFilter === "BUSY"
      ? units.filter((u) => ["RUNNING", "WAITING_APPROVAL", "QUEUED", "ATTENTION", "STOPPED"].includes(u.health))
      : units;

  const dotColor = (h: string): "emerald" | "amber" | "rose" | "sky" | "violet" | "slate" => {
    if (h === "STOPPED") return "rose";
    if (h === "RUNNING") return "violet";
    if (h === "WAITING_APPROVAL" || h === "ATTENTION") return "amber";
    if (h === "QUEUED") return "sky";
    if (h === "ACTIVE") return "emerald";
    return "slate";
  };

  return (
    <div className="space-y-6">
      {/* KPI Bento Strip */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-5"
      >
        <KpiCard
          label="Toplam Emir"
          value={st.orders?.length ?? 0}
          sub={`${completedOrders} tamamlandı · 6 birim`}
          icon={Send}
          accent="indigo"
          onClick={() => onNavigate("orders")}
        />
        <KpiCard
          label="Bekleyen Onay"
          value={st.pending?.length ?? 0}
          sub={st.pending?.length ? "OZKAN kararı bekleniyor" : "Kuyruk temiz"}
          icon={CheckSquare}
          accent={st.pending?.length ? "amber" : "emerald"}
          onClick={() => onNavigate("approvals")}
          badge={st.pending?.length ? <PulseDot color="amber" /> : undefined}
        />
        <KpiCard
          label="Vault Notu"
          value={vs.canonicalFiles ?? 0}
          sub={`${vs.graphNodes ?? 0} node · ${vs.graphEdges ?? 0} bağlantı`}
          icon={FolderLock}
          accent={vs.integrity === "MISMATCH" ? "rose" : vs.integrity === "STALE" ? "amber" : "emerald"}
          onClick={() => onNavigate("vault")}
          badge={<Badge value={vs.integrity ?? "EMPTY"} />}
        />
        <KpiCard
          label="GPU Kuyruğu"
          value={activeJobs}
          sub={`TOZ-GAMER · ${gamer.mode ?? "manual_release"}`}
          icon={Cpu}
          accent={gamer.effective ? "orange" : "sky"}
          onClick={() => onNavigate("gamer")}
          badge={
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-300">
              <PulseDot color={gamer.effective ? "emerald" : "rose"} active={!!gamer.effective} />
              {gamer.effective ? "ONLINE" : "OFFLINE"}
            </span>
          }
        />
        <KpiCard
          label="Audit Zinciri"
          value={auditMeta.count ?? 0}
          sub={`${sys.anchorsCount ?? 0} çapa · ${shortHash(auditMeta.head, 8)}`}
          icon={ShieldCheck}
          accent="sky"
          onClick={() => onNavigate("logs")}
        />
      </motion.div>

      {/* Orbital Architecture Topology Strip */}
      <OrbitalTopology st={st} units={units} onSelectUnit={onSelectUnit} onNavigate={onNavigate} />

      {/* 6 Units Simultaneous Matrix */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md border border-indigo-500/30 bg-indigo-500/10 text-indigo-300">
                <Layers className="h-3.5 w-3.5" />
              </span>
              <h2 className="font-display text-base font-semibold tracking-tight text-white">6 Uzman Birim · Eşzamanlı Durum Matrisi</h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              HERMES orkestrasyonuna bağlı tüm birimler canlı olarak izlenir. Detaylı inceleme ve Vault dosyaları için bir birime tıklayın.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-white/10 bg-white/[0.03] p-0.5 text-[11px]">
              {(
                [
                  ["ALL", `Tümü (${units.length})`],
                  ["BUSY", `İlgi Bekleyen (${units.filter((u) => ["RUNNING", "WAITING_APPROVAL", "QUEUED", "ATTENTION", "STOPPED"].includes(u.health)).length})`],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setUnitFilter(k)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                    unitFilter === k ? "bg-indigo-500 text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {visibleUnits.length === 0 ? (
          <div className="ho-panel rounded-2xl p-8 text-center text-xs text-slate-400">
            Şu anda acil ilgi bekleyen birim yok. Tüm birimleri görmek için <button type="button" onClick={() => setUnitFilter("ALL")} className="text-indigo-300 underline cursor-pointer">Tümü</button> seçeneğine geçin.
          </div>
        ) : (
          <motion.div
            key={unitFilter}
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {visibleUnits.map((u: S) => {
              const th = unitTheme(u.id);
              const Icon = th.icon;
              const total = u.counts.orders || 1;
              const pDone = (u.counts.completed / total) * 100;
              const pWait = (u.counts.waiting / total) * 100;
              const pQueue = (u.counts.queued / total) * 100;
              const pFail = (u.counts.failed / total) * 100;

              return (
                <motion.div
                  key={u.id}
                  variants={staggerItem}
                  whileHover={{ y: -3 }}
                  onClick={() => onSelectUnit(u.id)}
                  className="ho-panel ho-panel-interactive group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl p-5"
                >
                  {/* Soft accent glow & top bar */}
                  <div className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] ${th.bar} opacity-75`} />
                  <div className={`pointer-events-none absolute -top-12 -left-12 h-36 w-36 rounded-full bg-gradient-to-br ${th.glow} blur-2xl opacity-80 transition-opacity group-hover:opacity-100`} />

                  {/* Header */}
                  <div className="relative flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${th.bg} ${th.border} ${th.text}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-mono text-[10.5px] font-semibold tracking-wider ${th.text}`}>{u.id}</span>
                          <span className="text-[10px] text-slate-500">· {u.device}</span>
                        </div>
                        <h3 className="font-display text-[15px] font-semibold tracking-tight text-white truncate">{u.shortName}</h3>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-400 line-clamp-1">{u.role}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <Badge value={u.health} dot />
                      <span className="rounded-md border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-400">
                        {ROUTE_LABEL[u.route] ?? u.route}
                      </span>
                    </div>
                  </div>

                  {/* 4-cell metrics */}
                  <div className="relative mt-4 grid grid-cols-4 gap-2">
                    <MetricCell label="Emir" value={u.counts.orders} sub={`${u.counts.completed} bitti`} />
                    <MetricCell label="Onay" value={u.counts.pendingApprovals} highlight={u.counts.pendingApprovals > 0 ? "amber" : undefined} sub="bekleyen" />
                    <MetricCell label="Vault" value={u.counts.vaultFiles} highlight={u.counts.vaultFiles > 0 ? "emerald" : undefined} sub={fmtBytes(u.counts.vaultBytes)} />
                    <MetricCell label="Not" value={u.counts.notes} sub={u.counts.candidates ? `${u.counts.candidates} aday` : "defter"} />
                  </div>

                  {/* Distribution bar */}
                  <div className="relative mt-3.5">
                    <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
                      {u.counts.orders > 0 ? (
                        <>
                          {pDone > 0 && <div style={{ width: `${pDone}%` }} className="bg-emerald-400/85 transition-all duration-500" />}
                          {pWait > 0 && <div style={{ width: `${pWait}%` }} className="bg-amber-400/85 transition-all duration-500" />}
                          {pQueue > 0 && <div style={{ width: `${pQueue}%` }} className="bg-sky-400/85 transition-all duration-500" />}
                          {pFail > 0 && <div style={{ width: `${pFail}%` }} className="bg-rose-400/85 transition-all duration-500" />}
                        </>
                      ) : (
                        <div className="h-full w-full bg-white/[0.02]" />
                      )}
                    </div>
                  </div>

                  {/* Unit-specific live telemetry strip */}
                  {u.id === "BIRIM-05" && u.extra && (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-orange-500/15 bg-orange-500/[0.05] px-2.5 py-1.5 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 text-slate-300">
                        <PulseDot color={u.extra.gamerOnline ? "emerald" : "rose"} active={u.extra.gamerOnline} />
                        TOZ-GAMER {u.extra.gamerOnline ? "ONLINE" : "OFFLINE"}
                      </span>
                      <span className="font-mono text-[10px] text-orange-200/80">
                        {u.extra.runningJobs} aktif · {u.extra.queuedJobs} sıra{u.extra.failedJobs ? ` · ${u.extra.failedJobs} engel` : ""} · {u.extra.gamerMode}
                      </span>
                    </div>
                  )}
                  {u.id === "BIRIM-06" && u.extra && (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-emerald-500/15 bg-emerald-500/[0.05] px-2.5 py-1.5 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 text-slate-300">
                        <ShieldAlert className="h-3.5 w-3.5 text-rose-300" />
                        Karantina: <b className="text-white tabular-nums">{u.extra.quarantine}</b>
                      </span>
                      <span className="font-mono text-[10px] text-emerald-200/80">
                        {u.extra.audit} audit · {u.extra.openTickets} bilet
                      </span>
                    </div>
                  )}

                  {/* Latest activity + actions */}
                  <div className="relative mt-auto pt-3.5 flex items-center justify-between gap-2 border-t border-white/[0.05] text-[11px]">
                    <div className="flex items-center gap-1.5 min-w-0 text-slate-400">
                      <PulseDot color={dotColor(u.health)} active={u.health === "RUNNING" || u.health === "WAITING_APPROVAL"} />
                      <span className="truncate">{u.latestActivity ? u.latestActivity.text : "Henüz aktivite yok"}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickOrder(u.id);
                        }}
                        className="rounded-md border border-white/10 bg-white/[0.04] p-1 text-slate-300 transition hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:text-white cursor-pointer"
                        title={`${u.id} için emir oluştur`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <span className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-1 font-medium text-slate-300 transition group-hover:text-white">
                        İncele <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </section>

      {/* Bottom Row: Vault & 8 Zones + Pending Approvals / Live Audit */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Panel
          className="lg:col-span-7"
          icon={Database}
          title="Vault & D:\HYPEORBIT_Doc Nabzı"
          subtitle="Kanonik bilgi tabanı, haftalık defterler ve 8 operasyonel klasör"
          right={
            <button type="button" className={btnPrimary} onClick={() => onNavigate("vault")}>
              Vault & Graph <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                  vs.integrity === "HEALTHY"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : vs.integrity === "MISMATCH"
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                }`}
              >
                <FolderLock className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">01_VAULT Bütünlüğü</span>
                  <Badge value={vs.integrity ?? "EMPTY"} dot />
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {vs.canonicalFiles ?? 0} kanonik · {vs.weeklyFiles ?? 0} haftalık · {vs.archiveFiles ?? 0} arşiv · {fmtBytes(vs.totalBytes)}
                </div>
              </div>
            </div>
            <div className="text-right font-mono text-[11px] text-slate-400">
              <div>
                Graph: <span className="text-slate-200">{vs.graphNodes ?? 0}</span> node / <span className="text-slate-200">{vs.graphEdges ?? 0}</span> edge
              </div>
              <div className={vs.graphMismatches ? "text-rose-300" : vs.graphUnindexed ? "text-amber-300" : "text-emerald-300"}>
                {vs.graphMismatches ? `${vs.graphMismatches} hash uyumsuz!` : vs.graphUnindexed ? `${vs.graphUnindexed} indekslenmedi` : "SHA-256 eşleşiyor"}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(vs.zones ?? []).map((z: S) => (
              <button
                key={z.id}
                type="button"
                onClick={() => onNavigate("vault")}
                className="ho-subcard group rounded-xl p-3 text-left transition hover:border-indigo-400/30 hover:bg-white/[0.04] cursor-pointer"
              >
                <div className="font-mono text-[10px] text-slate-500 truncate">{z.id}</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-display text-xl font-bold text-white tabular-nums">{z.count}</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-indigo-300">dosya</span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400 truncate">{z.label}</div>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.05] pt-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.03] px-2 py-1">
              <BookOpen className="h-3 w-3 text-indigo-300" /> {sys.skillsCount ?? 0} skill ({sys.customSkillsCount ?? 0} onaylı özel)
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.03] px-2 py-1">
              <Terminal className="h-3 w-3 text-sky-300" /> {sys.mcpCount ?? 0} MCP kaydı (taslak)
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.03] px-2 py-1">
              <ShieldCheck className="h-3 w-3 text-emerald-300" /> {sys.paramLocks ?? 0} param_lock
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.03] px-2 py-1">
              <ShieldAlert className="h-3 w-3 text-rose-300" /> {sys.quarantineFiles ?? 0} karantina
            </span>
          </div>
        </Panel>

        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Pending Approvals Preview */}
          <Panel
            icon={CheckSquare}
            title="Bekleyen Onaylar"
            subtitle="Yalnızca OZKAN karar verebilir"
            right={
              <button type="button" className={btnBase} onClick={() => onNavigate("approvals")}>
                Tümü ({st.pending?.length ?? 0})
              </button>
            }
            bodyClassName="p-3"
          >
            {st.pending?.length ? (
              <div className="space-y-1.5">
                {st.pending.slice(0, 4).map((a: S) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onNavigate("approvals")}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2 text-left transition hover:border-amber-400/30 hover:bg-amber-500/[0.05] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-slate-200">{a.title}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                        <span>#{a.id}</span>
                        {a.payload?.unit && <UnitPill unitId={a.payload.unit} compact />}
                      </div>
                    </div>
                    <Badge value={a.kind} />
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-5 text-center text-xs text-slate-500">Bekleyen onay yok — tüm kapılar güncel.</div>
            )}
          </Panel>

          {/* Live Audit Stream */}
          <Panel
            className="flex-1"
            icon={Activity}
            title="Canlı Audit Akışı"
            subtitle={`audit.jsonl · ${auditMeta.count ?? 0} kayıt`}
            right={
              <button type="button" className={btnBase} onClick={() => onNavigate("logs")}>
                Loglar
              </button>
            }
            bodyClassName="p-3"
          >
            <div className="max-h-56 space-y-1 overflow-auto pr-1">
              {(auditMeta.recent ?? []).slice(0, 8).map((r: S) => {
                const danger = /DENIED|REFUSED|KILL|QUARANT|FAILED|TAMPER/.test(r.action);
                return (
                  <div key={r.seq} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] hover:bg-white/[0.03]">
                    <span className="w-7 shrink-0 font-mono text-[10px] text-slate-600 tabular-nums">#{r.seq}</span>
                    <span className="w-14 shrink-0 font-mono text-[10px] text-slate-500">{fmtTime(r.ts)}</span>
                    <span className="w-16 shrink-0 truncate font-mono text-[10px] text-indigo-300">{r.actor}</span>
                    <span className={`flex-1 truncate font-medium ${danger ? "text-rose-300" : "text-slate-200"}`}>{r.action}</span>
                    <CopyHash hash={r.hash} len={6} />
                  </div>
                );
              })}
              {!auditMeta.recent?.length && <div className="py-5 text-center text-xs text-slate-500">Henüz audit kaydı yok.</div>}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function MetricCell({ label, value, sub, highlight }: { label: string; value: number; sub: string; highlight?: "amber" | "emerald" }) {
  const cls =
    highlight === "amber"
      ? "text-amber-300"
      : highlight === "emerald"
        ? "text-emerald-300"
        : "text-white";
  return (
    <div className="rounded-xl border border-white/[0.05] bg-black/25 px-2.5 py-2">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`mt-0.5 font-display text-lg font-bold leading-none tabular-nums ${cls}`}>{value}</div>
      <div className="mt-1 truncate text-[10px] text-slate-500">{sub}</div>
    </div>
  );
}

function OrbitalTopology({
  st,
  units,
  onSelectUnit,
  onNavigate,
}: {
  st: S;
  units: S[];
  onSelectUnit: (id: string) => void;
  onNavigate: (tab: string) => void;
}) {
  const killed = !!st.killed;
  const gamerOnline = !!st.queue?.gamer?.effective;
  const flowCls = killed ? "" : "ho-flow";
  const stroke = killed ? "rgba(244,63,94,0.45)" : "rgba(129,140,248,0.45)";

  return (
    <div className="ho-panel relative overflow-hidden rounded-2xl px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 text-xs">
          <Orbit className={`h-4 w-4 ${killed ? "text-rose-400" : "text-indigo-400 ho-orbit-slow"}`} />
          <span className="font-display font-semibold text-slate-100">Orkestrasyon Akışı</span>
          <span className="text-slate-500">OZKAN → HERMES → 6 Birim → Onay → Broker → Vault / Kanıt</span>
        </div>
        <span className="font-mono text-[10px] text-slate-500">
          {killed ? "AKIŞ DURDURULDU (STOP)" : "SANAL DOĞRULAMA HATTI · CANLI"}
        </span>
      </div>

      <div className="grid items-center gap-3 lg:grid-cols-[auto_40px_auto_40px_1fr_40px_auto]">
        {/* OZKAN */}
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3 py-2">
          <Crown className="h-4 w-4 text-amber-300" />
          <div>
            <div className="text-xs font-semibold text-amber-200">OZKAN</div>
            <div className="text-[10px] text-slate-400">Nihai Otorite</div>
          </div>
        </div>

        <Connector stroke={stroke} cls={flowCls} />

        {/* HERMES */}
        <div className="flex items-center gap-2.5 rounded-xl border border-indigo-400/30 bg-indigo-500/[0.08] px-3 py-2">
          <Orbit className="h-4 w-4 text-indigo-300" />
          <div>
            <div className="text-xs font-semibold text-indigo-200">HERMES</div>
            <div className="text-[10px] text-slate-400">CEO / Orkestratör</div>
          </div>
        </div>

        <Connector stroke={stroke} cls={flowCls} />

        {/* 6 Units strip */}
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {units.map((u: S) => {
            const th = unitTheme(u.id);
            const Icon = th.icon;
            const busy = u.health === "WAITING_APPROVAL" || u.health === "RUNNING" || u.health === "ATTENTION";
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => onSelectUnit(u.id)}
                className={`group flex flex-col items-center rounded-xl border px-2 py-2 text-center transition hover:-translate-y-0.5 cursor-pointer ${th.bg} ${th.border}`}
                title={`${u.id} — ${u.name}`}
              >
                <div className="relative">
                  <Icon className={`h-3.5 w-3.5 ${th.text}`} />
                  {busy && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-[#0B101B]" />}
                </div>
                <span className="mt-1 font-mono text-[10px] font-semibold text-slate-200">B-{th.code}</span>
                <span className="text-[9px] text-slate-400 tabular-nums">{u.counts.orders}e · {u.counts.vaultFiles}v</span>
              </button>
            );
          })}
        </div>

        <Connector stroke={killed ? "rgba(244,63,94,0.45)" : "rgba(52,211,153,0.45)"} cls={flowCls} />

        {/* Broker + Vault + Gamer */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate("vault")}
            className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] px-3 py-2 text-left transition hover:bg-emerald-500/10 cursor-pointer"
          >
            <FolderLock className="h-4 w-4 text-emerald-300" />
            <div>
              <div className="text-xs font-semibold text-emerald-200">BROKER · VAULT</div>
              <div className="text-[10px] text-slate-400">{st.vaultSummary?.canonicalFiles ?? 0} kanonik</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("gamer")}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
              gamerOnline ? "border-orange-400/30 bg-orange-500/[0.08]" : "border-white/10 bg-white/[0.03]"
            }`}
          >
            <Cpu className={`h-4 w-4 ${gamerOnline ? "text-orange-300" : "text-slate-500"}`} />
            <div>
              <div className="text-xs font-semibold text-slate-200">TOZ-GAMER</div>
              <div className="text-[10px] text-slate-400">{gamerOnline ? "E:\\LOCAL · ON" : "E:\\LOCAL · OFF"}</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

function Connector({ stroke, cls }: { stroke: string; cls: string }) {
  return (
    <svg className="hidden h-5 w-10 lg:block" viewBox="0 0 40 20" fill="none">
      <line x1="0" y1="10" x2="34" y2="10" stroke={stroke} strokeWidth="1.5" className={cls} />
      <path d="M31 6 L37 10 L31 14" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
