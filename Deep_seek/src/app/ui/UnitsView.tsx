"use client";

import { useEffect, useState } from "react";
import { getJson } from "./api";
import { Card, Num, Pill, Ring, SectionTitle, Spark, UnitGlyph, ago, btn, btnPrimary, field, fmtBytes, fmtTime, pal, short, type Ui } from "./kit";

type VaultFile = { rel: string; name: string; dir: string; size: number; sha256: string; mtime: string; graph: string };
type UnitCard = {
  id: string;
  name: string;
  vaultDir: string;
  noteFile: string;
  state: string;
  score: number;
  hints: string[];
  orders: { total: number; active: number; done: number; recent: { code: string; title: string; status: string }[] };
  approvals: { pending: number; items: { id: number; title: string; kind: string }[] };
  notes: { week: string; total: number; vaultCandidates: number; skillCandidates: number; recent: { id: number; title: string; tag: string; status: string }[] };
  weeklyNote: { exists: boolean; rel: string; sha256: string | null; size: number };
  vault: { count: number; bytes: number; lastWrite: string | null; files: VaultFile[] };
  graphNodes: number;
  activity: number[];
  lastActivity: string | null;
};
type VaultSummary = {
  week: string;
  totalFiles: number;
  totalBytes: number;
  graphNodes: number;
  graphEdges: number;
  graphGenerated: string | null;
  mismatches: string[];
  pendingVault: number;
  pendingSkill: number;
  approveRatio: number;
};

const DECISIONS: Record<string, [string, string][]> = {
  OUTPUT: [["APPROVE", "Onayla"], ["REVISE", "Revize"], ["REJECT", "Reddet"]],
  HIGHRES_PROMOTION: [["APPROVE_HIGHRES", "APPROVE_HIGHRES"], ["REVISE_DRAFT", "REVISE_DRAFT"], ["REJECT_CANCEL", "REJECT_CANCEL"]],
  OPENCODE_PROMOTION: [["APPROVE", "Canlıya Al"], ["REJECT", "Reddet"]],
  VAULT: [["ONAY_VAULT", "ONAY_VAULT"], ["RED", "RED"]],
  SKILL: [["ONAY_SKILL", "ONAY_SKILL"], ["RED", "RED"]],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function UnitsView({ st, units, run, busy, reloadUnits }: { st: any; run: Ui["run"]; busy: boolean; reloadUnits: () => void; units: { units: UnitCard[]; vault: VaultSummary; updatedAt: string } | null }) {
  const [open, setOpen] = useState<string | null>(null);
  const [detail, setDetail] = useState<UnitCard | null>(null);

  useEffect(() => {
    if (!units || !open) {
      setDetail(null);
      return;
    }
    setDetail(units.units.find((u) => u.id === open) ?? null);
  }, [units, open]);

  if (!units) return <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="ho-skeleton h-52 rounded-2xl" />)}</div>;

  const all = units.units;
  const pending = all.reduce((a, u) => a + u.approvals.pending, 0);
  const active = all.reduce((a, u) => a + u.orders.active, 0);
  const done = all.reduce((a, u) => a + u.orders.done, 0);
  const notes = all.reduce((a, u) => a + u.notes.total, 0);
  const verified = all.flatMap((u) => u.vault.files).filter((f) => f.graph === "DOGRULANDI").length;

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-500/12 via-transparent to-emerald-500/10 p-4 ho-rise">
        <div className="ho-orb h-40 w-40 bg-indigo-500/40" style={{ top: -40, left: "12%" }} />
        <div className="ho-orb h-36 w-36 bg-emerald-500/30" style={{ bottom: -40, right: "8%", animationDelay: "-6s" }} />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[10px] font-semibold tracking-[0.28em] text-indigo-300/90 uppercase">Hermes · Orkestrasyon Görünümü</div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">6 Uzman Birim · Genel Durum</h1>
            <p className="mt-1 max-w-xl text-xs text-slate-400">
              Tüm birimlerin emir, onay, haftalık not ve Vault durumu tek ekranda. Kart seçerek birim çekmecesini aç; Vault dosyalarını SHA-256 ve Graph doğrulamasıyla denetle.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ["Aktif İş", active, "#818cf8"],
              ["Onay Bekleyen", pending, "#fbbf24"],
              ["Vault Dosya", units.vault.totalFiles, "#34d399"],
              ["Graph Doğrulanan", verified, "#38bdf8"],
            ].map(([l, v, c], i) => (
              <div key={l as string} className="ho-inset px-3 py-2 ho-rise" style={{ animationDelay: `${80 * i}ms` }}>
                <div className="text-[9.5px] font-semibold tracking-[0.16em] text-slate-500 uppercase">{l as string}</div>
                <div className="mt-0.5 text-lg font-bold" style={{ color: c as string }}>
                  <Num v={v as number} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {all.map((u, i) => {
          const c = pal(u.id);
          return (
            <button key={u.id} onClick={() => setOpen(u.id)} className="text-left">
              <div className="ho-card ho-rise group relative overflow-hidden p-4" style={{ animationDelay: `${i * 70}ms` }}>
                <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-25 blur-2xl transition group-hover:opacity-45" style={{ background: `radial-gradient(circle, ${c.from}, transparent 70%)` }} />
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border" style={{ borderColor: `${c.from}55`, background: c.soft }}>
                    <UnitGlyph id={u.id} color={c.from} size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] tracking-wider" style={{ color: c.text }}>{u.id}</span>
                      <Pill v={u.state} />
                    </div>
                    <div className="mt-0.5 truncate text-sm font-semibold text-slate-100">{u.name}</div>
                    <div className="truncate text-[10.5px] text-slate-500">{u.vaultDir}</div>
                  </div>
                  <Ring value={u.score} size={52} stroke={5} color={c.ring}>
                    <span className="text-[12px] font-bold text-slate-100 tabular">{u.score}</span>
                    <span className="text-[8px] tracking-wider text-slate-500">HAZIR</span>
                  </Ring>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5">
                  {[
                    ["Emir", u.orders.total],
                    ["Onay", u.approvals.pending],
                    ["Vault", u.vault.count],
                  ].map(([l, v]) => (
                    <div key={l as string} className="ho-inset px-2 py-1.5">
                      <div className="text-[9px] tracking-[0.12em] text-slate-500 uppercase">{l as string}</div>
                      <div className="text-sm font-semibold text-slate-100 tabular">{v as number}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-2 flex items-end justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[10.5px] text-slate-400">
                      <span className={`h-1.5 w-1.5 rounded-full ${u.weeklyNote.exists ? "bg-emerald-400" : "bg-slate-600"}`} />
                      {u.notes.week} notu {u.weeklyNote.exists ? "var" : "yok"}
                    </div>
                    <div className="text-[10.5px] text-slate-500">Son hareket: {ago(u.lastActivity)}</div>
                  </div>
                  <Spark data={u.activity} color={c.from} w={104} h={30} />
                </div>

                {u.hints.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {u.hints.slice(0, 2).map((h) => (
                      <span key={h} className="ho-chip border-amber-400/25 bg-amber-400/10 text-amber-200">{h}</span>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2 text-[10.5px] text-slate-500">
                  <span>{fmtBytes(u.vault.bytes)} · {u.graphNodes} graph node</span>
                  <span className="flex items-center gap-1 text-slate-400 transition group-hover:translate-x-0.5" style={{ color: c.text }}>Detay →</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card delay={120}>
          <SectionTitle sub="01_VAULT + 05_GRAPH tutarlılığı">Vault Sağlığı</SectionTitle>
          <div className="space-y-2 text-xs">
            <Row k="Hafta" v={units.vault.week} />
            <Row k="Toplam dosya" v={`${units.vault.totalFiles} · ${fmtBytes(units.vault.totalBytes)}`} />
            <Row k="Graph node / edge" v={`${units.vault.graphNodes} / ${units.vault.graphEdges}`} />
            <Row k="Son graphify" v={units.vault.graphGenerated ? fmtTime(units.vault.graphGenerated) : "hiç çalışmadı"} />
            <Row k="Hash uyuşmazlığı" v={String(units.vault.mismatches.length)} danger={units.vault.mismatches.length > 0} />
            <Row k="Vault / Skill adayı" v={`${units.vault.pendingVault} / ${units.vault.pendingSkill}`} />
            <div className="pt-1">
              <div className="mb-1 flex justify-between text-[10.5px] text-slate-500"><span>Onaylanan not oranı</span><span>{units.vault.approveRatio}%</span></div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
                <div className="ho-bar-grow h-full rounded-full bg-gradient-to-r from-indigo-400 to-emerald-400" style={{ width: `${units.vault.approveRatio}%` }} />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button className={btn} onClick={() => run("Graphify", "graphify")}>Graphify çalıştır</button>
              <button className={btn} onClick={() => run("Cuma özeti", "friday", { week: units.vault.week })}>Cuma özeti</button>
            </div>
          </div>
        </Card>
        <Card delay={190}>
          <SectionTitle sub="Onay kuyruğu birim dağılımı">Bekleyen Kararlar</SectionTitle>
          <div className="space-y-1.5">
            {all.filter((u) => u.approvals.pending > 0).length === 0 && <p className="py-6 text-center text-xs text-slate-500">Bekleyen onay yok.</p>}
            {all.filter((u) => u.approvals.pending > 0).map((u) => (
              <div key={u.id} className="ho-inset flex items-center justify-between px-2.5 py-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px]" style={{ color: pal(u.id).text }}>{u.id} <Pill v={u.state} /></div>
                  <div className="truncate text-[11px] text-slate-400">{u.approvals.items[0]?.title}</div>
                </div>
                <button className={btn} onClick={() => setOpen(u.id)}>{u.approvals.pending} →</button>
              </div>
            ))}
          </div>
        </Card>
        <Card delay={260}>
          <SectionTitle sub="W50 defterleri">Haftalık Defter Durumu</SectionTitle>
          <div className="grid grid-cols-2 gap-2">
            {all.map((u) => (
              <div key={u.id} className="ho-inset px-2 py-1.5">
                <div className="text-[10px] text-slate-500">{u.id}</div>
                <div className={`text-[11px] font-medium ${u.weeklyNote.exists ? "text-emerald-300" : "text-slate-500"}`}>{u.weeklyNote.exists ? "● yazıldı" : "○ boş"}</div>
                <div className="truncate text-[9.5px] text-slate-500">{u.notes.total} not · {u.notes.vaultCandidates + u.notes.skillCandidates} aday</div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between text-[10.5px] text-slate-500">
            <span>Toplam not: {notes}</span>
            <span>Tamamlanan iş: {done}</span>
          </div>
        </Card>
      </div>

      {detail && (
        <Drawer unit={detail} onClose={() => setOpen(null)} run={run} busy={busy} reloadUnits={reloadUnits} orders={st.orders} />
      )}
    </div>
  );
}

function Row({ k, v, danger }: { k: string; v: string; danger?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/5 pb-1.5">
      <span className="text-slate-500">{k}</span>
      <span className={`text-right font-medium ${danger ? "text-rose-300" : "text-slate-200"}`}>{v}</span>
    </div>
  );
}

type TabKey = "ozet" | "emirler" | "onaylar" | "notlar" | "vault";
const TABS: { key: TabKey; label: string }[] = [
  { key: "ozet", label: "Özet" },
  { key: "emirler", label: "Emirler" },
  { key: "onaylar", label: "Onaylar" },
  { key: "notlar", label: "Notlar" },
  { key: "vault", label: "Vault" },
];

function Drawer({ unit, onClose, run, busy, reloadUnits, orders }: { unit: UnitCard; onClose: () => void; run: Ui["run"]; busy: boolean; reloadUnits: () => void; orders: { unit: string; code: string; title: string; status: string; kind: string }[] }) {
  const [tab, setTab] = useState<TabKey>("ozet");
  const [preview, setPreview] = useState<{ rel: string; content: string; sha256: string } | null>(null);
  const c = pal(unit.id);
  const unitOrders = orders.filter((o) => o.unit === unit.id);

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/65 backdrop-blur-sm ho-fade" onClick={onClose} />
      <aside className="ho-drawer relative flex h-full w-full max-w-2xl flex-col border-l border-white/12 bg-[#080c16]/98 shadow-2xl">
        <div className="relative overflow-hidden border-b border-white/10 p-4">
          <div className="ho-orb h-32 w-32" style={{ background: c.from, top: -50, right: 20 }} />
          <div className="relative flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border" style={{ borderColor: `${c.from}66`, background: c.soft }}>
              <UnitGlyph id={unit.id} color={c.from} size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs" style={{ color: c.text }}>{unit.id}</span>
                <Pill v={unit.state} />
              </div>
              <h2 className="truncate text-lg font-bold text-white">{unit.name}</h2>
              <p className="truncate text-[11px] text-slate-500">Vault: 01_VAULT/{unit.vaultDir} · Defter: {unit.weeklyNote.rel.split("/").at(-1)}</p>
            </div>
            <Ring value={unit.score} size={58} stroke={6} color={c.ring}>
              <span className="text-sm font-bold text-white tabular">{unit.score}</span>
            </Ring>
            <button className="rounded-md px-2 py-1 text-slate-400 hover:bg-white/10 hover:text-white" onClick={onClose} aria-label="Kapat">✕</button>
          </div>
        </div>

        <div className="border-b border-white/8 px-3 pt-2">
          <div className="flex gap-1">
            {TABS.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)} className={`relative px-3 py-2 text-xs font-medium transition ${tab === t.key ? "text-white" : "text-slate-400 hover:text-slate-200"}`}>
                {t.label}
                {t.key === "onaylar" && unit.approvals.pending > 0 && <span className="ml-1 rounded-full bg-amber-400 px-1.5 text-[10px] font-bold text-black">{unit.approvals.pending}</span>}
                {t.key === "vault" && <span className="ml-1 text-[10px] text-slate-500">{unit.vault.count}</span>}
                {tab === t.key && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-gradient-to-r from-indigo-400 to-violet-400" />}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 text-sm">
          {tab === "ozet" && (
            <div className="space-y-3 ho-fade">
              <div className="grid grid-cols-2 gap-2">
                {[
                  ["Emir", unit.orders.total, "toplam"],
                  ["Aktif", unit.orders.active, "kuyrukta/onayda"],
                  ["Tamamlanan", unit.orders.done, "broker sonrası"],
                  ["Onay bekleyen", unit.approvals.pending, "OZKAN kararı"],
                  ["Defter notu", unit.notes.total, unit.notes.week],
                  ["Vault dosyası", unit.vault.count, fmtBytes(unit.vault.bytes)],
                ].map(([l, v, h]) => (
                  <div key={l as string} className="ho-inset px-3 py-2">
                    <div className="text-[10px] tracking-wide text-slate-500 uppercase">{l as string}</div>
                    <div className="text-lg font-semibold text-white tabular">{v as number}</div>
                    <div className="text-[10px] text-slate-500">{h as string}</div>
                  </div>
                ))}
              </div>
              <div className="ho-inset p-3">
                <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400"><span>Haftalık not ({unit.notes.week})</span>{unit.weeklyNote.exists ? <Pill v="OK" /> : <Pill v="UYARI" />}</div>
                {unit.weeklyNote.exists ? (
                  <div className="space-y-1 text-[11px] text-slate-400">
                    <div className="flex justify-between gap-2"><span className="text-slate-500">Dosya</span><span className="truncate font-mono">{unit.weeklyNote.rel.split("/").at(-1)}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">SHA-256</span><span className="font-mono">{short(unit.weeklyNote.sha256)}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Boyut</span><span>{fmtBytes(unit.weeklyNote.size)}</span></div>
                  </div>
                ) : (
                  <p className="text-[11px] text-amber-200">Bu hafta için birim notu henüz yazılmadı. “Notlar” sekmesinden ekleyebilirsin.</p>
                )}
              </div>
              <div className="ho-inset p-3">
                <div className="mb-1 text-[11px] text-slate-400">Uyarılar</div>
                {unit.hints.length ? (
                  <ul className="space-y-1 text-[11px] text-amber-200">
                    {unit.hints.map((h) => <li key={h}>⚠ {h}</li>)}
                  </ul>
                ) : (
                  <p className="text-[11px] text-emerald-300">Bilinen sorun yok. Son hareket: {ago(unit.lastActivity)}</p>
                )}
              </div>
            </div>
          )}

          {tab === "emirler" && (
            <div className="space-y-1.5 ho-fade">
              {unitOrders.length === 0 && <p className="py-8 text-center text-xs text-slate-500">Bu birime ait emir yok.</p>}
              {unitOrders.map((o) => (
                <div key={o.code} className="ho-inset flex items-center justify-between gap-2 px-3 py-2">
                  <div className="min-w-0">
                    <div className="truncate text-[12px] text-slate-200">{o.title}</div>
                    <div className="font-mono text-[10px] text-slate-500">{o.code} · {o.kind}</div>
                  </div>
                  <Pill v={o.status} />
                </div>
              ))}
            </div>
          )}

          {tab === "onaylar" && (
            <div className="space-y-2 ho-fade">
              {unit.approvals.pending === 0 && <p className="py-8 text-center text-xs text-slate-500">Bekleyen onay yok. Yeni adaylar Cuma özetiyle gelir.</p>}
              {unit.approvals.items.map((a) => (
                <div key={a.id} className="ho-inset p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-[12px] text-slate-100">#{a.id} · {a.title}</div>
                      <div className="mt-1"><Pill v={a.kind} /></div>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(DECISIONS[a.kind] ?? DECISIONS.VAULT).map(([d, l]) => (
                      <button key={d} disabled={busy} className={d.startsWith("APPROVE") || d.startsWith("ONAY") ? btnPrimary : btn} onClick={async () => { await run(`${l} #${a.id}`, "decide", { id: a.id, decision: d }); reloadUnits(); }}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-[10.5px] text-slate-500">Kararlar yalnızca OZKAN tarafından verilebilir; Broker onaylı yazımı SHA-256 ile yapar.</p>
            </div>
          )}

          {tab === "notlar" && (
            <div className="space-y-2 ho-fade">
              {unit.notes.recent.length === 0 && <p className="py-8 text-center text-xs text-slate-500">Bu birim için not yok.</p>}
              {unit.notes.recent.map((n) => (
                <div key={n.id} className="ho-inset flex items-center justify-between gap-2 px-3 py-2">
                  <div className="min-w-0">
                    <div className="truncate text-[12px] text-slate-200">{n.title}</div>
                    <div className="text-[10px] text-slate-500">#{n.id} · {n.status}</div>
                  </div>
                  <Pill v={n.tag} />
                </div>
              ))}
            </div>
          )}

          {tab === "vault" && (
            <div className="space-y-2 ho-fade">
              <div className="ho-inset flex items-center justify-between px-3 py-2 text-[11px] text-slate-400">
                <span>01_VAULT/{unit.vaultDir}</span>
                <span>{unit.vault.count} dosya · {fmtBytes(unit.vault.bytes)}</span>
              </div>
              {unit.vault.files.length === 0 && <p className="py-8 text-center text-xs text-slate-500">Vault'ta dosya yok. Onaylanan VAULT_ADAY notları Broker tarafından buraya yazılır.</p>}
              {unit.vault.files.map((f) => (
                <div key={f.rel} className="ho-inset px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-[12px] text-slate-200">{f.name}</div>
                      <div className="font-mono text-[10px] text-slate-500">{short(f.sha256)} · {fmtBytes(f.size)} · {fmtTime(f.mtime)}</div>
                    </div>
                    <Pill v={f.graph} />
                  </div>
                  <div className="mt-1.5 flex gap-1.5">
                    <button className={btn} onClick={async () => { const r = await getJson<{ rel: string; content: string; sha256: string }>(`/api/ho/vault?file=${encodeURIComponent(f.rel)}`); setPreview(r); }}>Önizle</button>
                  </div>
                </div>
              ))}
              {preview && (
                <div className="ho-inset p-3">
                  <div className="mb-1 flex items-center justify-between text-[10.5px] text-slate-500">
                    <span className="truncate font-mono">{preview.rel}</span>
                    <button className="text-slate-400 hover:text-white" onClick={() => setPreview(null)}>kapat ✕</button>
                  </div>
                  <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded bg-black/50 p-2 text-[11px] text-slate-300">{preview.content}</pre>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="border-t border-white/8 px-4 py-2 text-[10.5px] text-slate-500">
          Yalnızca Broker yazar · yazma sınırı varsayılan-red · <span className="font-mono">{unit.id}</span> · {unit.graphNodes} graph node
        </div>
      </aside>
    </div>
  );
}
