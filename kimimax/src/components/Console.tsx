"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CmdResponse, StateResponse } from "@/lib/apitypes";
import { ApprovalScreen, GamerScreen, ProofScreen, TaskScreen } from "./screens";

const TABS = [
  { id: "gorev", n: "1", label: "Gorev / Emir" },
  { id: "onay", n: "2", label: "Onay Kuyrugu" },
  { id: "gamer", n: "3", label: "Gamer & Kuyruk" },
  { id: "log", n: "4", label: "Log / Kanit" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function Console() {
  const [data, setData] = useState<StateResponse | null>(null);
  const [tab, setTab] = useState<TabId>("gorev");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [stamp, setStamp] = useState<{ sha: string; runId: string; pass: string } | null>(null);
  const [stampIn, setStampIn] = useState(false);
  const busyRef = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/state", { cache: "no-store" });
      const j = (await r.json()) as StateResponse;
      if (j.ok) setData(j);
    } catch {
      /* sonraki denemede */
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => {
      if (!busyRef.current) void refresh();
    }, 6000);
    return () => clearInterval(id);
  }, [refresh]);

  const flash = (tone: "ok" | "err", text: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ tone, text });
    toastTimer.current = setTimeout(() => setToast(null), 7000);
  };

  const cmd = useCallback(
    async (action: string, payload?: Record<string, unknown>) => {
      setBusy(true);
      busyRef.current = true;
      try {
        const r = await fetch("/api/commands", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action, payload }),
        });
        const j = (await r.json()) as CmdResponse;
        if (!j.ok) {
          flash("err", j.error ?? "Komut basarisiz");
          return null;
        }
        if (j.notes?.length) flash("ok", j.notes.join(" | "));
        else if (action === "stop") flash("err", "STOP aktif - otonom islemler durdu");
        else if (action === "resume") flash("ok", "Kontrollu devam - sistem ARMED");
        else if (action === "run_tests")
          flash(
            "ok",
            `Sanal test paketi tamamlandi: ${j.suite?.passed}/${j.suite?.results.length} PASS`,
          );
        else if (j.result) flash("ok", `Karar uygulandi: ${JSON.stringify(j.result).slice(0, 120)}`);
        else if (j.created) flash("ok", `Emir olusturuldu: ${JSON.stringify(j.created).slice(0, 140)}`);
        else flash("ok", "Komut uygulandi");
        await refresh();
        return j;
      } catch (e) {
        flash("err", `Istek hatasi: ${(e as Error).message}`);
        return null;
      } finally {
        setBusy(false);
        busyRef.current = false;
      }
    },
    [refresh],
  );

  const onSuite = (r: NonNullable<CmdResponse["suite"]>) => {
    setStamp({
      sha: r.evidenceSha,
      runId: r.runId,
      pass: `${r.passed}/${r.results.length}`,
    });
    setStampIn(false);
    requestAnimationFrame(() => setStampIn(true));
    setTimeout(() => setStampIn(false), 6500);
    setTimeout(() => setStamp(null), 7200);
    setTab("log");
  };

  if (!data) {
    return (
      <div className="rack flex min-h-[320px] flex-col items-center justify-center gap-3 p-10">
        <span className="led led-on" />
        <p className="kicker text-[#9aa0a6]">HypeOrbit servisi baslatiliyor...</p>
        <p className="font-mono text-[11px] text-[#5f656b]">
          /api/state · broker · sentinel · queue_manager
        </p>
      </div>
    );
  }

  const stopped = data.state.killSwitch === "STOPPED";

  return (
    <div className="relative">
      {/* rack uzerlik */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0a0b0c] bg-[#101215] px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <span className={`led ${stopped ? "led-fail" : "led-on"}`} />
          <span className="kicker text-[#cfc7b6]">HypeOrbit / Komuta Konsolu</span>
          <span className="hidden font-mono text-[11px] text-[#5f656b] sm:inline">
            MONSTER · {new Date(data.serverTime).toLocaleTimeString("tr-TR", { hour12: false })}
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px]">
          <span className="text-[#7d838a]">
            gamer{" "}
            <span className={data.state.gamerOnline ? "text-[#56b173]" : "text-[#e05a3c]"}>
              {data.state.gamerOnline ? "ONLINE" : "OFFLINE"}
            </span>
          </span>
          <span className="text-[#7d838a]">
            mod <span className="text-signal">{data.state.gamerMode}</span>
          </span>
          <span className="text-[#7d838a]">
            agac <span className="text-signal">{data.treeCount}</span>
          </span>
        </div>
      </div>

      {/* sekmeler */}
      <div className="flex flex-wrap gap-px border-b border-[#0a0b0c] bg-[#0b0d0f]">
        {TABS.map((t) => {
          const active = tab === t.id;
          const badge =
            t.id === "onay"
              ? data.approvals.filter((a) => a.status === "WAITING").length
              : t.id === "gamer"
                ? data.jobs.filter((j) => j.stage === "QUEUED").length
                : t.id === "log"
                  ? data.tests.filter((x) => x.status === "PASS").length || 0
                  : 0;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`group flex flex-1 items-center justify-center gap-2 px-3 py-3.5 transition-colors ${
                active
                  ? "bg-[#212428] text-[#ece5d8]"
                  : "text-[#7d838a] hover:bg-[#16181b] hover:text-[#c9c2b6]"
              }`}
            >
              <span
                className={`kicker ${active ? "text-signal" : "text-[#5f656b]"}`}
              >
                [{t.n}]
              </span>
              <span className="font-display text-[12px] font-600 uppercase tracking-[0.06em] md:text-[13px]">
                {t.label}
              </span>
              {badge > 0 && (
                <span className="chip border-signal px-1.5 py-0.5 text-signal">
                  {badge}
                </span>
              )}
              <span
                className={`hidden h-3 w-px md:block ${active ? "bg-signal" : "bg-transparent"}`}
              />
            </button>
          );
        })}
      </div>

      {/* bildirim seridi */}
      <div
        className={`flex min-h-[38px] items-center gap-3 border-b border-[#0a0b0c] px-4 py-2 font-mono text-[11px] transition-colors md:px-6 ${
          toast
            ? toast.tone === "ok"
              ? "bg-[#12211a] text-[#7fd39b]"
              : "bg-[#2a1512] text-[#f0a491]"
            : "bg-[#0e1012] text-[#5f656b]"
        }`}
      >
        <span
          className={`led ${toast ? (toast.tone === "ok" ? "led-pass" : "led-fail") : "led-off"}`}
        />
        <span className="truncate">
          {toast
            ? toast.text
            : stopped
              ? "STOP aktif: otonom islemler durduruldu. Kontrollu devam icin Log/Kanit ekranini kullanin."
              : "Sistem ARMED · tum yazma islemleri Broker uzerinden · audit zinciri dogrulaniyor"}
        </span>
        {busy && <span className="ml-auto animate-pulse text-signal">ISLEM...</span>}
      </div>

      {/* ekran */}
      <div className="relative bg-[#16181b] p-4 md:p-6">
        {tab === "gorev" && <TaskScreen data={data} cmd={cmd} busy={busy} />}
        {tab === "onay" && <ApprovalScreen data={data} cmd={cmd} busy={busy} />}
        {tab === "gamer" && <GamerScreen data={data} cmd={cmd} busy={busy} />}
        {tab === "log" && (
          <ProofScreen data={data} cmd={cmd} busy={busy} onSuite={onSuite} />
        )}

        {/* KANIT KASESI - sanal test paketi gectiginde duser */}
        {stamp && (
          <div
            className={`pointer-events-none absolute right-4 top-4 z-20 transition-all duration-500 ease-out md:right-10 md:top-8 ${
              stampIn
                ? "translate-y-0 rotate-[-7deg] opacity-100"
                : "-translate-y-4 rotate-[-7deg] opacity-0"
            }`}
          >
            <div className="border-[3px] border-double border-[#e0a44a] bg-[#16181b]/92 px-5 py-3 shadow-[0_0_36px_-8px_rgba(217,138,31,0.7)]">
              <div className="kicker text-[#e0a44a]">Sanal Dogrulama - Gecti</div>
              <div className="display mt-1 text-[30px] leading-none text-[#f1ede3] md:text-[38px]">
                {stamp.pass} PASS
              </div>
              <div className="mt-1.5 font-mono text-[10px] text-[#9aa0a6]">
                {stamp.runId}
              </div>
              <div className="mt-1 max-w-[280px] break-all font-mono text-[10px] text-[#e0a44a]">
                sha256: {stamp.sha}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
