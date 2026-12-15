"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getJson } from "./api";
import { Card, Pill, SectionTitle, ago, btn, btnPrimary, field, fmtBytes, fmtTime, short, type Ui } from "./kit";

type Node = { rel: string; name: string; type: "dir" | "file"; size: number; mtime: string; sha256?: string; graph?: string; children?: number };
type FileRec = { rel: string; name: string; dir: string; size: number; sha256: string; mtime: string; graph: string };
type Preview = { rel: string; sha256: string; size: number; mtime: string; content: string };

const ROOTS = [
  { key: "01_VAULT", label: "01_VAULT", hint: "Kanonik bilgi tabanı" },
  { key: "05_GRAPH", label: "05_GRAPH", hint: "Graphify haritası" },
  { key: "07_PROJELER", label: "07_PROJELER", hint: "Onaylı çıktılar" },
  { key: "06_MEDYA_VE_VERI", label: "06_MEDYA", hint: "Taslak / final" },
  { key: "04_INBOX_ONAY", label: "04_INBOX_ONAY", hint: "Onay bekleyen" },
  { key: "03_OUTBOX_AJAN", label: "03_OUTBOX_AJAN", hint: "Ajan taslakları" },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function VaultView({ units, run, busy }: { units: any; run: Ui["run"]; busy: boolean }) {
  const [root, setRoot] = useState("01_VAULT");
  const [path, setPath] = useState("01_VAULT");
  const [nodes, setNodes] = useState<Node[]>([]);
  const [flat, setFlat] = useState<FileRec[]>([]);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Preview | null>(null);
  const [loading, setLoading] = useState(true);
  const [graphCheck, setGraphCheck] = useState<{ checked: number; mismatches: string[] } | null>(null);

  const load = useCallback(async (p: string) => {
    setLoading(true);
    try {
      const r = await getJson<{ nodes: Node[]; flat: FileRec[] }>(`/api/ho/vault?path=${encodeURIComponent(p)}`);
      setNodes(r.nodes);
      setFlat(r.flat);
      setPath(p);
      setSel(null);
    } catch {
      setNodes([]);
      setFlat([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(root);
  }, [root, load]);

  const files = useMemo(() => (q.trim() ? flat.filter((f) => f.rel.toLowerCase().includes(q.toLowerCase())) : flat), [flat, q]);
  const v = units?.vault ?? { totalFiles: 0, totalBytes: 0, graphNodes: 0, graphEdges: 0, graphGenerated: null, mismatches: [], week: "-", pendingVault: 0, pendingSkill: 0, approveRatio: 0 };

  return (
    <div className="space-y-4">
      <Card>
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[10px] font-semibold tracking-[0.28em] text-emerald-300/90 uppercase">MONSTER · Kanonik Bilgi Tabanı</div>
            <h1 className="mt-1 text-xl font-bold text-white">Vault Durumu ve Denetimi</h1>
            <p className="mt-1 max-w-2xl text-xs text-slate-400">Tüm Vault dosyalarını SHA-256 ve Graphify düğümleriyle karşılaştır. Yazma yalnızca Broker üzerinden ve OZKAN onayıyla yapılır; bu ekran salt-okunur.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={btn} disabled={busy} onClick={async () => { await run("Graphify", "graphify"); load(path); }}>Graphify çalıştır</button>
            <button className={btnPrimary} disabled={busy} onClick={async () => { const r = await run("Graph doğrulama", "graph"); setGraphCheck({ checked: r?.checked ?? 0, mismatches: r?.mismatches ?? [] }); }}>Graph doğrula</button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-5">
          {[
            ["Toplam dosya", String(v.totalFiles), "#34d399"],
            ["Boyut", fmtBytes(v.totalBytes), "#38bdf8"],
            ["Graph node", `${v.graphNodes} / ${v.graphEdges}`, "#818cf8"],
            ["Hash uyuşmazlığı", String(v.mismatches.length), v.mismatches.length ? "#fb7185" : "#34d399"],
            ["Son graphify", v.graphGenerated ? ago(v.graphGenerated) : "yok", "#fbbf24"],
          ].map(([l, val, c], i) => (
            <div key={l} className="ho-inset px-3 py-2 ho-rise" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="text-[9.5px] font-semibold tracking-[0.14em] text-slate-500 uppercase">{l}</div>
              <div className="mt-0.5 truncate text-sm font-bold" style={{ color: c }}>{val}</div>
            </div>
          ))}
        </div>
        {graphCheck && (
          <div className={`mt-3 rounded-lg border px-3 py-2 text-xs ho-fade ${graphCheck.mismatches.length ? "border-rose-400/35 bg-rose-400/10 text-rose-200" : "border-emerald-400/35 bg-emerald-400/10 text-emerald-200"}`}>
            Graph doğrulama: {graphCheck.checked} dosya kontrol edildi · {graphCheck.mismatches.length ? `UYUŞMAZLIK: ${graphCheck.mismatches.join(", ")}` : "tümü doğrulandı"}
          </div>
        )}
        {v.mismatches?.length > 0 && (
          <div className="mt-2 rounded-lg border border-rose-400/30 bg-rose-400/8 px-3 py-2 text-[11px] text-rose-200">
            Uyuşmazlık: {v.mismatches.join(", ")}
          </div>
        )}
      </Card>

      <div className="flex flex-wrap gap-1">
        {ROOTS.map((r) => {
          const on = root === r.key;
          return (
            <button key={r.key} onClick={() => setRoot(r.key)} className={`group relative rounded-lg border px-3 py-1.5 text-left transition ${on ? "border-indigo-400/50 bg-indigo-500/12" : "border-white/10 bg-white/[0.03] hover:border-white/25"}`}>
              <div className={`text-[11px] font-semibold ${on ? "text-white" : "text-slate-300"}`}>{r.label}</div>
              <div className="text-[9.5px] text-slate-500">{r.hint}</div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card>
          <SectionTitle sub={path}>Dizin Ağacı</SectionTitle>
          <div className="max-h-[440px] space-y-1 overflow-y-auto pr-1">
            {path !== root && (
              <button className="mb-1 flex w-full items-center gap-1 rounded px-2 py-1 text-left text-[11px] text-slate-400 hover:bg-white/5" onClick={() => load(path.split("/").slice(0, -1).join("/") || root)}>↑ üst dizin</button>
            )}
            {loading && [0, 1, 2, 3].map((i) => <div key={i} className="ho-skeleton h-7 rounded" />)}
            {!loading && nodes.length === 0 && <p className="py-6 text-center text-[11px] text-slate-500">Dizin boş veya kapsam dışı.</p>}
            {!loading &&
              nodes.map((n, i) => (
                <button
                  key={n.rel}
                  onClick={() => (n.type === "dir" ? load(n.rel) : getJson<Preview>(`/api/ho/vault?file=${encodeURIComponent(n.rel)}`).then(setSel))}
                  className="ho-rise flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left transition hover:bg-white/6"
                  style={{ animationDelay: `${Math.min(i, 12) * 18}ms` }}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className={n.type === "dir" ? "text-indigo-300" : "text-slate-500"}>{n.type === "dir" ? "▸" : "·"}</span>
                    <span className={`truncate text-[11.5px] ${n.type === "dir" ? "text-slate-200" : "text-slate-400"}`}>{n.name}</span>
                  </span>
                  <span className="shrink-0 text-[9.5px] text-slate-600">{n.type === "dir" ? `${n.children} öğe` : fmtBytes(n.size)}</span>
                </button>
              ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <SectionTitle right={<input className={`${field} w-48`} placeholder="Dosya ara…" value={q} onChange={(e) => setQ(e.target.value)} />} sub={`${files.length} dosya · ${fmtBytes(files.reduce((a, b) => a + b.size, 0))}`}>
              Dosyalar
            </SectionTitle>
            <div className="max-h-[300px] overflow-y-auto">
              <table className="w-full text-left text-[11px]">
                <thead className="sticky top-0 bg-[#0a0f1a] text-slate-500"><tr><th className="py-1">Dosya</th><th>SHA-256</th><th>Boyut</th><th>Graph</th><th>Zaman</th></tr></thead>
                <tbody>
                  {files.map((f) => (
                    <tr key={f.rel} className="cursor-pointer border-t border-white/5 hover:bg-white/5" onClick={() => getJson<Preview>(`/api/ho/vault?file=${encodeURIComponent(f.rel)}`).then(setSel)}>
                      <td className="max-w-[220px] truncate py-1.5 text-slate-200">{f.name}</td>
                      <td className="font-mono text-slate-500">{short(f.sha256)}</td>
                      <td className="text-slate-400">{fmtBytes(f.size)}</td>
                      <td><Pill v={f.graph} /></td>
                      <td className="whitespace-nowrap text-slate-500">{fmtTime(f.mtime).slice(0, 16)}</td>
                    </tr>
                  ))}
                  {files.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-slate-500">Dosya yok. Onaylanan vault notları Broker ile buraya yazılır.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <SectionTitle right={sel ? <button className={btn} onClick={() => setSel(null)}>kapat</button> : undefined}>Dosya Önizleme</SectionTitle>
            {!sel && <p className="py-10 text-center text-xs text-slate-500">Soldan veya listeden bir dosya seç.</p>}
            {sel && (
              <div className="ho-fade">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-[10.5px] text-slate-500">
                  <span className="font-mono text-slate-300">{sel.rel}</span>
                  <span className="rounded bg-black/40 px-1.5 py-0.5 font-mono">sha256 {sel.sha256}</span>
                  <span>{fmtBytes(sel.size)}</span>
                  <span>{fmtTime(sel.mtime)}</span>
                </div>
                <pre className="max-h-[340px] overflow-auto whitespace-pre-wrap rounded-lg border border-white/8 bg-black/45 p-3 text-[11.5px] leading-relaxed text-slate-300">{sel.content || "(boş dosya)"}</pre>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
