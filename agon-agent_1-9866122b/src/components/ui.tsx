import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { STATUS_LABEL, RESULT_SHORT, HEALTH_LABEL, PRIORITY_LABEL, RISK_LABEL } from '../lib/constants';

const pillBase = 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide whitespace-nowrap';
export function StatusPill({ status }: { status?: string }) {
  const map: Record<string,string> = {
    BACKLOG:'bg-slate-500/15 text-slate-300 border-slate-500/30', QUEUED:'bg-sky-500/15 text-sky-300 border-sky-500/30',
    IN_PROGRESS:'bg-teal-500/15 text-teal-300 border-teal-500/30', IN_REVIEW:'bg-amber-500/15 text-amber-300 border-amber-500/30',
    COMPLETED:'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', FAILED:'bg-rose-500/15 text-rose-300 border-rose-500/30',
    BLOCKED:'bg-rose-500/15 text-rose-300 border-rose-500/30', CANCELLED:'bg-slate-600/20 text-slate-400 border-slate-600/30',
    ACTIVE:'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', IDLE:'bg-slate-500/15 text-slate-300 border-slate-500/30',
    PAUSED:'bg-amber-500/15 text-amber-300 border-amber-500/30', STOPPED:'bg-rose-500/15 text-rose-300 border-rose-500/30',
    PENDING:'bg-amber-500/15 text-amber-300 border-amber-500/30', APPROVED:'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', REJECTED:'bg-rose-500/15 text-rose-300 border-rose-500/30'
  };
  const label = STATUS_LABEL[status || ''] || ({ACTIVE:'Aktif',IDLE:'Boşta',PAUSED:'Duraklatıldı',STOPPED:'Durduruldu',PENDING:'Onay Bekliyor',APPROVED:'Onaylandı',REJECTED:'Reddedildi'} as any)[status || ''] || status || '—';
  return <span className={`${pillBase} ${map[status || ''] || map.BACKLOG}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{label}</span>;
}
export function ResultPill({ result }: { result?: string | null }) {
  if (!result) return <span className="text-xs text-slate-500">Sonuç yok</span>;
  const map: Record<string,string> = { PASS:'bg-emerald-500/15 text-emerald-300 border-emerald-500/40', FAIL:'bg-rose-500/15 text-rose-300 border-rose-500/40', BLOCKED:'bg-rose-500/15 text-rose-300 border-rose-500/40', REVISION_REQUIRED:'bg-amber-500/15 text-amber-300 border-amber-500/40', PENDING_APPROVAL:'bg-violet-500/15 text-violet-300 border-violet-500/40', NOT_APPLICABLE:'bg-slate-500/15 text-slate-300 border-slate-500/40' };
  return <span className={`${pillBase} ${map[result] || map.NOT_APPLICABLE} font-mono`}>{RESULT_SHORT[result] || result}</span>;
}
export function PriorityPill({ v }: { v?: string }) {
  const map: Record<string,string> = { LOW:'bg-slate-500/15 text-slate-300 border-slate-500/30', NORMAL:'bg-sky-500/15 text-sky-300 border-sky-500/30', HIGH:'bg-amber-500/15 text-amber-300 border-amber-500/30', CRITICAL:'bg-rose-500/15 text-rose-300 border-rose-500/40' };
  return <span className={`${pillBase} ${map[v || 'NORMAL']}`}>{PRIORITY_LABEL[v || 'NORMAL'] || v}</span>;
}
export function RiskPill({ v }: { v?: string }) {
  const map: Record<string,string> = { LOW:'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', MEDIUM:'bg-sky-500/15 text-sky-300 border-sky-500/30', HIGH:'bg-amber-500/15 text-amber-300 border-amber-500/40', CRITICAL:'bg-rose-500/15 text-rose-300 border-rose-500/50' };
  return <span className={`${pillBase} ${map[v || 'MEDIUM']}`}>{RISK_LABEL[v || 'MEDIUM'] || v} risk</span>;
}
export function HealthPill({ status }: { status?: string }) {
  const map: Record<string,string> = { OK:'bg-emerald-500/15 text-emerald-300 border-emerald-500/40', WARN:'bg-amber-500/15 text-amber-300 border-amber-500/40', DOWN:'bg-rose-500/15 text-rose-300 border-rose-500/40', NOT_CONFIGURED:'bg-slate-500/15 text-slate-300 border-slate-500/40', UNVERIFIED:'bg-violet-500/15 text-violet-300 border-violet-500/40' };
  return <span className={`${pillBase} ${map[status || 'UNVERIFIED']}`}>{HEALTH_LABEL[status || ''] || status}</span>;
}
export function LevelPill({ level }: { level?: string }) {
  const map: Record<string,string> = { INFO:'bg-sky-500/15 text-sky-300 border-sky-500/30', SUCCESS:'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', WARN:'bg-amber-500/15 text-amber-300 border-amber-500/40', ERROR:'bg-rose-500/15 text-rose-300 border-rose-500/40', AUDIT:'bg-violet-500/15 text-violet-300 border-violet-500/40' };
  return <span className={`${pillBase} ${map[level || 'INFO']}`}>{level}</span>;
}
export function ProgressBar({ value, tone = 'teal' }: { value?: number; tone?: string }) {
  const v = Math.max(0, Math.min(100, value || 0));
  const color = tone === 'amber' ? 'bg-amber-400' : tone === 'rose' ? 'bg-rose-400' : 'bg-teal-400';
  return <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}><motion.div className={`h-full rounded-full ${color}`} initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.7, ease: 'easeOut' }} /></div>;
}
export function Skeleton({ rows = 4 }: { rows?: number }) {
  return <div className="space-y-3" aria-label="Yükleniyor">{Array.from({ length: rows }).map((_, i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-800/60" />)}</div>;
}
export function EmptyState({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center"><h3 className="font-semibold text-slate-200">{title}</h3>{desc && <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">{desc}</p>}{action}</div>;
}
export function ErrorBox({ msg, onRetry }: { msg: string; onRetry?: () => void }) {
  return <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4" role="alert"><p className="text-sm text-rose-200">{msg}</p>{onRetry && <button onClick={onRetry} className="rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/30">Tekrar Dene</button>}</div>;
}
export const inputCls = 'w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20';
export const labelCls = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400';
export const btnPrimary = 'inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300';
export const btnGhost = 'inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:bg-slate-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300';
export function PageHeader({ title, desc, children }: { title: string; desc?: string; children?: ReactNode }) {
  return <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-wrap items-end justify-between gap-4"><div className="max-w-2xl"><h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>{desc && <p className="mt-1 text-sm leading-relaxed text-slate-400">{desc}</p>}</div>{children && <div className="flex flex-wrap gap-2">{children}</div>}</motion.div>;
}
