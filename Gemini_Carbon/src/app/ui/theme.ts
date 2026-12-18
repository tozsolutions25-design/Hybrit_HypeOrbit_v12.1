import {
  Cpu,
  Globe,
  Radar,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type UnitTheme = {
  id: string;
  code: string;
  icon: LucideIcon;
  hex: string;
  text: string;
  bg: string;
  border: string;
  ring: string;
  glow: string;
  bar: string;
};

export const UNIT_THEMES: Record<string, UnitTheme> = {
  "BIRIM-01": {
    id: "BIRIM-01",
    code: "01",
    icon: Sparkles,
    hex: "#F472B6",
    text: "text-pink-300",
    bg: "bg-pink-500/10",
    border: "border-pink-500/25",
    ring: "ring-pink-400/30",
    glow: "from-pink-500/15 via-transparent to-transparent",
    bar: "bg-pink-400",
  },
  "BIRIM-02": {
    id: "BIRIM-02",
    code: "02",
    icon: Globe,
    hex: "#38BDF8",
    text: "text-sky-300",
    bg: "bg-sky-500/10",
    border: "border-sky-500/25",
    ring: "ring-sky-400/30",
    glow: "from-sky-500/15 via-transparent to-transparent",
    bar: "bg-sky-400",
  },
  "BIRIM-03": {
    id: "BIRIM-03",
    code: "03",
    icon: TrendingUp,
    hex: "#FBBF24",
    text: "text-amber-300",
    bg: "bg-amber-500/10",
    border: "border-amber-500/25",
    ring: "ring-amber-400/30",
    glow: "from-amber-500/15 via-transparent to-transparent",
    bar: "bg-amber-400",
  },
  "BIRIM-04": {
    id: "BIRIM-04",
    code: "04",
    icon: Radar,
    hex: "#A78BFA",
    text: "text-violet-300",
    bg: "bg-violet-500/10",
    border: "border-violet-500/25",
    ring: "ring-violet-400/30",
    glow: "from-violet-500/15 via-transparent to-transparent",
    bar: "bg-violet-400",
  },
  "BIRIM-05": {
    id: "BIRIM-05",
    code: "05",
    icon: Cpu,
    hex: "#FB923C",
    text: "text-orange-300",
    bg: "bg-orange-500/10",
    border: "border-orange-500/25",
    ring: "ring-orange-400/30",
    glow: "from-orange-500/15 via-transparent to-transparent",
    bar: "bg-orange-400",
  },
  "BIRIM-06": {
    id: "BIRIM-06",
    code: "06",
    icon: ShieldCheck,
    hex: "#34D399",
    text: "text-emerald-300",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/25",
    ring: "ring-emerald-400/30",
    glow: "from-emerald-500/15 via-transparent to-transparent",
    bar: "bg-emerald-400",
  },
};

export function unitTheme(id: string): UnitTheme {
  return UNIT_THEMES[id] ?? UNIT_THEMES["BIRIM-04"];
}

/** Dashboard'da gorunur birim adlari: BIRIM-0X yerine gercek adlar yazilir. */
export const UNIT_LABELS: Record<string, string> = {
  "BIRIM-01": "İçerik & Marka",
  "BIRIM-02": "Web, SEO & SaaS",
  "BIRIM-03": "Pazar, B2B & POD",
  "BIRIM-04": "İstihbarat & Analiz",
  "BIRIM-05": "Yerel GPU Üssü",
  "BIRIM-06": "Güvenlik & Broker",
};

export const BADGE_STYLES: Record<string, string> = {
  // Positive / Verified
  COMPLETED: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  APPLIED: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  APPROVED: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  DONE: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  PASS: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  OK: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  LIVE: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  HEALTHY: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  VERIFIED: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  ACTIVE: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  CORE: "bg-indigo-500/12 text-indigo-300 border-indigo-500/25",
  CUSTOM_APPROVED: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  // Waiting / Warning
  WAITING_APPROVAL: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  READY_TO_START: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  PENDING: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  CANDIDATE: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  TESTED_AWAITING_APPROVAL: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  UYARI: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  STALE: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  UNINDEXED: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  ATTENTION: "bg-orange-500/14 text-orange-300 border-orange-500/30",
  EKSIK_BILGI: "bg-orange-500/14 text-orange-300 border-orange-500/30",
  REVISED: "bg-sky-500/12 text-sky-300 border-sky-500/25",
  // In-flight
  QUEUED: "bg-sky-500/12 text-sky-300 border-sky-500/25",
  QUEUED_GPU: "bg-sky-500/12 text-sky-300 border-sky-500/25",
  DISPATCHED: "bg-sky-500/12 text-sky-300 border-sky-500/25",
  RUNNING: "bg-violet-500/15 text-violet-200 border-violet-400/30",
  OPEN: "bg-sky-500/12 text-sky-300 border-sky-500/25",
  // Kinds / Tags
  HIGHRES_PROMOTION: "bg-orange-500/12 text-orange-300 border-orange-500/25",
  OUTPUT: "bg-indigo-500/12 text-indigo-300 border-indigo-500/25",
  VAULT: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  VAULT_ADAY: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  SKILL: "bg-violet-500/12 text-violet-300 border-violet-500/25",
  SKILL_ADAY: "bg-violet-500/12 text-violet-300 border-violet-500/25",
  OPENCODE_PROMOTION: "bg-cyan-500/12 text-cyan-300 border-cyan-500/25",
  NOT: "bg-slate-500/15 text-slate-300 border-slate-500/25",
  NOTEBOOK: "bg-slate-500/15 text-slate-300 border-slate-500/25",
  // Negative / Halted
  FAILED: "bg-rose-500/14 text-rose-300 border-rose-500/30",
  FAIL: "bg-rose-500/14 text-rose-300 border-rose-500/30",
  TEST_FAILED: "bg-rose-500/14 text-rose-300 border-rose-500/30",
  REJECTED: "bg-rose-500/14 text-rose-300 border-rose-500/30",
  CANCELLED: "bg-rose-500/14 text-rose-300 border-rose-500/30",
  QUARANTINED: "bg-rose-500/14 text-rose-300 border-rose-500/30",
  MISMATCH: "bg-rose-500/16 text-rose-200 border-rose-500/35",
  STOPPED: "bg-rose-500/18 text-rose-200 border-rose-500/40",
  // Neutral
  DOGRULANAMADI: "bg-slate-500/15 text-slate-300 border-slate-500/25",
  IDLE: "bg-slate-500/12 text-slate-400 border-slate-500/20",
  EMPTY: "bg-slate-500/12 text-slate-400 border-slate-500/20",
};

export const STATUS_LABEL: Record<string, string> = {
  STOPPED: "DURDURULDU",
  RUNNING: "ÇALIŞIYOR",
  WAITING_APPROVAL: "ONAY BEKLİYOR",
  QUEUED: "KUYRUKTA",
  QUEUED_GPU: "GPU KUYRUĞU",
  ATTENTION: "DİKKAT",
  ACTIVE: "AKTİF",
  IDLE: "HAZIR",
  HEALTHY: "BÜTÜN (OK)",
  MISMATCH: "HASH UYUMSUZ",
  STALE: "GRAF ESKİ",
  EMPTY: "BOŞ",
  VERIFIED: "DOĞRULANDI",
  UNINDEXED: "İNDEKSLENMEDİ",
  NOTEBOOK: "DEFTER",
};

export const ROUTE_LABEL: Record<string, string> = {
  fast_cloud: "NIM / Nemotron",
  deep_cloud: "Derin Bulut",
  local_gpu: "E:\\LOCAL GPU",
  core_guard: "Broker / Sentinel",
};

export function shortHash(h?: string | null, n = 10): string {
  if (!h) return "—";
  if (h.length <= n) return h;
  return `${h.slice(0, n)}…`;
}

export function fmtBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function fmtTime(iso?: string | Date | null): string {
  if (!iso) return "—";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function fmtDateTime(iso?: string | Date | null): string {
  if (!iso) return "—";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("tr-TR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}
