"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Activity,
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FlaskConical,
  FileOutput,
  FolderLock,
  KeyRound,
  LayoutGrid,
  Menu,
  OctagonAlert,
  Orbit,
  RefreshCw,
  Send,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { api } from "./ui/api";
import { SPRING_SNAPPY, backdropVariants, pageVariants } from "./ui/motion";
import { ApprovalsView, GamerView, LogsView, NotebooksView, OrdersView, SimView, SupportView } from "./ui/OperationsViews";
import { OutputsView } from "./ui/OutputsView";
import { OverviewView } from "./ui/OverviewView";
import { ConfirmModal, FileModal, PulseDot, ToastStack, btnBase, btnDanger, btnSuccess, inputCls, type Toast, type ViewedFile } from "./ui/primitives";
import { fmtTime, unitTheme } from "./ui/theme";
import { UnitDrawer } from "./ui/UnitDrawer";
import { VaultView } from "./ui/VaultView";

 
type S = any;

type NavItem = { id: string; label: string; tag?: string; icon: any; group: "KOMUTA" | "OPERASYON" | "SİSTEM"; desc: string };

const NAV: NavItem[] = [
  { id: "overview", label: "Genel Komuta", icon: LayoutGrid, group: "KOMUTA", desc: "6 birim canlı matrisi, topoloji ve sistem özeti" },
  { id: "vault", label: "Vault & Graph", icon: FolderLock, group: "KOMUTA", desc: "01_VAULT bütünlüğü, dosya gezgini ve Graphify haritası" },
  { id: "outputs", label: "Çıktılar", icon: FileOutput, group: "KOMUTA", desc: "Web sayfası, sunum, rapor, görsel, video, ses — tüm çıktılar tek yerde önizlenir" },
  { id: "orders", label: "Görev / Emir", tag: "1", icon: Send, group: "OPERASYON", desc: "OZKAN → HERMES emir oluşturma ve birim dağıtımı" },
  { id: "approvals", label: "Onay Kuyruğu", tag: "2", icon: CheckSquare, group: "OPERASYON", desc: "Çıktı, DRAFT_LOWRES → FINAL_HIGHRES ve Cuma onayları" },
  { id: "gamer", label: "Gamer & Kuyruk", tag: "3", icon: Cpu, group: "OPERASYON", desc: "TOZ-GAMER (E:\\LOCAL) durumu ve iki kademeli render" },
  { id: "logs", label: "Log / Kanıt", tag: "4", icon: Activity, group: "OPERASYON", desc: "audit.jsonl SHA-256 zinciri, kanıt arşivi ve karantina" },
  { id: "notebooks", label: "Defter", icon: BookOpen, group: "SİSTEM", desc: "Ajan defterleri (salt okunur), hafta sonu toplantısı ve VAULT_BATCH onayı" },
  { id: "support", label: "Teknik Destek", icon: Wrench, group: "SİSTEM", desc: "OpenCode biletleri, sandbox testi ve izole müdahale" },
  { id: "sim", label: "Sanal Doğrulama", icon: FlaskConical, group: "SİSTEM", desc: "V-TEST-01..07, X-01..03 ve ortam denetimi" },
];

export default function Page() {
  const [tab, setTab] = useState<string>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [st, setSt] = useState<S>(null);
  const [authNeeded, setAuthNeeded] = useState(false);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ownerKey, setOwnerKey] = useState("");
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);
  const [quickOrderUnit, setQuickOrderUnit] = useState<string | null>(null);
  const [viewedFile, setViewedFile] = useState<ViewedFile | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [stopOpen, setStopOpen] = useState(false);
  const [stopReason, setStopReason] = useState("Dashboard acil STOP düğmesi");
  const [resetOpen, setResetOpen] = useState(false);
  const toastId = useRef(1);

  const notify = useCallback((ok: boolean, text: string) => {
    const id = toastId.current++;
    setToasts((prev) => [...prev.slice(-3), { id, ok, text }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
  }, []);

  useEffect(() => {
    setOwnerKey(window.localStorage.getItem("ho_owner_token") ?? "");
  }, []);

  const load = useCallback(async () => {
    try {
      const data = await api("state");
      setSt(data);
      setAuthNeeded(false);
      setLoadErr(null);
    } catch (e) {
      const m = (e as Error).message;
      if (m.includes("yetkisiz") || m.includes("401")) setAuthNeeded(true);
      else {
        setLoadErr(m);
        notify(false, m);
      }
    }
  }, [notify]);

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  const run = useCallback(
    async (label: string, action: string, body: unknown = {}) => {
      setBusy(true);
      try {
        const r = await api(action, body);
        notify(true, `${label}: tamamlandı.`);
        await load();
        return r;
      } catch (e) {
        notify(false, `${label}: ${(e as Error).message}`);
        await load();
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [load, notify],
  );

  const openFile = useCallback(
    async (root: "DOC" | "SYSTEM", rel: string, graphStatus?: string) => {
      try {
        const f = await api(`file?root=${encodeURIComponent(root)}&rel=${encodeURIComponent(rel)}`);
        setViewedFile({ ...f, graphStatus });
      } catch (e) {
        notify(false, `Dosya açılamadı: ${(e as Error).message}`);
      }
    },
    [notify],
  );

  const handleQuickOrder = useCallback((unitId: string) => {
    setQuickOrderUnit(unitId);
    setTab("orders");
  }, []);

  const killed = !!st?.killed;
  const pendingCount = st?.pending?.length ?? 0;
  const activeNav = NAV.find((n) => n.id === tab) ?? NAV[0];
  const gamerOnline = !!st?.queue?.gamer?.effective;
  const vaultIntegrity = st?.vaultSummary?.integrity ?? "EMPTY";

  const renderSidebar = (isMobile = false) => {
    const compact = collapsed && !isMobile;
    return (
      <div className={`flex h-full flex-col border-r border-white/[0.07] bg-[#080C15]/90 backdrop-blur-2xl ${compact ? "w-[74px]" : "w-[252px]"} transition-[width] duration-200`}>
        {/* Brand */}
        <div className={`flex items-center justify-between border-b border-white/[0.06] py-4 ${compact ? "gap-1 px-1" : "gap-2 px-4"}`}>
          <button type="button" onClick={() => setTab("overview")} className="flex shrink-0 items-center gap-2.5 cursor-pointer" title="Genel Bakış">
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-white shadow-lg shadow-indigo-950/40">
              <img src="/toz-ecosolutions-logo.jpeg" alt="TozEcoSolutions" className="h-9 w-9 object-contain" />
            </span>
            {!compact && (
              <div className="min-w-0 text-left">
                <div className="font-display text-sm font-bold tracking-tight text-white">HypeOrbit</div>
                <div className="truncate text-[10px] text-slate-500">TozEcoSolutions · MONSTER</div>
              </div>
            )}
          </button>
          {isMobile ? (
            <button type="button" onClick={() => setMobileOpen(false)} className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-white/10 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className={`shrink-0 rounded-lg p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-200 cursor-pointer ${compact ? "inline-flex border border-white/10 bg-white/[0.04]" : "hidden lg:inline-flex"}`}
              title={compact ? "Genişlet" : "Daralt"}
              aria-label={compact ? "Genişlet" : "Daralt"}
            >
              {compact ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Nav groups */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
          {(["KOMUTA", "OPERASYON", "SİSTEM"] as const).map((grp) => (
            <div key={grp}>
              {!compact && <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">{grp}</div>}
              <div className="space-y-0.5">
                {NAV.filter((n) => n.group === grp).map((n) => {
                  const active = tab === n.id;
                  const Icon = n.icon;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      title={compact ? n.label : undefined}
                      onClick={() => {
                        setTab(n.id);
                        setMobileOpen(false);
                      }}
                      className={`relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        active ? "text-white" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                      } ${compact ? "justify-center" : ""}`}
                    >
                      {active && (
                        <motion.span
                          layoutId={isMobile ? "nav-pill-m" : "nav-pill"}
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-xl border border-indigo-400/30 bg-indigo-500/15 shadow-inner"
                        />
                      )}
                      <Icon className={`relative z-10 h-4 w-4 shrink-0 ${active ? "text-indigo-300" : ""}`} />
                      {!compact && <span className="relative z-10 flex-1 truncate">{n.label}</span>}
                      {!compact && n.tag && <span className="relative z-10 font-mono text-[10px] text-slate-600">[{n.tag}]</span>}
                      {n.id === "approvals" && pendingCount > 0 && (
                        <span className={`relative z-10 rounded-full bg-amber-400 px-1.5 text-[10px] font-bold text-black tabular-nums ${compact ? "absolute right-1 top-1 px-1" : ""}`}>
                          {pendingCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Always-visible 6-Unit quick pulse dock */}
        {st?.units && (
          <div className="border-t border-white/[0.06] p-3">
            {!compact && (
              <div className="mb-2 flex items-center justify-between px-0.5 text-[10px] uppercase tracking-wider text-slate-500">
                <span>6 Birim Nabzı</span>
                <span className="font-mono text-slate-600">HERMES</span>
              </div>
            )}
            <div className={`grid gap-1.5 ${compact ? "grid-cols-2" : "grid-cols-3"}`}>
              {st.units.map((u: S) => {
                const th = unitTheme(u.id);
                const UIcon = th.icon;
                const warn = u.health === "WAITING_APPROVAL" || u.health === "ATTENTION";
                const stop = u.health === "STOPPED";
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setSelectedUnit(u.id);
                      setMobileOpen(false);
                    }}
                    title={`${u.id} · ${u.shortName} (${u.health})`}
                    className={`relative flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[10px] font-mono transition hover:brightness-125 cursor-pointer ${th.bg} ${th.border} ${th.text}`}
                  >
                    <UIcon className="h-3 w-3" />
                    {!compact && <span className="truncate">{u.shortName}</span>}
                    {(warn || stop) && <span className={`absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ${stop ? "bg-rose-500" : "bg-amber-400"} ring-2 ring-[#080C15]`} />}
                  </button>
                );
              })}
            </div>
            {!compact && (
              <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500">
                <span>Otorite: <b className="text-amber-300/90">OZKAN</b></span>
                <span className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px]">SANAL</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="ho-bg relative flex min-h-screen">
        <div className="ho-grid-overlay pointer-events-none fixed inset-0 z-0" />

        {/* Desktop Sidebar */}
        <aside className="sticky top-0 z-30 hidden h-screen shrink-0 lg:block">{renderSidebar(false)}</aside>

        {/* Mobile Sidebar Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm lg:hidden"
              variants={backdropVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              onClick={() => setMobileOpen(false)}
            >
              <motion.div
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                transition={SPRING_SNAPPY}
                onClick={(e) => e.stopPropagation()}
                className="h-full"
              >
                {renderSidebar(true)}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          {/* Top Telemetry Header */}
          <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#06090F]/80 backdrop-blur-xl">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3 min-w-0">
                <button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-300 lg:hidden cursor-pointer">
                  <Menu className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <h1 className="font-display text-base font-bold tracking-tight text-white truncate sm:text-lg">{activeNav.label}</h1>
                  <p className="hidden text-[11px] text-slate-400 truncate sm:block">{activeNav.desc}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Live telemetry pills */}
                <button
                  type="button"
                  onClick={() => setTab("gamer")}
                  className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/[0.06] md:inline-flex cursor-pointer"
                >
                  <PulseDot color={gamerOnline ? "emerald" : "rose"} active={gamerOnline} />
                  <span>GAMER</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("vault")}
                  className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/[0.06] md:inline-flex cursor-pointer"
                >
                  <PulseDot color={vaultIntegrity === "HEALTHY" ? "emerald" : vaultIntegrity === "MISMATCH" ? "rose" : "amber"} active={vaultIntegrity === "MISMATCH"} />
                  <span>VAULT</span>
                </button>
                {st?.serverTime && (
                  <button type="button" onClick={load} className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.02] px-2.5 py-1 font-mono text-[10.5px] text-slate-400 hover:text-slate-200 xl:inline-flex cursor-pointer" title="Şimdi yenile">
                    <RefreshCw className="h-3 w-3" />
                    {fmtTime(st.serverTime)}
                  </button>
                )}

                {st?.ownerAuth && (
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
                    <input
                      className={`${inputCls} w-36 pl-7 py-1 text-xs`}
                      type="password"
                      placeholder="Yetki anahtarı"
                      value={ownerKey}
                      onChange={(e) => {
                        setOwnerKey(e.target.value);
                        window.localStorage.setItem("ho_owner_token", e.target.value);
                      }}
                    />
                  </div>
                )}

                {killed ? (
                  <button type="button" className={btnSuccess} disabled={busy} onClick={() => run("Kontrollü kurtarma", "recover")}>
                    <ShieldCheck className="h-3.5 w-3.5" /> STOP KALDIR
                  </button>
                ) : (
                  <button type="button" className={btnDanger} disabled={busy} onClick={() => setStopOpen(true)}>
                    <OctagonAlert className="h-3.5 w-3.5" /> ACİL STOP
                  </button>
                )}
              </div>
            </div>

            {/* Active STOP Banner */}
            <AnimatePresence>
              {killed && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-rose-500/40 bg-rose-600/20"
                >
                  <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-6 py-2 text-xs text-rose-100">
                    <span className="flex items-center gap-2">
                      <PulseDot color="rose" />
                      <b>KILL-SWITCH (STOP) AKTİF</b> — Tüm otonom işlemler, Broker yazmaları, worker alımları ve onay kararları durduruldu. Yalnızca OZKAN geri alabilir.
                    </span>
                    <button type="button" className={btnBase} onClick={() => run("Kontrollü kurtarma", "recover")}>
                      Zinciri Doğrula &amp; Kurtar
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          {/* Content */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
            {!st && authNeeded ? (
              <div className="mx-auto mt-20 max-w-sm ho-panel rounded-2xl p-6 text-center">
                <img src="/hypeorbit-logo.png" alt="HypeOrbit" className="mx-auto h-16 w-auto rounded-xl" />
                <h2 className="mt-3 font-display text-base font-semibold text-white">OZKAN Yetki Anahtarı Gerekli</h2>
                <p className="mt-1 text-xs text-slate-400">Sunucuda kimlik doğrulama aktif. Devam etmek için anahtarınızı girin.</p>
                <input
                  className={`${inputCls} mt-4`}
                  type="password"
                  placeholder="Yetki anahtarı"
                  value={ownerKey}
                  onChange={(e) => {
                    setOwnerKey(e.target.value);
                    window.localStorage.setItem("ho_owner_token", e.target.value);
                  }}
                />
                <button type="button" className={`${btnBase} mt-3 w-full`} onClick={load}>Bağlan</button>
              </div>
            ) : !st ? (
              <div className="flex flex-col items-center justify-center py-28 text-slate-400">
                <Orbit className="h-9 w-9 text-indigo-400 ho-orbit-slow" />
                <div className="mt-3 font-display text-sm font-medium text-slate-300">HypeOrbit başlatılıyor…</div>
                <div className="mt-1 text-xs text-slate-500">PostgreSQL ve sanal kök dizinler senkronize ediliyor</div>
                {loadErr && (
                  <div className="mt-4 max-w-md rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-center text-xs text-rose-300">
                    State alınamadı: {loadErr}
                    <div className="mt-1 text-[10px] text-rose-200/70">F12 → Network sekmesinde <b>state</b> satırının durumunu da gönder</div>
                  </div>
                )}
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div key={tab} variants={pageVariants} initial="initial" animate="animate" exit="exit">
                  {tab === "overview" && (
                    <OverviewView st={st} onSelectUnit={setSelectedUnit} onNavigate={setTab} onQuickOrder={handleQuickOrder} />
                  )}
                  {tab === "vault" && (
                    <VaultView run={run} busy={busy} onOpenFile={openFile} onSelectUnit={setSelectedUnit} onNotify={notify} />
                  )}
                  {tab === "outputs" && <OutputsView onOpenFile={openFile} />}
                  {tab === "orders" && (
                    <OrdersView
                      st={st}
                      run={run}
                      busy={busy}
                      initialUnit={quickOrderUnit}
                      onClearInitialUnit={() => setQuickOrderUnit(null)}
                      onSelectUnit={setSelectedUnit}
                    />
                  )}
                  {tab === "approvals" && <ApprovalsView st={st} run={run} busy={busy} onSelectUnit={setSelectedUnit} />}
                  {tab === "gamer" && <GamerView st={st} run={run} busy={busy} />}
                  {tab === "logs" && <LogsView st={st} run={run} onOpenFile={openFile} onNotify={notify} />}
                  {tab === "notebooks" && <NotebooksView st={st} run={run} busy={busy} onSelectUnit={setSelectedUnit} onOpenFile={openFile} />}
                  {tab === "support" && <SupportView st={st} run={run} busy={busy} onOpenFile={openFile} />}
                  {tab === "sim" && <SimView st={st} run={run} busy={busy} onAskReset={() => setResetOpen(true)} onOpenFile={openFile} />}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>

        {/* Global overlays */}
        <UnitDrawer
          unitId={selectedUnit}
          st={st}
          onClose={() => setSelectedUnit(null)}
          onQuickOrder={handleQuickOrder}
          onOpenFile={openFile}
          onNavigate={setTab}
        />

        <FileModal file={viewedFile} onClose={() => setViewedFile(null)} />

        <ConfirmModal
          open={stopOpen}
          title="Acil Durdurma (STOP) Tetiklensin mi?"
          description="Sentinel kill-switch aktif hale gelir; çalışan işler durdurulur, yeni emir, Broker yazımı ve onay kararları engellenir. Yalnızca OZKAN audit zincirini doğrulayarak geri alabilir."
          confirmLabel="STOP Tetikle"
          tone="danger"
          onCancel={() => setStopOpen(false)}
          onConfirm={() => {
            setStopOpen(false);
            run("ACİL STOP", "stop", { reason: stopReason || "dashboard STOP" });
          }}
        >
          <label className="mb-1 block text-[11px] text-slate-400">Durdurma nedeni (audit kaydına işlenir)</label>
          <input className={inputCls} value={stopReason} onChange={(e) => setStopReason(e.target.value)} />
        </ConfirmModal>

        <ConfirmModal
          open={resetOpen}
          title="Sanal Ortam Sıfırlansın mı?"
          description="Tüm simülasyon tabloları ve runtime_sandbox klasörleri temizlenip yeniden oluşturulur. Canlı Windows dizinlerine dokunulmaz."
          confirmLabel="Sıfırla"
          tone="danger"
          onCancel={() => setResetOpen(false)}
          onConfirm={() => {
            setResetOpen(false);
            run("Sanal ortam sıfırla", "reset");
          }}
        />

        <ToastStack toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
      </div>
    </MotionConfig>
  );
}
