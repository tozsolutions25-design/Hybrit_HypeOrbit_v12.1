"use client";

import { useEffect, useRef, useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */

export const PALETTE: Record<string, { from: string; to: string; text: string; ring: string; glow: string; soft: string }> = {
  "BIRIM-01": { from: "#818cf8", to: "#c084fc", text: "#c7d2fe", ring: "#818cf8", glow: "rgba(129,140,248,.55)", soft: "rgba(129,140,248,.14)" },
  "BIRIM-02": { from: "#38bdf8", to: "#22d3ee", text: "#bae6fd", ring: "#38bdf8", glow: "rgba(56,189,248,.5)", soft: "rgba(56,189,248,.13)" },
  "BIRIM-03": { from: "#34d399", to: "#a3e635", text: "#bbf7d0", ring: "#34d399", glow: "rgba(52,211,153,.5)", soft: "rgba(52,211,153,.13)" },
  "BIRIM-04": { from: "#fbbf24", to: "#fb923c", text: "#fde68a", ring: "#fbbf24", glow: "rgba(251,191,36,.5)", soft: "rgba(251,191,36,.13)" },
  "BIRIM-05": { from: "#f472b6", to: "#fb7185", text: "#fbcfe8", ring: "#f472b6", glow: "rgba(244,114,182,.5)", soft: "rgba(244,114,182,.13)" },
  "BIRIM-06": { from: "#2dd4bf", to: "#60a5fa", text: "#99f6e4", ring: "#2dd4bf", glow: "rgba(45,212,191,.5)", soft: "rgba(45,212,191,.13)" },
};
export const pal = (id: string) => PALETTE[id] ?? PALETTE["BIRIM-01"];

const STATE_STYLE: Record<string, string> = {
  ONAY_BEKLIYOR: "border-amber-400/35 bg-amber-400/12 text-amber-200",
  CALISIYOR: "border-violet-400/35 bg-violet-400/12 text-violet-200",
  AKTIF: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
  BOS: "border-slate-400/25 bg-slate-400/10 text-slate-300",
  PASS: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
  FAIL: "border-rose-400/35 bg-rose-400/12 text-rose-200",
  OK: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
  UYARI: "border-amber-400/35 bg-amber-400/12 text-amber-200",
  DOGRULANAMADI: "border-slate-400/25 bg-slate-400/10 text-slate-300",
  EKSIK_BILGI: "border-orange-400/35 bg-orange-400/12 text-orange-200",
  DOGRULANDI: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
  UYUSMUYOR: "border-rose-400/35 bg-rose-400/12 text-rose-200",
  GRAFTA_YOK: "border-slate-400/25 bg-slate-400/10 text-slate-300",
  PENDING: "border-amber-400/35 bg-amber-400/12 text-amber-200",
  APPROVED: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
  QUEUED: "border-sky-400/35 bg-sky-400/12 text-sky-200",
  QUEUED_GPU: "border-sky-400/35 bg-sky-400/12 text-sky-200",
  READY_TO_START: "border-amber-400/35 bg-amber-400/12 text-amber-200",
  RUNNING: "border-violet-400/35 bg-violet-400/12 text-violet-200",
  DONE: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
  COMPLETED: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
  APPLIED: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
  WAITING_APPROVAL: "border-amber-400/35 bg-amber-400/12 text-amber-200",
  FAILED: "border-rose-400/35 bg-rose-400/12 text-rose-200",
  REJECTED: "border-rose-400/35 bg-rose-400/12 text-rose-200",
  CANCELLED: "border-rose-400/35 bg-rose-400/12 text-rose-200",
  QUARANTINED: "border-rose-400/35 bg-rose-400/12 text-rose-200",
  VAULT_ADAY: "border-sky-400/35 bg-sky-400/12 text-sky-200",
  SKILL_ADAY: "border-fuchsia-400/35 bg-fuchsia-400/12 text-fuchsia-200",
  NOT: "border-slate-400/25 bg-slate-400/10 text-slate-300",
  OPEN: "border-amber-400/35 bg-amber-400/12 text-amber-200",
  LIVE: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
  OUTPUT: "border-indigo-400/35 bg-indigo-400/12 text-indigo-200",
  HIGHRES_PROMOTION: "border-fuchsia-400/35 bg-fuchsia-400/12 text-fuchsia-200",
  OPENCODE_PROMOTION: "border-teal-400/35 bg-teal-400/12 text-teal-200",
  VAULT: "border-sky-400/35 bg-sky-400/12 text-sky-200",
  SKILL: "border-fuchsia-400/35 bg-fuchsia-400/12 text-fuchsia-200",
};

export function Pill({ v, className = "" }: { v: string; className?: string }) {
  return <span className={`ho-chip ${STATE_STYLE[v] ?? "border-white/15 bg-white/8 text-slate-300"} ${className}`}>{v.replaceAll("_", " ")}</span>;
}

export function Card({ children, className = "", delay = 0, glow }: { children: React.ReactNode; className?: string; delay?: number; glow?: string }) {
  return (
    <section className={`ho-card ho-rise p-4 ${className}`} style={{ animationDelay: `${delay}ms`, ...(glow ? { boxShadow: `0 0 0 1px ${glow}22, 0 18px 50px -34px ${glow}` } : {}) }}>
      {children}
    </section>
  );
}

export function SectionTitle({ children, right, sub }: { children: React.ReactNode; right?: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-[13px] font-semibold tracking-[0.14em] text-slate-300 uppercase">{children}</h2>
        {sub && <p className="mt-0.5 text-[11px] text-slate-500">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function useCountUp(value: number, ms = 900) {
  const [n, setN] = useState(0);
  const ref = useRef(value);
  useEffect(() => {
    const from = ref.current;
    ref.current = value;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return n;
}

export function Num({ v, suffix = "", className = "" }: { v: number; suffix?: string; className?: string }) {
  const n = useCountUp(v);
  return (
    <span className={`tabular ${className}`}>
      {n}
      {suffix}
    </span>
  );
}

export function Ring({ value, size = 74, stroke = 7, color, track = "rgba(255,255,255,.08)", children }: { value: number; size?: number; stroke?: number; color: string; track?: string; children?: React.ReactNode }) {
  const [p, setP] = useState(0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  useEffect(() => {
    const t = setTimeout(() => setP(Math.max(0, Math.min(100, value))), 120);
    return () => clearTimeout(t);
  }, [value]);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          className="ho-ring-progress"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * p) / 100}
          style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">{children}</div>
    </div>
  );
}

export function Spark({ data, color, w = 132, h = 34 }: { data: number[]; color: string; w?: number; h?: number }) {
  const max = Math.max(1, ...data);
  const step = data.length > 1 ? w / (data.length - 1) : w;
  const pts = data.map((v, i) => `${(i * step).toFixed(1)},${(h - 3 - (v / max) * (h - 8)).toFixed(1)}`);
  const area = `0,${h} ${pts.join(" ")} ${w},${h}`;
  return (
    <svg className="ho-spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.32" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#sg-${color.replace("#", "")})`} />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
      {data.length > 0 && <circle cx={w} cy={Number(pts.at(-1)!.split(",")[1])} r="2.2" fill={color} />}
    </svg>
  );
}

const ICONS: Record<string, string> = {
  "BIRIM-01": "M4 5h16v11H8l-4 4V5z",
  "BIRIM-02": "M12 3l9 5-9 5-9-5 9-5zm-9 9l9 5 9-5",
  "BIRIM-03": "M4 19h16M6 19V9m6 10V5m6 14v-7",
  "BIRIM-04": "M11 4a7 7 0 105 12l5 5M11 4v14",
  "BIRIM-05": "M5 7h14v10H5zM9 7V5h6v2M9 17v2h6v-2",
  "BIRIM-06": "M12 3l8 4v5c0 5-4 8-8 9-4-1-8-4-8-9V7l8-4z",
};

export function UnitGlyph({ id, color, size = 18 }: { id: string; color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.95">
      <path d={ICONS[id] ?? ICONS["BIRIM-01"]} />
    </svg>
  );
}

export const fmtBytes = (b: number) => (b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`);
export const fmtTime = (iso?: string | null) => (iso ? new Date(iso).toLocaleString("tr-TR", { hour12: false }) : "-");
export const ago = (iso?: string | null) => {
  if (!iso) return "kayıt yok";
  const s = Math.round((Date.now() - Date.parse(iso)) / 1000);
  if (Number.isNaN(s)) return "-";
  if (s < 60) return `${s} sn önce`;
  if (s < 3600) return `${Math.round(s / 60)} dk önce`;
  if (s < 86400) return `${Math.round(s / 3600)} sa önce`;
  return `${Math.round(s / 86400)} gün önce`;
};
export const short = (h?: string | null) => (h ? h.slice(0, 12) + "…" : "-");

export type Ui = { st: any; run: (l: string, a: string, b?: unknown) => Promise<any>; busy: boolean; units: any; reloadUnits: () => void };

export const btn = "inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-white/25 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40";
export const btnPrimary = "inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-indigo-900/40 transition hover:from-indigo-400 hover:to-violet-400 disabled:cursor-not-allowed disabled:opacity-40";
export const btnDanger = "inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-red-500 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-rose-950/50 transition hover:from-rose-500 hover:to-red-400";
export const field = "w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-indigo-400/70 focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

export function Tabs({ items, value, onChange }: { items: { key: string; label: string; badge?: number }[]; value: string; onChange: (k: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-white/8 pb-2">
      {items.map((i) => {
        const on = value === i.key;
        return (
          <button key={i.key} onClick={() => onChange(i.key)} className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition ${on ? "text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"}`}>
            {on && <span className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-500/25 to-violet-500/20 ring-1 ring-indigo-400/40" />}
            <span className="relative flex items-center gap-1.5">
              {i.label}
              {i.badge ? <span className="rounded-full bg-amber-400 px-1.5 text-[10px] font-bold text-black">{i.badge}</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Stat({ label, value, hint, color = "#818cf8", delay = 0 }: { label: string; value: number; hint?: string; color?: string; delay?: number }) {
  return (
    <div className="ho-card ho-rise px-3 py-2.5" style={{ animationDelay: `${delay}ms` }}>
      <div className="text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <Num v={value} className="text-xl font-bold" />
        <span className="h-1 w-8 rounded-full" style={{ background: color, boxShadow: `0 0 12px ${color}80` }} />
      </div>
      {hint && <div className="mt-0.5 truncate text-[10.5px] text-slate-500">{hint}</div>}
    </div>
  );
}
