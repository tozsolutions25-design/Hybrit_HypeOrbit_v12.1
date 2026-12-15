"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { A2_CATEGORIES } from "@/lib/enums";

type Approval = {
  id: number;
  code: string;
  category: string;
  title: string;
  detail: string;
  requester: string;
  gate: string;
  state: string;
  risk: string;
  decidedBy: string | null;
  taskCode?: string | null;
};

const GATE_LABEL: Record<string, string> = {
  HERMES_ON_ONAY: "1. KAPI — HERMES Ön Onayı",
  OZKAN_FINAL: "2. KAPI — OZKAN Final Onayı",
  BIRIM05_TEKNIK: "3. KONTROL — BIRIM-05 Teknik",
};

const STATE_COLOR: Record<string, string> = {
  BEKLIYOR: "#5B9CF8",
  ONAYLANDI: "#34D399",
  RED: "#F0794A",
  DURDURULDU: "#F2A93B",
};

/**
 * A2 onay merkezi — analog onay kolu.
 * Kol ONAY konumuna çevrilince amber lamba yanar ve denetim kaydı düşer.
 */
export function ApprovalGate({ rows }: { rows: Approval[] }) {
  const router = useRouter();
  const [actor, setActor] = useState("OZKAN");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function decide(row: Approval, decision: "ONAY" | "RED" | "DUR") {
    setBusy(row.code);
    try {
      const res = await fetch(`/api/approvals/${row.code}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, actor }),
      });
      const data = await res.json();
      setToast(
        res.ok
          ? `${row.code} → ${decision} (${actor}) kaydedildi`
          : `HATA: ${data.detail ?? data.error}`,
      );
      router.refresh();
      setTimeout(() => setToast(null), 3200);
    } finally {
      setBusy(null);
    }
  }

  const open = rows.filter((r) => r.state === "BEKLIYOR").length;
  const held = rows.filter((r) => r.state === "DURDURULDU").length;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 border-b border-line px-4 py-3">
        <span className="label">
          BROKER GATE-STATUS · BEKLİYOR {open} · DURDURULDU {held}
        </span>
        <label className="ml-auto flex items-center gap-2">
          <span className="label">KARAR MAKAMI</span>
          <select
            value={actor}
            onChange={(e) => setActor(e.target.value)}
            className="rounded-sm px-2 py-1 font-mono text-[11px]"
          >
            <option value="OZKAN">OZKAN (A2)</option>
            <option value="HERMES">HERMES (A1)</option>
            <option value="BIRIM-05">BIRIM-05 (SENTINEL)</option>
          </select>
        </label>
      </div>

      {toast && (
        <div className="border-b border-teal/40 bg-teal/10 px-4 py-2 font-mono text-[11px] tracking-wide text-teal">
          {toast}
        </div>
      )}

      <ul className="divide-y divide-line">
        {rows.map((r) => {
          const c = STATE_COLOR[r.state] ?? "#8A96A6";
          const leverOn = r.state === "ONAYLANDI";
          const leverDown = r.state === "DURDURULDU" || r.state === "RED";
          return (
            <li key={r.code} className="grid gap-4 px-4 py-4 lg:grid-cols-[1fr_220px]">
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-muted">
                    {r.code}
                  </span>
                  <span
                    className="rounded-sm border px-1.5 py-0.5 font-mono text-[9.5px] tracking-wider uppercase"
                    style={{ color: c, borderColor: `${c}55`, background: `${c}12` }}
                  >
                    {r.state}
                  </span>
                  <span className="label">{GATE_LABEL[r.gate] ?? r.gate}</span>
                  {r.taskCode && (
                    <span className="font-mono text-[10px] text-muted">
                      ← {r.taskCode}
                    </span>
                  )}
                  <span
                    className="ml-auto font-mono text-[10px] tracking-wider uppercase"
                    style={{
                      color:
                        r.risk === "YUKSEK"
                          ? "#F0794A"
                          : r.risk === "ORTA"
                            ? "#F2A93B"
                            : "#8A96A6",
                    }}
                  >
                    RİSK {r.risk}
                  </span>
                </div>

                <h3 className="font-display text-[15px] tracking-tight text-text">
                  {r.title}
                </h3>
                <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-muted">
                  {r.detail}
                </p>
                <p className="mt-1.5 font-mono text-[10px] tracking-wide text-muted">
                  TALEP: {r.requester} · KATEGORİ: {r.category} ·{" "}
                  {r.decidedBy ? `KARAR: ${r.decidedBy}` : "KARAR YOK"}
                </p>
              </div>

              {/* --- Analog onay kolu --- */}
              <div className="flex items-center gap-3">
                <div
                  className="relative h-[74px] w-[54px] shrink-0 rounded-[6px] border border-line2 bg-[#0a0d12]"
                  aria-hidden="true"
                >
                  <div className="absolute inset-x-0 top-2 flex justify-center">
                    <i
                      className={`h-2 w-2 rounded-full transition-all duration-300 ${leverOn ? "bg-amber shadow-[0_0_10px_#F2A93B]" : "bg-[#2a3543]"}`}
                    />
                  </div>
                  <div
                    className="absolute left-1/2 top-4 h-8 w-[6px] origin-bottom rounded-full bg-gradient-to-b from-[#c9d2de] to-[#6b7787] transition-transform duration-300"
                    style={{
                      transform: `translateX(-50%) rotate(${leverOn ? -32 : leverDown ? 32 : 0}deg)`,
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-2 flex justify-center gap-2 font-mono text-[8px] tracking-wider text-muted">
                    <span className={leverOn ? "text-amber" : ""}>ON</span>
                    <span className={leverDown ? "text-u05" : ""}>OFF</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-1.5">
                  <button
                    type="button"
                    disabled={busy === r.code || r.state === "ONAYLANDI"}
                    onClick={() => decide(r, "ONAY")}
                    className="rounded-sm border border-teal/50 bg-teal/10 px-3 py-1.5 font-mono text-[11px] tracking-wider text-teal uppercase transition-colors hover:bg-teal/20 disabled:opacity-35"
                  >
                    Onay
                  </button>
                  <button
                    type="button"
                    disabled={busy === r.code || r.state === "RED"}
                    onClick={() => decide(r, "RED")}
                    className="rounded-sm border border-line2 px-3 py-1.5 font-mono text-[11px] tracking-wider text-muted uppercase transition-colors hover:border-u05/60 hover:text-u05 disabled:opacity-35"
                  >
                    Red
                  </button>
                  <button
                    type="button"
                    disabled={busy === r.code || r.state === "DURDURULDU"}
                    onClick={() => decide(r, "DUR")}
                    className="rounded-sm border border-amber/40 px-3 py-1.5 font-mono text-[11px] tracking-wider text-amber/90 uppercase transition-colors hover:bg-amber/10 disabled:opacity-35"
                  >
                    Durdur
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="border-t border-line px-4 py-3 font-mono text-[10px] leading-relaxed tracking-wide text-muted">
        BROKER KURALI: DURDURULDU kayıt yalnızca OZKAN (A2) kararıyla açılır —
        HERMES tek başına açamaz. A2 kapsamı:{" "}
        {A2_CATEGORIES.join(" · ")}.
      </p>
    </div>
  );
}
