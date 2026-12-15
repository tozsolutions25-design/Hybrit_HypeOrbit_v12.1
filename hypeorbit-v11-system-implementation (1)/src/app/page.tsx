"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./ui/api";
import { UnitsView } from "./ui/UnitsView";
import { VaultView } from "./ui/VaultView";
import { ApprovalsView, GamerView, LogsView, OrdersView, SimView, WeeklyView } from "./ui/views";
import { btn, btnDanger, field, Num } from "./ui/kit";

/* eslint-disable @typescript-eslint/no-explicit-any */

const NAV = [
  { key: "units", label: "Birimler", icon: "▦", hint: "6 birim genel durum" },
  { key: "orders", label: "Görev / Emir", icon: "✎", hint: "OZKAN → HERMES" },
  { key: "approvals", label: "Onay Kuyruğu", icon: "✓", hint: "kararlar" },
  { key: "gamer", label: "Gamer & Kuyruk", icon: "⛭", hint: "TOZ-GAMER" },
  { key: "vault", label: "Vault", icon: "▤", hint: "SHA-256 denetimi" },
  { key: "logs", label: "Log / Kanıt", icon: "◈", hint: "audit zinciri" },
  { key: "weekly", label: "Defter & OpenCode", icon: "✚", hint: "haftalık akış" },
  { key: "sim", label: "Sanal Doğrulama", icon: "◎", hint: "V-TEST 01..07" },
] as const;

type TabKey = (typeof NAV)[number]["key"];

export default function Page() {
  const [tab, setTab] = useState<TabKey>("units");
  const [st, setSt] = useState<any>(null);
  const [units, setUnits] = useState<any>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");

  useEffect(() => {
    setToken(window.localStorage.getItem("ho_owner_token") ?? "");
  }, []);

  const load = useCallback(async () => {
    try {
      const [s, u] = await Promise.all([api("state"), api("units")]);
      setSt(s);
      setUnits(u);
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  const run = async (label: string, action: string, body: unknown = {}) => {
    setBusy(true);
    try {
      const r = await api(action, body);
      setMsg({ ok: true, text: `${label}: tamam` });
      await load();
      return r;
    } catch (e) {
      setMsg({ ok: false, text: `${label}: ENGELLENDİ / HATA → ${(e as Error).message}` });
      await load();
      return null;
    } finally {
      setBusy(false);
    }
  };

  const killed = st?.killed;
  const pending = st?.pending?.length ?? 0;
  const gamer = st?.queue?.gamer;
  const activeJobs = st?.queue?.jobs?.filter((j: any) => ["RUNNING", "READY_TO_START", "QUEUED"].includes(j.status)).length ?? 0;
  const simPass = st?.sim?.allPass;

  const ui = { st, run, busy, units, reloadUnits: load };

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="ho-orb h-72 w-72 bg-indigo-600/25" style={{ top: -120, left: "6%" }} />
        <div className="ho-orb h-64 w-64 bg-emerald-500/20" style={{ top: 40, right: "4%", animationDelay: "-7s" }} />
      </div>

      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#060911]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-[1500px] px-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-900/50">
                <span className="text-[15px] font-black text-white">H</span>
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#060911]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[15px] font-bold tracking-tight text-white">
                  HypeOrbit <span className="rounded bg-indigo-500/20 px-1 text-[10px] font-bold text-indigo-300">V11</span>
                </div>
                <div className="text-[10px] text-slate-500">TozEcoSolutions · MONSTER · sanal doğrulama ortamı · nihai otorite OZKAN</div>
              </div>
            </div>

            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              <div className="hidden items-center gap-2 md:flex">
                <Chip label="GAMER" value={gamer?.effective ? "ONLINE" : "OFFLINE"} tone={gamer?.effective ? "ok" : "bad"} pulse={gamer?.effective} title={`mod: ${gamer?.mode ?? "-"}`} />
                <Chip label="ONAY" value={String(pending)} tone={pending ? "warn" : "ok"} />
                <Chip label="KUYRUK" value={String(activeJobs)} tone={activeJobs ? "info" : "muted"} />
                <Chip label="V11" value={simPass === undefined || simPass === null ? "TEST YOK" : simPass ? "PASS" : "FAIL"} tone={simPass ? "ok" : simPass === false ? "bad" : "muted"} />
              </div>
              {st?.ownerAuth && (
                <input
                  className={`${field} w-36 py-1 text-[11px]`}
                  type="password"
                  placeholder="Owner token"
                  value={token}
                  onChange={(e) => {
                    setToken(e.target.value);
                    window.localStorage.setItem("ho_owner_token", e.target.value);
                  }}
                />
              )}
              {killed ? (
                <button className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-emerald-950/40 transition hover:from-emerald-500" onClick={() => run("Kurtarma", "recover")}>
                  STOP KALDIR
                </button>
              ) : (
                <button className={btnDanger} onClick={() => confirm("Acil durdurma (STOP) tetiklensin mi?") && run("STOP", "stop", { reason: "dashboard STOP butonu" })}>
                  ■ STOP
                </button>
              )}
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto pb-2">
            {NAV.map((n) => {
              const on = tab === n.key;
              return (
                <button
                  key={n.key}
                  onClick={() => setTab(n.key)}
                  className={`group relative shrink-0 rounded-lg border px-3 py-1.5 text-left transition ${on ? "border-indigo-400/50 bg-indigo-500/12" : "border-transparent hover:border-white/10 hover:bg-white/5"}`}
                >
                  <div className={`flex items-center gap-1.5 text-[12px] font-semibold ${on ? "text-white" : "text-slate-400 group-hover:text-slate-200"}`}>
                    <span className={on ? "text-indigo-300" : "text-slate-600"}>{n.icon}</span>
                    {n.label}
                    {n.key === "approvals" && pending > 0 && <span className="rounded-full bg-amber-400 px-1.5 text-[10px] font-bold text-black">{pending}</span>}
                  </div>
                  <div className="hidden text-[9.5px] text-slate-600 sm:block">{n.hint}</div>
                  {on && <span className="absolute inset-x-2 -bottom-[9px] h-0.5 rounded-full bg-gradient-to-r from-indigo-400 to-violet-400" />}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {killed && (
        <div className="border-b border-rose-500/30 bg-rose-500/10 px-4 py-2 text-center text-xs font-semibold text-rose-200">
          STOP AKTİF — tüm otonom işlemler, yazmalar ve onaylar durduruldu. Yalnızca OZKAN kurtarabilir.
        </div>
      )}

      <main className="relative mx-auto max-w-[1500px] px-3 py-4 sm:px-5">
        {msg && (
          <div className={`mb-4 flex items-start justify-between gap-3 rounded-xl border px-3 py-2 text-xs ho-rise ${msg.ok ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-rose-400/30 bg-rose-400/10 text-rose-200"}`}>
            <span>{msg.text}</span>
            <button className="opacity-70 hover:opacity-100" onClick={() => setMsg(null)}>✕</button>
          </div>
        )}

        {!st && (
          <div className="grid gap-4 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="ho-skeleton h-52 rounded-2xl" />)}
          </div>
        )}

        {st && tab === "units" && <UnitsView {...ui} />}
        {st && tab === "orders" && <OrdersView {...ui} />}
        {st && tab === "approvals" && <ApprovalsView {...ui} />}
        {st && tab === "gamer" && <GamerView {...ui} />}
        {st && tab === "vault" && <VaultView units={units} run={run} busy={busy} />}
        {st && tab === "logs" && <LogsView st={st} run={run} setMsg={setMsg} />}
        {st && tab === "weekly" && <WeeklyView {...ui} />}
        {st && tab === "sim" && <SimView {...ui} />}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3 text-[10px] text-slate-600">
          <span>HypeOrbit V11 · Broker tek yazar · varsayılan-red · SHA-256 audit zinciri · OZKAN nihai otorite</span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {units?.updatedAt ? `canlı · ${new Date(units.updatedAt).toLocaleTimeString("tr-TR")}` : "bağlantı bekleniyor"}
            <Num v={units?.vault?.totalFiles ?? 0} className="text-slate-400" /> vault dosyası
          </span>
        </footer>
      </main>
    </div>
  );
}

function Chip({ label, value, tone, pulse, title }: { label: string; value: string; tone: "ok" | "bad" | "warn" | "info" | "muted"; pulse?: boolean; title?: string }) {
  const tones: Record<string, string> = {
    ok: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    bad: "border-rose-400/30 bg-rose-400/10 text-rose-300",
    warn: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    info: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    muted: "border-white/10 bg-white/5 text-slate-400",
  };
  return (
    <span title={title} className={`ho-chip gap-1.5 ${tones[tone]}`}>
      {pulse && <span className="h-1.5 w-1.5 rounded-full bg-current ho-live-dot" />}
      <span className="text-[9px] tracking-[0.12em] opacity-70">{label}</span>
      <span className="font-semibold">{value}</span>
    </span>
  );
}
