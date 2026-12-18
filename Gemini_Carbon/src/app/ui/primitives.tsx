"use client";

import { useState, type ReactNode, type SyntheticEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, CheckCircle2, Copy, FileText, X, type LucideIcon } from "lucide-react";
import { backdropVariants, modalVariants, staggerItem, useAnimatedNumber } from "./motion";
import { BADGE_STYLES, STATUS_LABEL, UNIT_LABELS, fmtBytes, fmtDateTime, shortHash, unitTheme } from "./theme";

export const btnBase =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.08] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 cursor-pointer";

export const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-indigo-950/50 transition-all hover:bg-indigo-400 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 cursor-pointer";

export const btnDanger =
  "inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-rose-950/50 transition-all hover:bg-rose-500 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 cursor-pointer";

export const btnSuccess =
  "inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-emerald-950/50 transition-all hover:bg-emerald-500 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 cursor-pointer";

export const inputCls =
  "w-full rounded-lg border border-white/10 bg-[#070B12]/80 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 transition-colors focus:border-indigo-400/70 focus:bg-[#070B12] focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

export function Panel({
  title,
  subtitle,
  icon: Icon,
  right,
  children,
  className = "",
  bodyClassName = "",
}: {
  title?: string;
  subtitle?: string;
  icon?: LucideIcon;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`ho-panel rounded-2xl ${className}`}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-indigo-300">
                <Icon className="h-3.5 w-3.5" />
              </span>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-sm font-semibold tracking-tight text-slate-100 truncate">{title}</h2>
              {subtitle && <p className="text-[11px] text-slate-400 truncate">{subtitle}</p>}
            </div>
          </div>
          {right && <div className="flex items-center gap-2">{right}</div>}
        </div>
      )}
      <div className={bodyClassName || "p-5"}>{children}</div>
    </section>
  );
}

export function Badge({ value, label, dot }: { value: string; label?: string; dot?: boolean }) {
  const cls = BADGE_STYLES[value] ?? "bg-slate-500/12 text-slate-300 border-slate-500/25";
  const text = label ?? STATUS_LABEL[value] ?? value;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-medium tracking-wide whitespace-nowrap ${cls}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-90" />}
      {text}
    </span>
  );
}

export function PulseDot({ color = "emerald", active = true }: { color?: "emerald" | "amber" | "rose" | "sky" | "violet" | "slate"; active?: boolean }) {
  const map = {
    emerald: "bg-emerald-400",
    amber: "bg-amber-400",
    rose: "bg-rose-500",
    sky: "bg-sky-400",
    violet: "bg-violet-400",
    slate: "bg-slate-500",
  };
  return (
    <span className="relative inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center">
      {active && <span className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${map[color]}`} />}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${map[color]}`} />
    </span>
  );
}

export function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = "indigo",
  onClick,
  badge,
}: {
  label: string;
  value: number;
  sub: string;
  icon: LucideIcon;
  accent?: "indigo" | "amber" | "emerald" | "sky" | "orange" | "rose";
  onClick?: () => void;
  badge?: ReactNode;
}) {
  const animated = useAnimatedNumber(value);
  const tones = {
    indigo: "text-indigo-300 bg-indigo-500/10 border-indigo-500/20",
    amber: "text-amber-300 bg-amber-500/10 border-amber-500/20",
    emerald: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
    sky: "text-sky-300 bg-sky-500/10 border-sky-500/20",
    orange: "text-orange-300 bg-orange-500/10 border-orange-500/20",
    rose: "text-rose-300 bg-rose-500/10 border-rose-500/20",
  };
  return (
    <motion.button
      type="button"
      variants={staggerItem}
      whileHover={onClick ? { y: -2 } : undefined}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      onClick={onClick}
      className={`ho-panel ho-panel-interactive group relative overflow-hidden rounded-2xl p-4 text-left ${onClick ? "cursor-pointer" : "cursor-default"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${tones[accent]}`}>
          <Icon className="h-4 w-4" />
        </span>
        {badge}
      </div>
      <div className="mt-3 font-display text-3xl font-bold tracking-tight text-white tabular-nums">{animated}</div>
      <div className="mt-0.5 text-xs font-medium text-slate-300">{label}</div>
      <div className="mt-1 text-[11px] text-slate-500 truncate">{sub}</div>
    </motion.button>
  );
}

export function CopyHash({ hash, len = 10, className = "" }: { hash?: string | null; len?: number; className?: string }) {
  const [copied, setCopied] = useState(false);
  if (!hash || hash === "large") return <span className="font-mono text-[11px] text-slate-600">—</span>;
  const doCopy = (e: SyntheticEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(hash).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };
  return (
    <span
      role="button"
      tabIndex={0}
      title={`SHA-256 kopyala: ${hash}`}
      onClick={doCopy}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          doCopy(e);
        }
      }}
      className={`inline-flex items-center gap-1 rounded-md border border-white/[0.07] bg-black/30 px-1.5 py-0.5 font-mono text-[10.5px] text-slate-400 transition-colors hover:border-indigo-400/40 hover:text-indigo-200 cursor-pointer ${className}`}
    >
      <span>{shortHash(hash, len)}</span>
      {copied ? <Check className="h-2.5 w-2.5 text-emerald-400" /> : <Copy className="h-2.5 w-2.5 opacity-60" />}
    </span>
  );
}

export function UnitPill({ unitId, onClick, compact }: { unitId: string; onClick?: (id: string) => void; compact?: boolean }) {
  const t = unitTheme(unitId);
  const Icon = t.icon;
  return (
    <span
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick(unitId);
      }}
      onKeyDown={(e) => {
        if (!onClick) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onClick(unitId);
        }
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${t.bg} ${t.border} ${t.text} ${onClick ? "cursor-pointer hover:brightness-125 transition" : "cursor-default"}`}
    >
      <Icon className="h-3 w-3" />
      <span title={unitId}>{UNIT_LABELS[unitId] ?? unitId}</span>
    </span>
  );
}

export function EmptyState({ icon: Icon, title, desc }: { icon: LucideIcon; title: string; desc?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-400">
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 text-sm font-medium text-slate-300">{title}</div>
      {desc && <p className="mt-1 max-w-sm text-xs text-slate-500">{desc}</p>}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Onayla",
  tone = "danger",
  onCancel,
  onConfirm,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: "danger" | "primary" | "success";
  onCancel: () => void;
  onConfirm: () => void;
  children?: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          variants={backdropVariants}
          initial="hidden"
          animate="show"
          exit="exit"
          onClick={onCancel}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="ho-panel w-full max-w-md rounded-2xl p-6"
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  tone === "danger"
                    ? "border-rose-500/30 bg-rose-500/15 text-rose-300"
                    : tone === "success"
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                      : "border-indigo-500/30 bg-indigo-500/15 text-indigo-300"
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-base font-semibold text-white">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{description}</p>
              </div>
            </div>
            {children && <div className="mt-4">{children}</div>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className={btnBase} onClick={onCancel}>
                Vazgeç
              </button>
              <button
                type="button"
                className={tone === "danger" ? btnDanger : tone === "success" ? btnSuccess : btnPrimary}
                onClick={onConfirm}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export type ViewedFile = {
  root: string;
  rel: string;
  name: string;
  size: number;
  mtime: string;
  sha256: string;
  truncated?: boolean;
  content: string;
  meta?: Record<string, string>;
  graphStatus?: string;
};

export function FileModal({ file, onClose }: { file: ViewedFile | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {file && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          variants={backdropVariants}
          initial="hidden"
          animate="show"
          exit="exit"
          onClick={onClose}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="ho-panel flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0 text-indigo-300" />
                  <h3 className="font-display text-sm font-semibold text-white truncate">{file.name}</h3>
                  {file.graphStatus && <Badge value={file.graphStatus} />}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span className="font-mono text-slate-500">
                    {file.root}:{file.rel}
                  </span>
                  <span>·</span>
                  <span>{fmtBytes(file.size)}</span>
                  <span>·</span>
                  <span>{fmtDateTime(file.mtime)}</span>
                  <CopyHash hash={file.sha256} len={14} />
                </div>
              </div>
              <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            {file.meta && Object.keys(file.meta).length > 0 && (
              <div className="grid grid-cols-2 gap-2 border-b border-white/[0.06] bg-white/[0.02] px-5 py-3 sm:grid-cols-4">
                {Object.entries(file.meta).map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">{k}</div>
                    <div className="truncate font-mono text-[11px] text-slate-200" title={v}>
                      {v}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex-1 overflow-auto bg-[#05080E] p-5">
              <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-slate-300">{file.content}</pre>
              {file.truncated && <div className="mt-3 text-xs text-amber-300">Dosya 200 KB sınırında kırpıldı.</div>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export type Toast = { id: number; ok: boolean; text: string };

export function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-xl ${
              t.ok
                ? "border-emerald-500/30 bg-[#0B1B17]/90 text-emerald-100"
                : "border-rose-500/35 bg-[#1E0E14]/90 text-rose-100"
            }`}
          >
            {t.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />}
            <span className="flex-1 leading-snug">{t.text}</span>
            <button type="button" onClick={() => onDismiss(t.id)} className="text-current opacity-60 hover:opacity-100 cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
