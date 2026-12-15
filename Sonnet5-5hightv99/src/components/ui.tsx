import type { ReactNode } from "react";
import Link from "next/link";
import { UNIT_META, type UnitCode } from "@/lib/v99";

const LIFE: Record<string, [string, string]> = {
  ATANDI: ["Bekliyor", "c-mute"],
  CALISIYOR: ["Devam ediyor", "c-info"],
  INCELEMEDE: ["İncelemede", "c-wait"],
  REVIZYON: ["Revizyon", "c-warn"],
  TAMAMLANDI: ["Tamamlandı", "c-ok"],
  HATA: ["Hata", "c-err"],
  ENGELLENDI: ["Engellendi", "c-err"],
  IPTAL: ["İptal", "c-mute"],
};
const STAT: Record<string, [string, string]> = {
  PASS: ["PASS", "c-ok"],
  FAIL: ["FAIL", "c-err"],
  BLOCKED: ["BLOCKED", "c-err"],
  REVISION_REQUIRED: ["REVISION", "c-warn"],
  PENDING_APPROVAL: ["A2 BEKLİYOR", "c-wait"],
  NOT_APPLICABLE: ["N/A", "c-mute"],
};

export function Chip({ children, tone = "c-mute" }: { children: ReactNode; tone?: string }) {
  return <span className={`chip ${tone}`}>{children}</span>;
}

export function LifeChip({ v }: { v: string }) {
  const [l, t] = LIFE[v] ?? [v, "c-mute"];
  return <Chip tone={t}>{l}</Chip>;
}
export function StatusChip({ v }: { v: string | null }) {
  if (!v) return <span className="text-[var(--faint)]">—</span>;
  const [l, t] = STAT[v] ?? [v, "c-mute"];
  return <Chip tone={t}>{l}</Chip>;
}
export function GenericChip({ v }: { v: string }) {
  const ok = ["ONAY", "ONAYLI", "TAMAM", "KAPALI", "VAULTA_ISLENDI", "AKTIF", "HAZIR", "TAMAMLANDI"];
  const err = ["RED", "HATA", "DURDURULDU", "GUVENLIK_DUR", "REDDEDILDI"];
  const wait = ["BEKLIYOR", "A2_BEKLIYOR", "ONAY_BEKLIYOR", "ADAY"];
  const info = ["CALISIYOR", "KUYRUKTA", "INCELEMEDE", "ACIK", "YENI"];
  const tone = ok.includes(v) ? "c-ok" : err.includes(v) ? "c-err" : wait.includes(v) ? "c-wait" : info.includes(v) ? "c-info" : "c-mute";
  return <Chip tone={tone}>{v.replaceAll("_", " ")}</Chip>;
}

export function UnitTag({ code, link = true }: { code: string; link?: boolean }) {
  const meta = UNIT_META[code as UnitCode];
  const inner = (
    <span className="inline-flex items-center gap-2 text-[13px]" style={{ ["--u" as string]: meta?.color ?? "var(--muted)" }}>
      <span className="dot" />
      <span className="font-mono-ui">{code}</span>
    </span>
  );
  return link && meta ? <Link href={`/ajanlar/${code}`}>{inner}</Link> : inner;
}

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <header className="rise mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="kicker">{kicker}</p>
        <h1 className="h-title font-display mt-1">{title}</h1>
      </div>
      {children && <div className="max-w-2xl text-[14px] text-[var(--muted)]">{children}</div>}
    </header>
  );
}

export function Panel({ title, kicker, children, className = "", i = 0, action }: { title?: string; kicker?: string; children: ReactNode; className?: string; i?: number; action?: ReactNode }) {
  return (
    <section className={`panel rise ${className}`} style={{ ["--i" as string]: i }}>
      {(title || action) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {kicker && <p className="kicker">{kicker}</p>}
            {title && <h2 className="font-display text-[1.1rem] font-semibold">{title}</h2>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-[var(--line-strong)] p-5 text-center text-[13.5px] text-[var(--muted)]">{children}</p>;
}

export function ago(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "az önce";
  if (s < 3600) return `${Math.floor(s / 60)} dk önce`;
  if (s < 86400) return `${Math.floor(s / 3600)} sa önce`;
  return `${Math.floor(s / 86400)} g önce`;
}

export function Json({ v }: { v: unknown }) {
  return <pre className="font-mono-ui max-h-72 overflow-auto rounded-xl border border-[var(--line)] bg-[var(--bg-2)] p-3 text-[12px] leading-relaxed">{JSON.stringify(v, null, 2)}</pre>;
}
