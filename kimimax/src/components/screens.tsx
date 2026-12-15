"use client";

import { useState } from "react";
import type { ApprovalRow, CmdResponse, StateResponse, TaskRow } from "@/lib/apitypes";

/* ------------------------------------------------------------------ */
/* Yardimcilar                                                          */
/* ------------------------------------------------------------------ */

const STATUS_TONE: Record<string, string> = {
  QUEUED: "border-[#4a4f55] text-[#9aa0a6]",
  ROUTED: "border-[#4a4f55] text-[#9aa0a6]",
  DRAFT_READY: "border-signal text-signal",
  WAITING_APPROVAL: "border-signal text-signal",
  CLAIMED: "border-cool text-cool",
  DRAFT_LOWRES: "border-signal text-signal",
  FINAL_HIGHRES: "border-signal text-signal",
  DONE: "border-pass text-[#56b173]",
  COMPLETED: "border-pass text-[#56b173]",
  APPROVED: "border-pass text-[#56b173]",
  WAITING: "border-signal text-signal",
  REVISED: "border-cool text-cool",
  REJECTED: "border-stop text-[#e05a3c]",
  CANCELLED: "border-stop text-[#e05a3c]",
  BLOCKED: "border-stop text-[#e05a3c]",
};

function StageChip({ value }: { value: string }) {
  return (
    <span className={`chip ${STATUS_TONE[value] ?? "border-[#4a4f55] text-[#9aa0a6]"}`}>
      {value}
    </span>
  );
}

function timeOf(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("tr-TR", { hour12: false });
  } catch {
    return iso;
  }
}

function Panel({
  code,
  title,
  children,
}: {
  code: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center gap-3 border-b border-[#34383d] pb-3">
      <span className="kicker text-signal">[ {code} ]</span>
      <h3 className="font-display text-[15px] font-800 uppercase tracking-[-0.01em] text-[#ece5d8]">
        {title}
      </h3>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* EKRAN 1 - GOREV / EMIR                                              */
/* ------------------------------------------------------------------ */

export function TaskScreen({
  data,
  cmd,
  busy,
}: {
  data: StateResponse;
  cmd: (a: string, p?: Record<string, unknown>) => Promise<CmdResponse | null>;
  busy: boolean;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [kind, setKind] = useState<"TASK" | "MEDIA">("TASK");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const r = await cmd("create_task", { title, body, kind });
    if (r?.ok) {
      setTitle("");
      setBody("");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div className="bezel p-4">
        <Panel code="1" title="Yeni Emir">
          <span />
        </Panel>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="kicker mb-1.5 block text-[#8b9198]">Emir basligi</label>
            <input
              className="field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ornek: haftalik icerik ozeti"
            />
          </div>
          <div>
            <label className="kicker mb-1.5 block text-[#8b9198]">Talimat / baglam</label>
            <textarea
              className="field h-24 resize-none"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="HERMES bu metni parcalar ve birime dagitir"
            />
          </div>
          <div className="flex gap-2">
            {(["TASK", "MEDIA"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`btn flex-1 ${
                  kind === k ? "btn-amber" : "btn-ghost-dark"
                }`}
              >
                {k === "TASK" ? "Gorev" : "Medya / GPU"}
              </button>
            ))}
          </div>
          <button className="btn btn-amber w-full" disabled={busy || !title.trim()}>
            {busy ? "Gonderiliyor..." : "Emri Ver -> HERMES"}
          </button>
        </form>

        <div className="mt-5 border-t border-[#34383d] pt-4">
          <div className="kicker mb-2 text-[#8b9198]">Otomatik yonlendirme</div>
          <ul className="space-y-1.5 font-mono text-[11px] text-[#9aa0a6]">
            {Object.entries(data.units).map(([k, v]) => (
              <li key={k} className="flex gap-2">
                <span className="text-signal">{k}</span>
                <span className="text-[#7d838a]">{v.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bezel p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#34383d] pb-3">
          <div className="flex items-center gap-3">
            <span className="kicker text-signal">[ EMIR DEFTERI ]</span>
            <span className="font-mono text-[11px] text-[#7d838a]">
              {data.tasks.length} kayit
            </span>
          </div>
          <span className="kicker text-[#7d838a]">son 25</span>
        </div>

        {data.tasks.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <span className="led led-off" />
            <p className="font-mono text-[12px] text-[#7d838a]">
              Henuz emir yok. Soldan ilk emri verin.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#2a2e33]">
            {data.tasks.map((t: TaskRow) => (
              <li key={t.id} className="flex flex-wrap items-start gap-3 py-3">
                <span
                  className={`led mt-1.5 ${
                    t.status === "COMPLETED"
                      ? "led-pass"
                      : t.status === "WAITING_APPROVAL"
                        ? "led-on"
                        : t.status === "CANCELLED"
                          ? "led-fail"
                          : "led-off"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-signal">{t.ref}</span>
                    <span className="chip border-[#4a4f55] text-[#9aa0a6]">
                      {t.kind}
                    </span>
                    {t.unit && (
                      <span className="chip border-cool text-cool">{t.unit}</span>
                    )}
                  </div>
                  <p className="mt-1 truncate font-display text-[14px] text-[#ece5d8]">
                    {t.title}
                  </p>
                  {t.body && (
                    <p className="mt-0.5 truncate font-mono text-[11px] text-[#7d838a]">
                      {t.body}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StageChip value={t.status} />
                  <span className="font-mono text-[10px] text-[#6d7178]">
                    {timeOf(t.updatedAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* EKRAN 2 - ONAY KUYRUGU                                              */
/* ------------------------------------------------------------------ */

export function ApprovalScreen({
  data,
  cmd,
  busy,
}: {
  data: StateResponse;
  cmd: (a: string, p?: Record<string, unknown>) => Promise<CmdResponse | null>;
  busy: boolean;
}) {
  const waiting = data.approvals.filter((a) => a.status === "WAITING");
  const decided = data.approvals.filter((a) => a.status !== "WAITING");

  const act = (ref: string, decision: "APPROVE" | "REVISE" | "REJECT") =>
    cmd("decide", { ref, decision });

  const Card = ({ a }: { a: ApprovalRow }) => {
    const isHighres = a.type === "HIGHRES_PROMOTION";
    const isVault = a.type === "VAULT_ENTRY";
    const payload = (a.payload ?? {}) as Record<string, string>;
    return (
      <li className="bezel p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`chip ${
                  isHighres
                    ? "border-signal text-signal"
                    : isVault
                      ? "border-cool text-cool"
                      : "border-[#4a4f55] text-[#9aa0a6]"
                }`}
              >
                {a.type}
              </span>
              <span className="font-mono text-[11px] text-signal">{a.ref}</span>
              {a.jobRef && (
                <span className="font-mono text-[11px] text-[#7d838a]">
                  is: {a.jobRef}
                </span>
              )}
            </div>
            <p className="mt-2 font-display text-[15px] font-600 text-[#ece5d8]">
              {a.title}
            </p>
            <div className="mt-2 space-y-1 font-mono text-[11px] text-[#7d838a]">
              {a.previewPath && (
                <p className="truncate">
                  <span className="text-[#5f656b]">onizleme: </span>
                  {a.previewPath}
                </p>
              )}
              {a.lockHash && (
                <p className="break-all text-signal">
                  param_lock: {a.lockHash}
                </p>
              )}
              {payload.draftHash && (
                <p className="break-all">draft sha256: {payload.draftHash}</p>
              )}
              {payload.noteSha && (
                <p className="break-all">not sha256: {payload.noteSha}</p>
              )}
              {payload.resolution && <p>cozunurluk: {payload.resolution}</p>}
            </div>
          </div>
          <StageChip value={a.status} />
        </div>

        {a.status === "WAITING" ? (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-[#2a2e33] pt-3">
            <button
              className="btn btn-pass"
              disabled={busy}
              onClick={() => act(a.ref, "APPROVE")}
            >
              {isHighres ? "Approve_Highres" : isVault ? "Onay_Vault" : "Onayla"}
            </button>
            <button
              className="btn btn-ghost-dark"
              disabled={busy}
              onClick={() => act(a.ref, "REVISE")}
            >
              Revize Et
            </button>
            <button
              className="btn btn-stop"
              disabled={busy}
              onClick={() => act(a.ref, "REJECT")}
            >
              Reddet
            </button>
          </div>
        ) : (
          <div className="mt-4 border-t border-[#2a2e33] pt-3 font-mono text-[11px] text-[#7d838a]">
            karar: {a.decisionNote ?? "-"}
            {a.decidedAt && `  |  ${timeOf(a.decidedAt)}`}
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <div className="mb-4 flex items-center gap-3 border-b border-[#34383d] pb-3">
          <span className="led led-on" />
          <span className="kicker text-signal">[ BEKLEYEN ONAY ]</span>
          <span className="font-mono text-[11px] text-[#7d838a]">
            {waiting.length}
          </span>
        </div>
        {waiting.length === 0 ? (
          <div className="bezel flex flex-col items-center gap-2 px-6 py-14 text-center">
            <span className="led led-off" />
            <p className="font-mono text-[12px] text-[#7d838a]">
              Onay kuyrugu bos.
            </p>
            <p className="font-mono text-[11px] text-[#5f656b]">
              DRAFT_LOWRES uretilince HIGHRES_PROMOTION kartlari burada belirir.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {waiting.map((a) => (
              <Card key={a.id} a={a} />
            ))}
          </ul>
        )}
      </div>

      <div>
        <div className="mb-4 flex items-center gap-3 border-b border-[#34383d] pb-3">
          <span className="led led-pass" />
          <span className="kicker text-[#8b9198]">[ KARAR DEFTERI ]</span>
          <span className="font-mono text-[11px] text-[#7d838a]">
            {decided.length}
          </span>
        </div>
        {decided.length === 0 ? (
          <div className="bezel flex flex-col items-center gap-2 px-6 py-14 text-center">
            <p className="font-mono text-[12px] text-[#7d838a]">
              Henuz karar verilmedi.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {decided.map((a) => (
              <Card key={a.id} a={a} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* EKRAN 3 - GAMER & KUYRUK                                            */
/* ------------------------------------------------------------------ */

export function GamerScreen({
  data,
  cmd,
  busy,
}: {
  data: StateResponse;
  cmd: (a: string, p?: Record<string, unknown>) => Promise<CmdResponse | null>;
  busy: boolean;
}) {
  const s = data.state;
  const queued = data.jobs.filter((j) => j.stage === "QUEUED").length;

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden bezel">
        <img
          src="images/gpu-station.jpg"
          alt="TOZ-GAMER GPU uretim istasyonu"
          className="h-40 w-full object-cover object-center opacity-70 md:h-52"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0d0f] via-[#0b0d0f]/70 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center gap-1 p-5">
          <span className="kicker text-signal">[ BIRIM-05 / E:\LOCAL ]</span>
          <h3 className="display text-[26px] text-[#ece5d8] md:text-[34px]">
            TOZ-GAMER
          </h3>
          <p className="font-mono text-[11px] text-[#9aa0a6]">
            worker_agent · comfyui · ollama · gpu_work
          </p>
        </div>
        <div className="absolute right-5 top-5 flex items-center gap-2">
          <span className={`led ${s.gamerOnline ? "led-pass" : "led-fail"}`} />
          <span className="kicker text-[#ece5d8]">
            {s.gamerOnline ? "ONLINE" : "OFFLINE"}
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="bezel p-4">
          <div className="kicker mb-3 text-[#8b9198]">Cihaz durumu</div>
          <div className="flex gap-2">
            <button
              className={`btn flex-1 ${s.gamerOnline ? "btn-ghost-dark" : "btn-pass"}`}
              disabled={busy}
              onClick={() => cmd("gamer", { online: true })}
            >
              Ac
            </button>
            <button
              className={`btn flex-1 ${s.gamerOnline ? "btn-stop" : "btn-ghost-dark"}`}
              disabled={busy}
              onClick={() => cmd("gamer", { online: false })}
            >
              Kapat
            </button>
          </div>
          <p className="mt-3 font-mono text-[11px] text-[#7d838a]">
            heartbeat:{" "}
            <span className="text-[#9aa0a6]">
              {s.gamerHeartbeat ? timeOf(s.gamerHeartbeat) : "yok"}
            </span>
          </p>
        </div>

        <div className="bezel p-4">
          <div className="kicker mb-3 text-[#8b9198]">Kuyruk modu</div>
          <div className="flex gap-2">
            {(["auto_pull", "manual_release"] as const).map((m) => (
              <button
                key={m}
                className={`btn flex-1 ${
                  s.gamerMode === m ? "btn-amber" : "btn-ghost-dark"
                }`}
                disabled={busy}
                onClick={() => cmd("gamer", { mode: m, online: s.gamerOnline })}
              >
                {m === "auto_pull" ? "Auto_Pull" : "Manual_Release"}
              </button>
            ))}
          </div>
          <p className="mt-3 font-mono text-[11px] text-[#7d838a]">
            {s.gamerMode === "auto_pull"
              ? "Gamer acilinca siradaki isi otomatik ceker."
              : "Is 'Baslatmaya Hazir' bekler, dashboard'dan baslatilir."}
          </p>
        </div>

        <div className="bezel p-4">
          <div className="kicker mb-3 text-[#8b9198]">Kuyruk durumu</div>
          <div className="flex items-end gap-4">
            <span className="display text-[40px] leading-none text-signal">
              {queued}
            </span>
            <span className="mb-1.5 font-mono text-[11px] text-[#7d838a]">
              QUEUED is
              <br />
              {data.jobs.length} toplam kayit
            </span>
          </div>
          <button
            className="btn btn-ghost-dark mt-3 w-full"
            disabled={busy}
            onClick={() => cmd("pull")}
          >
            Kuyruğu Tara / Heartbeat
          </button>
        </div>
      </div>

      <div className="bezel p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#34383d] pb-3">
          <span className="kicker text-signal">[ IS KUYRUGU ]</span>
          <span className="font-mono text-[11px] text-[#7d838a]">
            QUEUED → CLAIMED → DRAFT_LOWRES → WAITING_APPROVAL → FINAL_HIGHRES → DONE
          </span>
        </div>
        {data.jobs.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="led led-off" />
            <p className="font-mono text-[12px] text-[#7d838a]">
              Kuyrukta is yok. Emir ekranindan "Medya / GPU" isi acin.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="ledger min-w-[760px]">
              <thead>
                <tr className="[&>th]:text-[#8b9198] [&>th]:border-b-[#34383d]">
                  <th>Is</th>
                  <th>Baslik</th>
                  <th>Asama</th>
                  <th>Mod</th>
                  <th>Kilit / Hash</th>
                  <th>Islem</th>
                </tr>
              </thead>
              <tbody className="text-[#c9c2b6]">
                {data.jobs.map((j) => (
                  <tr key={j.id} className="[&>td]:border-b-[#2a2e33]">
                    <td className="text-signal">{j.ref}</td>
                    <td className="max-w-[220px] truncate">{j.title}</td>
                    <td>
                      <StageChip value={j.stage} />
                    </td>
                    <td className="text-[#7d838a]">{j.mode}</td>
                    <td className="max-w-[240px] break-all text-[10px] text-[#7d838a]">
                      <span className="text-signal">
                        {(j.lockHash ?? "-").slice(0, 18)}
                      </span>
                      {j.draftHash && (
                        <>
                          <br />
                          draft {(j.draftHash ?? "").slice(0, 18)}
                        </>
                      )}
                      {j.finalHash && (
                        <>
                          <br />
                          final {(j.finalHash ?? "").slice(0, 18)}
                        </>
                      )}
                    </td>
                    <td>
                      {j.stage === "QUEUED" ? (
                        <button
                          className="btn btn-amber px-2 py-1"
                          disabled={busy}
                          onClick={() => cmd("release", { ref: j.ref })}
                        >
                          Baslat
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#5f656b]">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* EKRAN 4 - LOG / KANIT                                               */
/* ------------------------------------------------------------------ */

export function ProofScreen({
  data,
  cmd,
  busy,
  onSuite,
}: {
  data: StateResponse;
  cmd: (a: string, p?: Record<string, unknown>) => Promise<CmdResponse | null>;
  busy: boolean;
  onSuite: (r: NonNullable<CmdResponse["suite"]>) => void;
}) {
  const stopped = data.state.killSwitch === "STOPPED";
  const run = async () => {
    const r = await cmd("run_tests");
    if (r?.suite) onSuite(r.suite);
  };

  const passed = data.tests.filter((t) => t.status === "PASS").length;

  return (
    <div className="space-y-5">
      {/* kontrol seridi */}
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className={`bezel p-4 ${stopped ? "ring-1 ring-stop" : ""}`}>
          <div className="mb-3 flex items-center gap-3">
            <span className={`led ${stopped ? "led-fail" : "led-pass"}`} />
            <span className="kicker text-[#8b9198]">Sentinel / kill-switch</span>
          </div>
          <div className="flex gap-2">
            <button
              className={`btn flex-1 ${stopped ? "btn-ghost-dark" : "btn-stop"}`}
              disabled={busy || stopped}
              onClick={() => cmd("stop")}
            >
              STOP - Acil Durdur
            </button>
            <button
              className={`btn flex-1 ${stopped ? "btn-pass" : "btn-ghost-dark"}`}
              disabled={busy || !stopped}
              onClick={() => cmd("resume")}
            >
              Kontrollu Devam
            </button>
          </div>
          <p className="mt-3 font-mono text-[11px] text-[#7d838a]">
            durum:{" "}
            <span className={stopped ? "text-[#e05a3c]" : "text-[#56b173]"}>
              {data.state.killSwitch}
            </span>{" "}
            · audit zinciri:{" "}
            <span className="break-all text-signal">
              {data.auditSha ? data.auditSha.slice(0, 16) + "..." : "-"}
            </span>
          </p>
        </div>

        <div className="bezel p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="kicker text-[#8b9198]">Sanal simulasyon paketi</span>
            <span className="font-mono text-[11px] text-[#7d838a]">
              {data.lastRunId ?? "kosulmadi"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn btn-amber" disabled={busy} onClick={run}>
              {busy ? "Kosuluyor..." : "Sanal Test Paketini Calistir"}
            </button>
            <span className="font-mono text-[11px] text-[#7d838a]">
              {data.tests.length
                ? `${passed}/${data.tests.length} PASS`
                : "V-TEST-01 .. V-TEST-07"}
            </span>
          </div>
          <p className="mt-3 font-mono text-[11px] text-[#7d838a]">
            Sonuc: sandbox/08_ARSIV_KANIT/KANIT_SANAL_SIMULASYON_V11.txt
          </p>
        </div>
      </div>

      {/* test sonuclari */}
      <div className="bezel p-4">
        <div className="mb-4 flex items-center gap-3 border-b border-[#34383d] pb-3">
          <span className="kicker text-signal">[ V-TEST SONUCLARI ]</span>
        </div>
        {data.tests.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="led led-off" />
            <p className="font-mono text-[12px] text-[#7d838a]">
              Sanal test paketi henuz calistirilmadi.
            </p>
            <p className="max-w-md font-mono text-[11px] text-[#5f656b]">
              ADIM 0.2 zorunlu dongu: 7 senaryo izole sandbox ortaminda calisir,
              ciktisi SHA-256 ile KANIT dosyasina yazilir.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {data.tests.map((t) => (
              <li key={t.id} className="border-b border-[#2a2e33] pb-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`led ${
                      t.status === "PASS" ? "led-pass" : "led-fail"
                    }`}
                  />
                  <span className="font-mono text-[12px] font-600 text-signal">
                    {t.code}
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] text-[#c9c2b6]">
                    {t.name}
                  </span>
                  <span
                    className={`chip ${
                      t.status === "PASS"
                        ? "border-pass text-[#56b173]"
                        : "border-stop text-[#e05a3c]"
                    }`}
                  >
                    {t.status}
                  </span>
                  <span className="font-mono text-[11px] text-[#7d838a]">
                    {t.durationMs} ms
                  </span>
                </div>
                <details className="mt-2">
                  <summary className="kicker cursor-pointer text-[#5f656b] hover:text-signal">
                    cikti / kanit satirlari
                  </summary>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words bg-[#0b0d0f] p-3 font-mono text-[11px] leading-relaxed text-[#9aa0a6]">
                    {(t.detail ?? []).join("\n")}
                    {"\n"}
                    sha256: {t.sha}
                  </pre>
                </details>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* kanit defteri */}
      <div className="bezel p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#34383d] pb-3">
          <span className="kicker text-signal">[ KANIT DEFTERI / SHA-256 ]</span>
          <span className="font-mono text-[11px] text-[#7d838a]">
            {data.evidence.length} dosya
          </span>
        </div>
        {data.evidence.length === 0 ? (
          <p className="py-8 text-center font-mono text-[12px] text-[#7d838a]">
            Kanit dosyasi yok - test paketini calistirin.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="ledger min-w-[720px]">
              <thead>
                <tr className="[&>th]:text-[#8b9198] [&>th]:border-b-[#34383d]">
                  <th>Dosya</th>
                  <th>Bayt</th>
                  <th>Zaman</th>
                  <th>SHA-256</th>
                </tr>
              </thead>
              <tbody className="text-[#c9c2b6]">
                {data.evidence.map((e) => (
                  <tr key={e.rel} className="[&>td]:border-b-[#2a2e33]">
                    <td className="text-signal">{e.name}</td>
                    <td>{e.bytes}</td>
                    <td className="text-[#7d838a]">
                      {new Date(e.mtime).toLocaleString("tr-TR", { hour12: false })}
                    </td>
                    <td className="max-w-[320px] break-all text-[10px] text-[#9aa0a6]">
                      {e.sha}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="bezel p-4">
          <div className="mb-3 flex items-center gap-3 border-b border-[#34383d] pb-3">
            <span className="kicker text-signal">[ AUDIT.JSONL - SON KAYITLAR ]</span>
          </div>
          <ul className="max-h-72 space-y-1.5 overflow-y-auto font-mono text-[11px]">
            {data.audit.length === 0 && (
              <li className="text-[#7d838a]">Kayit yok.</li>
            )}
            {data.audit.map((a) => (
              <li key={a.id} className="border-b border-[#23262a] pb-1.5">
                <div className="flex flex-wrap gap-2">
                  <span className="text-[#5f656b]">{timeOf(a.ts)}</span>
                  <span className="text-signal">{a.action}</span>
                  <span className="text-[#c9c2b6]">{a.target}</span>
                </div>
                <div className="text-[#7d838a]">
                  {a.actor} · {a.detail}
                </div>
                <div className="break-all text-[10px] text-[#4f545a]">
                  prev={a.prev.slice(0, 16)}… sha={a.sha.slice(0, 24)}…
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="bezel p-4">
          <div className="mb-3 flex items-center gap-3 border-b border-[#34383d] pb-3">
            <span className="kicker text-signal">[ KARANTINA ]</span>
            <span className="font-mono text-[11px] text-[#7d838a]">
              {data.quarantine.length}
            </span>
          </div>
          {data.quarantine.length === 0 ? (
            <p className="py-8 text-center font-mono text-[12px] text-[#7d838a]">
              Karantinada kayit yok.
            </p>
          ) : (
            <ul className="space-y-3">
              {data.quarantine.map((q) => (
                <li key={q.id} className="border-b border-[#23262a] pb-2">
                  <div className="flex items-center gap-2">
                    <span className="led led-fail" />
                    <span className="font-mono text-[11px] text-[#e05a3c]">
                      {q.ref}
                    </span>
                    <span className="font-mono text-[11px] text-[#c9c2b6]">
                      {q.filename}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-signal">
                    {q.reason}
                  </p>
                  <pre className="mt-1 max-h-24 overflow-y-auto whitespace-pre-wrap break-words font-mono text-[10px] text-[#7d838a]">
                    {q.excerpt}
                  </pre>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
