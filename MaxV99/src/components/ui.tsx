import type { ReactNode } from "react";
import { STATUS_META, type HypeOrbitTaskStatusV99 } from "@/lib/enums";

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel relative ${className}`}>{children}</section>
  );
}

export function PanelHead({
  channel,
  title,
  right,
}: {
  channel: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
      <div className="min-w-0">
        <div className="label">{channel}</div>
        <h2 className="truncate font-display text-[15px] font-medium tracking-tight text-text">
          {title}
        </h2>
      </div>
      {right}
    </div>
  );
}

export function LED({
  color,
  pulse = false,
  size = 7,
}: {
  color: string;
  pulse?: boolean;
  size?: number;
}) {
  return (
    <i
      className={`inline-block shrink-0 rounded-full ${pulse ? "led" : ""}`}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        color,
        boxShadow: `0 0 6px ${color}66`,
      }}
      aria-hidden="true"
    />
  );
}

export function StatusPill({ status }: { status: string }) {
  const meta =
    STATUS_META[status as HypeOrbitTaskStatusV99] ?? {
      label: status,
      color: "#8A96A6",
      hint: "",
    };
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[10px] tracking-wider whitespace-nowrap uppercase"
      style={{
        color: meta.color,
        borderColor: `${meta.color}55`,
        backgroundColor: `${meta.color}14`,
      }}
      title={meta.hint}
    >
      <i
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {meta.label}
    </span>
  );
}

export function StageTag({ stage }: { stage: string }) {
  const map: Record<string, string> = {
    KUYRUK: "#8A96A6",
    PLANLAMA: "#9B87F5",
    URETIM: "#2DD4BF",
    INCELEME: "#5B9CF8",
    ONAY_KAPISI: "#F2A93B",
    KAPANDI: "#34D399",
  };
  const c = map[stage] ?? "#8A96A6";
  return (
    <span
      className="font-mono text-[10px] tracking-wider uppercase"
      style={{ color: c }}
    >
      {stage}
    </span>
  );
}

export function Metric({
  label,
  value,
  accent = "#E7EBF1",
  foot,
}: {
  label: string;
  value: ReactNode;
  accent?: string;
  foot?: string;
}) {
  return (
    <div className="panel flex flex-col justify-between p-4">
      <div className="label">{label}</div>
      <div
        className="tnum mt-3 font-display text-[34px] leading-none font-semibold"
        style={{ color: accent }}
      >
        {value}
      </div>
      {foot ? (
        <div className="mt-2 font-mono text-[10px] tracking-wide text-muted">
          {foot}
        </div>
      ) : null}
    </div>
  );
}

export function PageHead({
  channel,
  title,
  description,
  right,
}: {
  channel: string;
  title: string;
  description: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <div className="label mb-2">{channel}</div>
        <h1 className="font-display text-[26px] leading-[1.1] font-semibold tracking-tight text-text md:text-[34px]">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">
          {description}
        </p>
      </div>
      {right}
    </div>
  );
}

export function EmptyState({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-line2 font-mono text-muted">
        ∅
      </div>
      <div className="font-display text-sm text-text">{title}</div>
      <div className="max-w-sm text-[12.5px] text-muted">{note}</div>
    </div>
  );
}
