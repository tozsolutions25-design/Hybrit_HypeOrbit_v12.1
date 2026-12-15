"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { DELIVERY_KEYS, STAGE_META, TASK_STAGES } from "@/lib/enums";
import { LED, StageTag, StatusPill } from "@/components/ui";

type Row = {
  id: number;
  code: string;
  title: string;
  description: string;
  unitId: string;
  stage: string;
  status: string;
  priority: string;
  requiresA2: boolean;
  attempts: number;
  dependencies: string[];
  delivery: Record<string, string>;
};

const UNIT_COLOR: Record<string, string> = {
  "BIRIM-01": "#E879A8",
  "BIRIM-02": "#5B9CF8",
  "BIRIM-03": "#9B87F5",
  "BIRIM-04": "#34D399",
  "BIRIM-05": "#F0794A",
};

export function TaskTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function patch(id: number, body: Record<string, unknown>, actor: string) {
    setBusy(true);
    try {
      await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, actor, ...body }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (rows.length === 0) {
    return (
      <div className="px-4 py-14 text-center text-[13px] text-muted">
        Kuyrukta görev yok — HERMES yeni görev atadığında burada belirir.
      </div>
    );
  }

  return (
    <div className="divide-y divide-line">
      <div className="hidden grid-cols-[92px_1fr_120px_150px_120px_28px] gap-3 px-4 py-2 md:grid">
        <span className="label">Kod</span>
        <span className="label">Görev</span>
        <span className="label">Birim</span>
        <span className="label">Durum</span>
        <span className="label">Sahne</span>
        <span className="label" />
      </div>

      {rows.map((t) => {
        const expanded = open === t.code;
        const color = UNIT_COLOR[t.unitId] ?? "#8A96A6";
        return (
          <div key={t.code}>
            <button
              type="button"
              onClick={() => setOpen(expanded ? null : t.code)}
              aria-expanded={expanded}
              className="grid w-full grid-cols-1 gap-2 px-4 py-3 text-left transition-colors hover:bg-[#131a23] md:grid-cols-[92px_1fr_120px_150px_120px_28px] md:items-center md:gap-3"
            >
              <span className="font-mono text-[11px] text-muted">{t.code}</span>

              <span className="flex min-w-0 items-start gap-2">
                <ChevronRight
                  size={14}
                  className={`mt-1 shrink-0 text-muted transition-transform ${expanded ? "rotate-90 text-teal" : ""}`}
                />
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] text-text">
                    {t.title}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-wide text-muted">
                    {t.requiresA2 && (
                      <span className="text-amber">A2 KAPISI AÇIK</span>
                    )}
                    <span>ÖNCELİK {t.priority}</span>
                    {t.attempts > 0 && <span>DENEME {t.attempts}/3</span>}
                    {t.dependencies.length > 0 && (
                      <span>BAG {t.dependencies.join(",")}</span>
                    )}
                  </span>
                </span>
              </span>

              <span className="flex items-center gap-1.5">
                <LED color={color} />
                <span className="font-mono text-[11px]" style={{ color }}>
                  {t.unitId}
                </span>
              </span>

              <span>
                <StatusPill status={t.status} />
              </span>

              <span className="flex items-center gap-2">
                <i
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      STAGE_META[t.stage as keyof typeof STAGE_META]?.color ??
                      "#8A96A6",
                  }}
                />
                <StageTag stage={t.stage} />
              </span>

              <span className="hidden justify-end md:flex">
                <ChevronRight
                  size={14}
                  className={`text-muted transition-transform ${expanded ? "rotate-90 text-teal" : ""}`}
                />
              </span>
            </button>

            {expanded && (
              <div className="border-t border-line bg-[#0c1117] px-4 py-4">
                <p className="mb-4 max-w-3xl text-[13px] leading-relaxed text-muted">
                  {t.description}
                </p>

                <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
                  <div>
                    <div className="label mb-2">
                      12 maddelik teslim bilgisi
                    </div>
                    <ol className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                      {DELIVERY_KEYS.map((k) => (
                        <li
                          key={k.key}
                          className="flex gap-2 border-b border-line/60 py-1 text-[12.5px]"
                        >
                          <span className="shrink-0 text-muted">{k.label}</span>
                          <span className="ml-auto text-right text-text/90">
                            {t.delivery?.[k.key] ?? "—"}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="panel p-3">
                    <div className="label mb-2">Birim konsolu</div>
                    <label className="label mb-1 block" htmlFor={`st-${t.code}`}>
                      Sahne
                    </label>
                    <select
                      id={`st-${t.code}`}
                      value={t.stage}
                      disabled={busy}
                      onChange={(e) =>
                        patch(t.id, { stage: e.target.value }, "HERMES")
                      }
                      className="mb-3 w-full rounded-sm px-2 py-1.5 font-mono text-[11px]"
                    >
                      {TASK_STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <label className="label mb-1 block" htmlFor={`stt-${t.code}`}>
                      Teslim durumu
                    </label>
                    <select
                      id={`stt-${t.code}`}
                      value={t.status}
                      disabled={busy}
                      onChange={(e) =>
                        patch(t.id, { status: e.target.value }, "HERMES")
                      }
                      className="w-full rounded-sm px-2 py-1.5 font-mono text-[11px]"
                    >
                      {[
                        "PASS",
                        "FAIL",
                        "BLOCKED",
                        "REVISION_REQUIRED",
                        "PENDING_APPROVAL",
                        "NOT_APPLICABLE",
                      ].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <p className="mt-3 border-t border-line pt-2 font-mono text-[10px] leading-relaxed tracking-wide text-muted">
                      A2 kapsamındaki dış işlem, onay gelmeden tamamlanmış
                      kabul edilmez.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
