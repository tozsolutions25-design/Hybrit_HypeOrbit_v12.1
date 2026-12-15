"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  FileText,
  FolderLock,
  Plus,
  Send,
  ShieldAlert,
  X,
} from "lucide-react";
import { api } from "./api";
import { SPRING_SNAPPY, backdropVariants, drawerVariants } from "./motion";
import { Badge, CopyHash, EmptyState, btnBase, btnPrimary } from "./primitives";
import { ROUTE_LABEL, fmtBytes, fmtDateTime, unitTheme } from "./theme";

/* eslint-disable @typescript-eslint/no-explicit-any */
type S = any;

const DRAWER_TABS = [
  ["orders", "Emirler", Send],
  ["vault", "Vault", FolderLock],
  ["notes", "Notlar", BookOpen],
  ["approvals", "Onaylar", CheckSquare],
] as const;

export function UnitDrawer({
  unitId,
  st,
  onClose,
  onQuickOrder,
  onOpenFile,
  onNavigate,
}: {
  unitId: string | null;
  st: S;
  onClose: () => void;
  onQuickOrder: (unitId: string) => void;
  onOpenFile: (root: "DOC" | "SYSTEM", rel: string, graphStatus?: string) => void;
  onNavigate: (tab: string) => void;
}) {
  const [sub, setSub] = useState<string>("orders");
  const [vaultFiles, setVaultFiles] = useState<S[]>([]);
  const [loadingVault, setLoadingVault] = useState(false);

  const unit = unitId ? (st?.units ?? []).find((u: S) => u.id === unitId) : null;

  useEffect(() => {
    if (!unitId) return;
    setSub("orders");
  }, [unitId]);

  const vaultCount = unit?.counts?.vaultFiles ?? 0;
  useEffect(() => {
    if (!unitId) return;
    let active = true;
    setLoadingVault(true);
    api("vault")
      .then((snap) => {
        if (!active) return;
        const folder = (snap.folders ?? []).find((f: S) => f.unitId === unitId);
        setVaultFiles(folder?.files ?? []);
      })
      .catch(() => {
        if (active) setVaultFiles([]);
      })
      .finally(() => {
        if (active) setLoadingVault(false);
      });
    return () => {
      active = false;
    };
  }, [unitId, vaultCount]);

  const th = unit ? unitTheme(unit.id) : null;
  const Icon = th?.icon;

  const orders = unit ? (st.orders ?? []).filter((o: S) => o.unit === unit.id) : [];
  const orderIds = new Set(orders.map((o: S) => o.id));
  const notes = unit ? (st.notes ?? []).filter((n: S) => n.unit === unit.id) : [];
  const pending = unit
    ? (st.pending ?? []).filter(
        (a: S) =>
          (a.orderId && orderIds.has(a.orderId)) ||
          a.payload?.unit === unit.id ||
          (unit.id === "BIRIM-06" && a.kind === "OPENCODE_PROMOTION"),
      )
    : [];

  return (
    <AnimatePresence>
      {unit && th && Icon && (
        <motion.div
          className="fixed inset-0 z-40 flex justify-end bg-black/65 backdrop-blur-sm"
          variants={backdropVariants}
          initial="hidden"
          animate="show"
          exit="exit"
          onClick={onClose}
        >
          <motion.aside
            variants={drawerVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-white/10 bg-[#0A0F1A]/95 shadow-2xl backdrop-blur-2xl"
          >
            {/* Accent bar */}
            <div className={`h-1 w-full ${th.bar}`} />

            {/* Header */}
            <div className="relative border-b border-white/[0.07] px-6 py-5">
              <div className={`pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full bg-gradient-to-br ${th.glow} blur-3xl`} />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${th.bg} ${th.border} ${th.text}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-mono text-xs font-semibold ${th.text}`}>{unit.id}</span>
                      <Badge value={unit.health} dot />
                      <span className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        {ROUTE_LABEL[unit.route] ?? unit.route}
                      </span>
                    </div>
                    <h2 className="mt-1 font-display text-lg font-bold text-white">{unit.name}</h2>
                    <p className="mt-0.5 text-xs text-slate-400">{unit.role}</p>
                  </div>
                </div>
                <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Paths & keywords */}
              <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-white/[0.06] bg-black/30 p-3 text-[11px] sm:grid-cols-2">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Vault Dizini</div>
                  <div className="mt-0.5 truncate font-mono text-slate-300">01_VAULT\{unit.vaultDir}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Haftalık Defter</div>
                  <div className="mt-0.5 truncate font-mono text-slate-300">{unit.noteFile}</div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1">
                {unit.keywords.map((k: string) => (
                  <span key={k} className="rounded-md border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-slate-400">
                    #{k}
                  </span>
                ))}
              </div>

              {/* KPI strip */}
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  ["Emir", unit.counts.orders],
                  ["Onay", unit.counts.pendingApprovals],
                  ["Vault", unit.counts.vaultFiles],
                  ["Not", unit.counts.notes],
                ].map(([lbl, val]) => (
                  <div key={String(lbl)} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-center">
                    <div className="font-display text-xl font-bold text-white tabular-nums">{val}</div>
                    <div className="text-[10px] text-slate-400">{lbl}</div>
                  </div>
                ))}
              </div>

              {/* Quick actions */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() => {
                    onClose();
                    onQuickOrder(unit.id);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" /> Bu Birime Emir Ver
                </button>
                {unit.id === "BIRIM-05" && (
                  <button
                    type="button"
                    className={btnBase}
                    onClick={() => {
                      onClose();
                      onNavigate("gamer");
                    }}
                  >
                    Gamer & Kuyruk <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {unit.id === "BIRIM-06" && (
                  <button
                    type="button"
                    className={btnBase}
                    onClick={() => {
                      onClose();
                      onNavigate("logs");
                    }}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" /> Log & Karantina
                  </button>
                )}
              </div>
            </div>

            {/* Sub-tabs with shared-element indicator */}
            <div className="flex border-b border-white/[0.06] px-4">
              {DRAWER_TABS.map(([k, lbl, TIcon]) => {
                const active = sub === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSub(k)}
                    className={`relative flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      active ? "text-white" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <TIcon className="h-3.5 w-3.5" />
                    {lbl}
                    {active && <motion.span layoutId="unit-drawer-tab" transition={SPRING_SNAPPY} className={`absolute inset-x-2 bottom-0 h-0.5 rounded-full ${th.bar}`} />}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-auto p-5">
              {sub === "orders" &&
                (orders.length ? (
                  <div className="space-y-2">
                    {orders.map((o: S) => (
                      <div key={o.id} className="ho-subcard rounded-xl p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-mono text-[10px] text-slate-500">{o.code} · {o.kind}{o.bypassDraft ? " · bypass" : ""}</div>
                            <div className="mt-0.5 text-xs font-semibold text-slate-100">{o.title}</div>
                          </div>
                          <Badge value={o.status} />
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[11px] text-slate-400">{o.body}</p>
                        <div className="mt-2 text-[10px] text-slate-500">{fmtDateTime(o.updatedAt)}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={Send} title="Bu birime atanmış emir yok" desc="Yukarıdaki düğmeyle doğrudan bu birime yeni bir emir gönderebilirsiniz." />
                ))}

              {sub === "vault" &&
                (loadingVault ? (
                  <div className="py-10 text-center text-xs text-slate-500">Vault dosyaları taranıyor…</div>
                ) : vaultFiles.length ? (
                  <div className="space-y-2">
                    {vaultFiles.map((f: S) => (
                      <button
                        key={f.rel}
                        type="button"
                        onClick={() => onOpenFile("DOC", f.rel, f.graphStatus)}
                        className="ho-subcard flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left transition hover:border-indigo-400/30 hover:bg-white/[0.04] cursor-pointer"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <FileText className={`mt-0.5 h-4 w-4 shrink-0 ${th.text}`} />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-slate-100">{f.name}</div>
                            <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-500">
                              <span>{fmtBytes(f.size)}</span>
                              <span>·</span>
                              <span>{fmtDateTime(f.mtime)}</span>
                              <CopyHash hash={f.sha256} len={8} />
                            </div>
                          </div>
                        </div>
                        <Badge value={f.graphStatus} />
                      </button>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={FolderLock} title="Vault klasörü boş" desc="Cuma değerlendirmesinde ONAY_VAULT verilen notlar Broker tarafından buraya SHA-256 ile yazılır." />
                ))}

              {sub === "notes" &&
                (notes.length ? (
                  <div className="space-y-2">
                    {notes.map((n: S) => (
                      <div key={n.id} className="ho-subcard rounded-xl p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Badge value={n.tag} />
                            <span className="font-mono text-[10px] text-slate-500">{n.week}</span>
                          </div>
                          <Badge value={n.status} />
                        </div>
                        <div className="mt-1.5 text-xs font-semibold text-slate-100">{n.title}</div>
                        <p className="mt-1 text-[11px] text-slate-400 whitespace-pre-wrap">{n.content}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={BookOpen} title="Haftalık not yok" desc="Defter & OpenCode ekranından [VAULT_ADAY] veya [SKILL_ADAY] not ekleyebilirsiniz." />
                ))}

              {sub === "approvals" &&
                (pending.length ? (
                  <div className="space-y-2">
                    {pending.map((a: S) => (
                      <div key={a.id} className="ho-subcard flex items-center justify-between gap-3 rounded-xl p-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] text-slate-500">#{a.id}</span>
                            <Badge value={a.kind} />
                          </div>
                          <div className="mt-1 truncate text-xs font-medium text-slate-100">{a.title}</div>
                        </div>
                        <button
                          type="button"
                          className={btnBase}
                          onClick={() => {
                            onClose();
                            onNavigate("approvals");
                          }}
                        >
                          Karar Ver
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={CheckSquare} title="Bekleyen onay yok" desc="Bu birim için OZKAN kararı bekleyen paket bulunmuyor." />
                ))}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
