import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, PenLine, Search } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { fmtDate } from '../lib/constants';
import { LevelPill, Skeleton, EmptyState, ErrorBox, PageHeader, inputCls, labelCls, btnPrimary, btnGhost } from '../components/ui';

const LEVELS = ['INFO','SUCCESS','WARN','ERROR','AUDIT'];
export default function Logs() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [level, setLevel] = useState('');
  const [actor, setActor] = useState('');
  const [search, setSearch] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setLoading(true); setErr('');
    try {
      const qs = new URLSearchParams(); if (level) qs.set('level', level); if (actor) qs.set('actor', actor); if (search) qs.set('search', search);
      const d = await apiFetch(`/api/logs${qs.toString() ? '?' + qs.toString() : ''}`); setLogs(d || []);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [level, actor]);
  useEffect(() => { const t = setTimeout(load, 400); return () => clearTimeout(t); }, [search]);
  const actors = Array.from(new Set(logs.map((l: any) => l.actor_code).filter(Boolean)));
  const addNote = async (e: React.FormEvent) => {
    e.preventDefault(); if (!note.trim()) return; setBusy(true); setErr(''); setOk('');
    try { await apiFetch('/api/logs', { method: 'POST', body: JSON.stringify({ actor_code: 'A2', actor_label: 'OZKAN', action: 'MANUAL_AUDIT_NOTE', entity_type: 'note', entity_code: user?.email || '', level: 'AUDIT', message: note.trim() }) }); setNote(''); setOk('Denetim notu eklendi.'); await load(); }
    catch (ex: any) { setErr(ex.message); } finally { setBusy(false); }
  };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `hypeorbit-loglar-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <div>
      <PageHeader title="Log & Aktivite Kayıtları" desc="Her görev, onay, ajan ve ayar değişikliği append-only denetim günlüğüne yazılır. Kayıtlar silinemez; dışa aktarım JSON olarak uygulanır.">
        <button onClick={exportJson} className={btnGhost} aria-label="Logları JSON indir"><Download className="h-4 w-4" /> JSON İndir ({logs.length})</button>
      </PageHeader>
      {err && <div className="mb-4"><ErrorBox msg={err} onRetry={load} /></div>}
      {ok && <p role="status" className="mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{ok}</p>}
      <form onSubmit={addNote} className="mb-5 rounded-3xl border border-slate-800 bg-[#0a101d] p-5" aria-label="Denetim notu ekle">
        <h2 className="flex items-center gap-2 font-bold text-white"><PenLine className="h-5 w-5 text-teal-300" /> Denetim Notu Ekle (OZKAN)</h2>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row"><div className="flex-1"><label htmlFor="log-note" className={labelCls}>Not</label><input id="log-note" value={note} onChange={e => setNote(e.target.value)} className={inputCls} placeholder="Örn. Haftalık güvenlik incelemesi yapıldı, kritik bulgu yok." /></div><button type="submit" disabled={busy || !note.trim()} className={`${btnPrimary} self-end`}>{busy ? 'Ekleniyor…' : 'Günlüğe Yaz'}</button></div>
      </form>
      <div className="mb-5 grid gap-3 rounded-3xl border border-slate-800 bg-[#0a101d] p-4 sm:grid-cols-3" role="search" aria-label="Log filtreleri">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden /><input aria-label="Mesajda ara" value={search} onChange={e => setSearch(e.target.value)} className={`${inputCls} pl-9`} placeholder="Mesaj ara…" /></div>
        <select aria-label="Seviyeye göre filtrele" value={level} onChange={e => setLevel(e.target.value)} className={inputCls}><option value="">Tüm Seviyeler</option>{LEVELS.map(l => <option key={l} value={l}>{l}</option>)}</select>
        <select aria-label="Aktöre göre filtrele" value={actor} onChange={e => setActor(e.target.value)} className={inputCls}><option value="">Tüm Aktörler</option>{actors.map(a => <option key={a} value={a}>{a}</option>)}</select>
      </div>
      {loading ? <Skeleton rows={6} /> : logs.length === 0 ? <EmptyState title="Log bulunamadı" desc="Filtreleri gevşetin. Görev veya onay işlemi yaptığınızda kayıtlar burada oluşur." /> : (
        <ol className="relative space-y-3 border-l-2 border-slate-800 pl-5" aria-label="Aktivite zaman çizelgesi">
          {logs.map((l: any, i: number) => (
            <motion.li key={l.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * 0.03, 0.5) }} className="relative rounded-3xl border border-slate-800 bg-[#0a101d] p-4">
              <span className={`absolute -left-[29px] top-5 h-3 w-3 rounded-full border-2 border-[#060a12] ${l.level === 'ERROR' ? 'bg-rose-400' : l.level === 'WARN' ? 'bg-amber-400' : l.level === 'AUDIT' ? 'bg-violet-400' : l.level === 'SUCCESS' ? 'bg-emerald-400' : 'bg-teal-400'}`} aria-hidden />
              <div className="flex flex-wrap items-center gap-2"><LevelPill level={l.level} /><span className="font-mono text-[11px] font-bold text-teal-300">{l.actor_code}</span><span className="text-xs text-slate-400">{l.actor_label}</span><span className="font-mono text-[11px] text-slate-500">{l.action}</span>{l.entity_code && <span className="rounded-full bg-slate-900 border border-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-400">{l.entity_code}</span>}<span className="ml-auto text-xs text-slate-500">{fmtDate(l.created_at)}</span></div>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{l.message}</p>
              {l.entity_type && <p className="mt-1 text-[11px] text-slate-600">Tür: {l.entity_type} · Kayıt #{l.id}</p>}
            </motion.li>
          ))}
        </ol>
      )}
    </div>
  );
}
