"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  Folder,
  FolderLock,
  GitBranch,
  HardDrive,
  Lock,
  Network,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { api } from "./api";
import { SPRING_SNAPPY, staggerContainer, staggerItem } from "./motion";
import { Badge, CopyHash, EmptyState, Panel, UnitPill, btnBase, btnPrimary, inputCls } from "./primitives";
import { fmtBytes, fmtDateTime, shortHash, unitTheme } from "./theme";

/* eslint-disable @typescript-eslint/no-explicit-any */
type S = any;

const SUB_TABS = [
  ["vault", "01_VAULT Gezgini", FolderLock],
  ["graph", "Graphify Haritası", Network],
  ["zones", "Doc Bölgeleri (8)", HardDrive],
  ["system", "Sistem Katmanı", Server],
] as const;

export function VaultView({
  run,
  busy,
  onOpenFile,
  onSelectUnit,
  onNotify,
}: {
  run: (label: string, action: string, body?: unknown) => Promise<any>;
  busy: boolean;
  onOpenFile: (root: "DOC" | "SYSTEM", rel: string, graphStatus?: string) => void;
  onSelectUnit: (unitId: string) => void;
  onNotify: (ok: boolean, text: string) => void;
}) {
  const [snap, setSnap] = useState<S>(null);
  const [loading, setLoading] = useState(true);
  const [sub, setSub] = useState<string>("vault");
  const [selectedFolder, setSelectedFolder] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const loadVault = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api("vault");
      setSnap(data);
    } catch (e) {
      onNotify(false, `Vault okunamadı: ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadVault();
  }, [loadVault]);

  const handleGraphify = async () => {
    const r = await run("Graphify güncelle", "graphify");
    if (r) {
      onNotify(true, `Graphify güncellendi: ${r.nodeCount} node, ${r.edgeCount} edge`);
      await loadVault();
    }
  };

  const handleVerify = async () => {
    try {
      const r = await api("graph");
      await loadVault();
      if (r.mismatches?.length) {
        onNotify(false, `Hash uyumsuzluğu: ${r.mismatches.length} dosya (${r.mismatches.join(", ")})`);
      } else {
        onNotify(true, `Vault SHA-256 doğrulandı: ${r.checked} node eşleşiyor.`);
      }
    } catch (e) {
      onNotify(false, (e as Error).message);
    }
  };

  const allFiles = useMemo(() => {
    if (!snap?.folders) return [];
    const list =
      selectedFolder === "ALL"
        ? snap.folders.flatMap((f: S) => f.files)
        : snap.folders.find((f: S) => f.key === selectedFolder)?.files ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (f: S) =>
        f.name.toLowerCase().includes(q) ||
        f.vaultRel.toLowerCase().includes(q) ||
        f.sha256.toLowerCase().includes(q),
    );
  }, [snap, selectedFolder, query]);

  if (!snap && loading) {
    return (
      <div className="ho-panel flex items-center justify-center rounded-2xl py-20 text-sm text-slate-400">
        <RefreshCw className="mr-2 h-4 w-4 animate-spin text-indigo-400" /> Vault ve Graphify taranıyor…
      </div>
    );
  }
  if (!snap) return null;

  const integrity = snap.integrity as string;
  const totals = snap.totals ?? {};
  const graph = snap.graph ?? {};

  return (
    <div className="space-y-5">
      {/* Integrity Hero Banner */}
      <div className="ho-panel relative overflow-hidden rounded-2xl p-5">
        <div
          className={`pointer-events-none absolute -top-20 -right-10 h-56 w-56 rounded-full blur-3xl ${
            integrity === "HEALTHY"
              ? "bg-emerald-500/12"
              : integrity === "MISMATCH"
                ? "bg-rose-500/18"
                : "bg-amber-500/12"
          }`}
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                integrity === "HEALTHY"
                  ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
                  : integrity === "MISMATCH"
                    ? "border-rose-500/35 bg-rose-500/15 text-rose-300"
                    : "border-amber-500/30 bg-amber-500/12 text-amber-300"
              }`}
            >
              {integrity === "MISMATCH" ? <ShieldAlert className="h-6 w-6" /> : <FolderLock className="h-6 w-6" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold text-white">D:\HYPEORBIT_Doc · Vault Durumu</h2>
                <Badge value={integrity} dot />
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-400">
                  <Lock className="h-2.5 w-2.5" /> Yazma: Yalnızca Broker
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Kanonik bilgi tabanı, haftalık not defterleri, arşiv kopyaları ve 05_GRAPH türetilmiş ilişki haritası SHA-256 ile doğrulanır.
              </p>
              {graph.mismatches?.length > 0 && (
                <div className="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-200">
                  Uyarı: {graph.mismatches.length} dosyada hash uyumsuzluğu tespit edildi ({graph.mismatches.join(", ")})
                </div>
              )}
              {integrity === "STALE" && (
                <div className="mt-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-200">
                  {graph.unindexed?.length ?? 0} kanonik dosya henüz 05_GRAPH içine alınmamış. &ldquo;Graphify Güncelle&rdquo; ile yenileyin.
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btnBase} onClick={loadVault} disabled={loading}>
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Yenile
            </button>
            <button type="button" className={btnBase} onClick={handleVerify} disabled={busy}>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> Hash Doğrula
            </button>
            <button type="button" className={btnPrimary} onClick={handleGraphify} disabled={busy}>
              <GitBranch className="h-3.5 w-3.5" /> Graphify Güncelle
            </button>
          </div>
        </div>

        {/* Summary metrics */}
        <div className="relative mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ["Kanonik Not", totals.canonicalFiles ?? 0, "01..06 & 90_EGITIM"],
            ["Haftalık Defter", totals.weeklyFiles ?? 0, `${snap.weeks?.length ?? 0} aktif hafta`],
            ["Arşiv Kopyası", totals.archiveFiles ?? 0, `${snap.archivedWeeks?.length ?? 0} arşiv hafta`],
            ["Graph Node", graph.nodes?.length ?? 0, `${graph.edges?.length ?? 0} edge`],
            ["Doğrulanan", (graph.checked ?? 0) - (graph.mismatches?.length ?? 0), `${graph.mismatches?.length ?? 0} uyumsuz`],
            ["Toplam Boyut", fmtBytes(totals.totalBytes), `${totals.totalFiles ?? 0} dosya`],
          ].map(([lbl, val, subTxt]) => (
            <div key={String(lbl)} className="ho-subcard rounded-xl px-3.5 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">{lbl}</div>
              <div className="mt-0.5 font-display text-xl font-bold text-white tabular-nums">{val}</div>
              <div className="text-[10px] text-slate-500 truncate">{subTxt}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
        {SUB_TABS.map(([k, lbl, Icon]) => {
          const active = sub === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setSub(k)}
              className={`relative flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active ? "text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {active && <motion.span layoutId="vault-subtab" transition={SPRING_SNAPPY} className="absolute inset-0 rounded-lg bg-indigo-500 shadow-md shadow-indigo-950/50" />}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">{lbl}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Vault Explorer */}
      {sub === "vault" && (
        <div className="grid gap-4 lg:grid-cols-[310px_1fr]">
          <Panel icon={Folder} title="01_VAULT Klasörleri" subtitle="Klasör seçerek filtreleyin" bodyClassName="p-2.5">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedFolder("ALL")}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                  selectedFolder === "ALL" ? "bg-indigo-500/15 text-white ring-1 ring-indigo-400/30" : "text-slate-300 hover:bg-white/[0.04]"
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <Database className="h-3.5 w-3.5 text-indigo-300" /> Tüm Vault
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">{totals.totalFiles ?? 0}</span>
              </button>

              {(snap.folders ?? []).map((f: S) => {
                const th = f.unitId ? unitTheme(f.unitId) : null;
                const FIcon = th ? th.icon : f.kind === "WEEKLY" ? BookOpen : Folder;
                const active = selectedFolder === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setSelectedFolder(f.key)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                      active ? "bg-white/[0.08] text-white ring-1 ring-white/15" : "text-slate-300 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FIcon className={`h-3.5 w-3.5 shrink-0 ${th ? th.text : "text-slate-400"}`} />
                      <div className="min-w-0">
                        <div className="truncate font-medium">{f.unitId ? `${f.unitId}` : f.label}</div>
                        <div className="truncate font-mono text-[10px] text-slate-500">{f.key}</div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {f.mismatchCount > 0 && <span className="h-2 w-2 rounded-full bg-rose-500" title="Hash uyumsuz" />}
                      <span className="rounded-md bg-black/30 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 tabular-nums">{f.fileCount}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {(snap.weeks?.length > 0 || snap.archivedWeeks?.length > 0) && (
              <div className="mt-3 border-t border-white/[0.06] pt-3 px-1">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">Haftalar</div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {snap.weeks.map((w: string) => (
                    <span key={w} className="rounded-md border border-sky-500/25 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                      {w}
                    </span>
                  ))}
                  {snap.archivedWeeks.map((w: string) => (
                    <span key={`a-${w}`} className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                      ARŞİV:{w}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Panel>

          <Panel
            icon={FileText}
            title={selectedFolder === "ALL" ? "Tüm Vault Dosyaları" : selectedFolder}
            subtitle={`${allFiles.length} dosya · içeriği ve SHA-256 künyesini görmek için tıklayın`}
            right={
              <div className="relative w-56">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input className={`${inputCls} pl-8 py-1.5 text-xs`} placeholder="Dosya veya hash ara…" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
            }
            bodyClassName="p-3"
          >
            {allFiles.length ? (
              <div className="max-h-[540px] space-y-1.5 overflow-auto pr-1">
                {allFiles.map((f: S) => (
                  <button
                    key={f.rel}
                    type="button"
                    onClick={() => onOpenFile("DOC", f.rel, f.graphStatus)}
                    className="ho-subcard group flex w-full flex-wrap items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition hover:border-indigo-400/35 hover:bg-white/[0.04] cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300/80" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-100 group-hover:text-white">{f.name}</div>
                        <div className="mt-0.5 truncate font-mono text-[10px] text-slate-500">{f.vaultRel}</div>
                        {f.meta && (f.meta.onaylayan || f.meta.birim || f.meta.hafta) && (
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                            {f.meta.birim && <UnitPill unitId={f.meta.birim} compact onClick={onSelectUnit} />}
                            {f.meta.hafta && <span className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono">{f.meta.hafta}</span>}
                            {f.meta.onaylayan && <span className="text-emerald-300">onay: {f.meta.onaylayan}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-[10px] text-slate-500 tabular-nums">{fmtBytes(f.size)}</span>
                      <CopyHash hash={f.sha256} len={10} />
                      <Badge value={f.graphStatus} />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <EmptyState icon={FolderLock} title="Dosya bulunamadı" desc="Bu klasörde henüz onaylı Vault notu yok veya arama filtresiyle eşleşmiyor." />
            )}
          </Panel>
        </div>
      )}

      {/* 2. Interactive Graphify Map */}
      {sub === "graph" && (
        <GraphifyCanvas graph={graph} onOpenFile={(vaultRel, ok) => onOpenFile("DOC", `01_VAULT/${vaultRel}`, ok ? "VERIFIED" : "MISMATCH")} onGraphify={handleGraphify} busy={busy} />
      )}

      {/* 3. 8 Doc Zones */}
      {sub === "zones" && (
        <div className="space-y-4">
          <motion.div variants={staggerContainer} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {(snap.docZones ?? []).map((z: S) => {
              const active = selectedZone === z.id;
              return (
                <motion.button
                  key={z.id}
                  type="button"
                  variants={staggerItem}
                  onClick={() => setSelectedZone(active ? null : z.id)}
                  className={`ho-panel ho-panel-interactive rounded-2xl p-4 text-left cursor-pointer ${active ? "ring-1 ring-indigo-400/50" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-indigo-300">{z.id}</span>
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[9.5px] text-slate-400">{z.trust}</span>
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-white tabular-nums">{z.fileCount}</div>
                  <div className="text-[11px] text-slate-300 truncate">{z.label.split("·")[1]?.trim() ?? z.label}</div>
                  <div className="mt-2 flex items-center justify-between border-t border-white/[0.05] pt-2 text-[10px] text-slate-500">
                    <span className="truncate">{z.policy}</span>
                    <span className="ml-2 shrink-0 font-mono">{fmtBytes(z.totalBytes)}</span>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>

          {selectedZone && (() => {
            const z = (snap.docZones ?? []).find((x: S) => x.id === selectedZone);
            if (!z) return null;
            return (
              <Panel icon={Folder} title={`${z.label} — Son Dosyalar`} subtitle={z.policy} right={<button type="button" className={btnBase} onClick={() => setSelectedZone(null)}>Kapat</button>}>
                {z.sampleFiles?.length ? (
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {z.sampleFiles.map((f: S) => (
                      <button
                        key={f.rel}
                        type="button"
                        onClick={() => onOpenFile("DOC", f.rel)}
                        className="ho-subcard flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs hover:border-indigo-400/30 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-slate-200">{f.name}</div>
                          <div className="truncate font-mono text-[10px] text-slate-500">{f.rel}</div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-[10px] text-slate-500">{fmtBytes(f.size)}</span>
                          <CopyHash hash={f.sha256} len={8} />
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={Folder} title="Klasör boş" />
                )}
              </Panel>
            );
          })()}
        </div>
      )}

      {/* 4. System Shared Layer */}
      {sub === "system" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel icon={Sparkles} title="skills_shared" subtitle={`${snap.system?.skills?.length ?? 0} kayıtlı skill (salt-okunur ortak katman)`}>
            <div className="space-y-2">
              {(snap.system?.skills ?? []).map((s: S) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onOpenFile("SYSTEM", `skills_shared/${s.file}`)}
                  className="ho-subcard flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs hover:border-indigo-400/30 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-semibold text-slate-100">{s.id}</div>
                    <div className="text-[10px] text-slate-500">{s.owner} · {s.file}</div>
                  </div>
                  <Badge value={s.status} />
                </button>
              ))}
            </div>
          </Panel>

          <Panel icon={Server} title="mcp_registry.json" subtitle="Yeni MCP yalnızca OZKAN onayıyla canlıya alınır">
            <div className="space-y-2">
              {(snap.system?.mcp ?? []).map((m: S) => (
                <div key={m.id} className="ho-subcard rounded-xl p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-slate-100">{m.id}</span>
                    <Badge value={m.status} />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{m.description}</p>
                  <div className="mt-2 flex flex-wrap gap-1 font-mono text-[10px] text-slate-500">
                    <span className="rounded bg-white/[0.04] px-1.5 py-0.5">{m.access}</span>
                    {(m.scopes ?? []).map((sc: string) => (
                      <span key={sc} className="rounded bg-white/[0.04] px-1.5 py-0.5">{sc}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel icon={Cpu} title="Model Rotalama & Broker" subtitle="router_config.json · 3 katman">
            <div className="space-y-2">
              {Object.entries(snap.system?.router?.tiers ?? {}).map(([k, v]: [string, any]) => (
                <div key={k} className="ho-subcard rounded-xl p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-indigo-300">{k}</span>
                    {snap.system?.router?.default_tier === k && <Badge value="CORE" label="VARSAYILAN" />}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-300">{v.provider}</div>
                  <div className="mt-0.5 text-[10px] text-slate-500">{v.description}</div>
                  {v.model_id_status && <div className="mt-1 text-[10px] text-orange-300">{v.model_id_status}</div>}
                </div>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                <div className="ho-subcard rounded-lg px-2.5 py-2"><span className="text-slate-500">param_locks:</span> <b className="text-white">{snap.system?.paramLocks ?? 0}</b></div>
                <div className="ho-subcard rounded-lg px-2.5 py-2"><span className="text-slate-500">anchors:</span> <b className="text-white">{snap.system?.anchorsCount ?? 0}</b></div>
                <div className="ho-subcard rounded-lg px-2.5 py-2"><span className="text-slate-500">approvals_state:</span> <b className="text-white">{snap.system?.approvalsState ?? 0}</b></div>
                <div className="ho-subcard rounded-lg px-2.5 py-2"><span className="text-slate-500">test_proofs:</span> <b className="text-white">{snap.system?.proofs ?? 0}</b></div>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button type="button" className={btnBase} onClick={() => onOpenFile("SYSTEM", "core/config_master.json")}>config_master.json</button>
                <button type="button" className={btnBase} onClick={() => onOpenFile("SYSTEM", "models_router/router_config.json")}>router_config.json</button>
                <button type="button" className={btnBase} onClick={() => onOpenFile("SYSTEM", "logs/anchors.txt")}>anchors.txt</button>
              </div>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}

function GraphifyCanvas({
  graph,
  onOpenFile,
  onGraphify,
  busy,
}: {
  graph: S;
  onOpenFile: (vaultRel: string, ok: boolean) => void;
  onGraphify: () => void;
  busy: boolean;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const nodes: S[] = graph.nodes ?? [];
  const edges: S[] = graph.edges ?? [];

  if (!graph.exists || nodes.length === 0) {
    return (
      <Panel icon={Network} title="05_GRAPH · Graphify İlişki Haritası">
        <EmptyState icon={Network} title="Henüz ilişki haritası oluşturulmadı" desc="Vault'ta onaylı notlar olduğunda Graphify Güncelle düğmesine basarak [[wikilink]] ve birim bağlantılarını türetebilirsiniz." />
        <div className="mt-2 flex justify-center">
          <button type="button" className={btnPrimary} disabled={busy} onClick={onGraphify}>
            <GitBranch className="h-3.5 w-3.5" /> Graphify Oluştur
          </button>
        </div>
      </Panel>
    );
  }

  // Compute deterministic orbital layout (viewBox 900 x 460)
  const W = 900;
  const H = 460;
  const cx = W / 2;
  const cy = H / 2;
  const unitKeys = Array.from(new Set(nodes.map((n) => n.unit)));
  const unitPos = new Map<string, { x: number; y: number; color: string; label: string }>();
  const unitColorMap: Record<string, string> = {
    "01_Icerik_Medya_Marka": "#F472B6",
    "02_Web_SEO_GEO_SaaS": "#38BDF8",
    "03_Pazar_B2B_Eticaret_POD": "#FBBF24",
    "04_Istihbarat_Trend_Analiz": "#A78BFA",
    "05_Yerel_GPU_Medya_Uretimi": "#FB923C",
    "06_Guvenlik_KPI_Sistem": "#34D399",
    "90_EGITIM": "#94A3B8",
  };

  unitKeys.forEach((u, i) => {
    const a = (i / Math.max(1, unitKeys.length)) * Math.PI * 2 - Math.PI / 2;
    unitPos.set(u, {
      x: cx + Math.cos(a) * 120,
      y: cy + Math.sin(a) * 90,
      color: unitColorMap[u] ?? "#818CF8",
      label: u.replace(/^\d+_/, "").slice(0, 14),
    });
  });

  const nodePos = new Map<string, { x: number; y: number; node: S; color: string }>();
  nodes.forEach((n, i) => {
    const a = (i / Math.max(1, nodes.length)) * Math.PI * 2 - Math.PI / 2;
    nodePos.set(n.id, {
      x: cx + Math.cos(a) * 320,
      y: cy + Math.sin(a) * 170,
      node: n,
      color: unitColorMap[n.unit] ?? "#818CF8",
    });
  });

  const linkEdges = edges.filter((e) => e.type === "links_to");

  return (
    <Panel
      icon={Network}
      title="05_GRAPH · Graphify İlişki Haritası"
      subtitle={`Türetilmiş özet · ${nodes.length} not · ${linkEdges.length} [[wikilink]] · son üretim: ${fmtDateTime(graph.generated)}`}
      right={
        <div className="flex items-center gap-2 text-[11px]">
          <CopyHash hash={graph.sha256} len={10} />
          <span className="inline-flex items-center gap-1 text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> {nodes.filter((n) => n.liveOk).length}/{nodes.length}
          </span>
        </div>
      }
    >
      <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#05080F]">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[400px] w-full">
          {/* Subtle orbital rings */}
          <ellipse cx={cx} cy={cy} rx="120" ry="90" fill="none" stroke="rgba(148,163,184,0.08)" strokeDasharray="3 6" />
          <ellipse cx={cx} cy={cy} rx="320" ry="170" fill="none" stroke="rgba(148,163,184,0.08)" strokeDasharray="3 6" />

          {/* Center VAULT core */}
          <circle cx={cx} cy={cy} r="28" fill="rgba(99,102,241,0.12)" stroke="rgba(129,140,248,0.45)" strokeWidth="1.2" />
          <text x={cx} y={cy - 2} textAnchor="middle" fill="#E0E7FF" fontSize="10" fontWeight="700">01_VAULT</text>
          <text x={cx} y={cy + 10} textAnchor="middle" fill="#94A3B8" fontSize="8">BROKER</text>

          {/* Center -> Unit edges */}
          {unitKeys.map((u) => {
            const p = unitPos.get(u)!;
            return <line key={`c-${u}`} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="rgba(148,163,184,0.16)" strokeWidth="1" />;
          })}

          {/* in_unit edges */}
          {nodes.map((n) => {
            const np = nodePos.get(n.id)!;
            const up = unitPos.get(n.unit)!;
            const dim = hover && hover !== n.id && hover !== `unit:${n.unit}`;
            return (
              <line
                key={`u-${n.id}`}
                x1={up.x}
                y1={up.y}
                x2={np.x}
                y2={np.y}
                stroke={np.color}
                strokeOpacity={dim ? 0.08 : 0.28}
                strokeWidth="1.1"
              />
            );
          })}

          {/* links_to wikilink edges */}
          {linkEdges.map((e, i) => {
            const a = nodePos.get(e.from);
            const b = nodePos.get(e.to);
            if (!a || !b) return null;
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2 - 36;
            const hot = hover === e.from || hover === e.to;
            return (
              <path
                key={`l-${i}`}
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke={hot ? "#FBBF24" : "#818CF8"}
                strokeOpacity={hover && !hot ? 0.12 : 0.85}
                strokeWidth={hot ? 2.2 : 1.5}
                className="ho-flow"
              />
            );
          })}

          {/* Unit hub nodes */}
          {unitKeys.map((u) => {
            const p = unitPos.get(u)!;
            return (
              <g key={u} onMouseEnter={() => setHover(`unit:${u}`)} onMouseLeave={() => setHover(null)} className="cursor-default">
                <circle cx={p.x} cy={p.y} r="10" fill="#0B101B" stroke={p.color} strokeWidth="1.8" />
                <text x={p.x} y={p.y + 22} textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontWeight="600">
                  {p.label}
                </text>
              </g>
            );
          })}

          {/* Vault note nodes */}
          {nodes.map((n) => {
            const p = nodePos.get(n.id)!;
            const isHot = hover === n.id;
            return (
              <g
                key={n.id}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => onOpenFile(n.id, n.liveOk)}
                className="cursor-pointer"
              >
                <circle cx={p.x} cy={p.y} r={isHot ? 14 : 11} fill={n.liveOk ? p.color : "#EF4444"} fillOpacity={isHot ? 0.35 : 0.2} stroke={n.liveOk ? p.color : "#EF4444"} strokeWidth={isHot ? 2.2 : 1.5} />
                <circle cx={p.x} cy={p.y} r="4" fill={n.liveOk ? p.color : "#EF4444"} />
                <text x={p.x} y={p.y - 17} textAnchor="middle" fill={isHot ? "#FFFFFF" : "#E2E8F0"} fontSize="10.5" fontWeight={isHot ? "700" : "500"}>
                  {n.title.length > 26 ? n.title.slice(0, 25) + "…" : n.title}
                </text>
                <text x={p.x} y={p.y + 24} textAnchor="middle" fill="#64748B" fontSize="8.5" fontFamily="monospace">
                  {shortHash(n.sha256, 8)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-indigo-400" /> [[wikilink]] bağlantısı</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-slate-500/60" /> birim üyeliği</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" /> hash uyumsuz</span>
        </div>
        <span>Herhangi bir not düğümüne tıklayarak asıl dosyayı açabilirsiniz.</span>
      </div>
    </Panel>
  );
}
