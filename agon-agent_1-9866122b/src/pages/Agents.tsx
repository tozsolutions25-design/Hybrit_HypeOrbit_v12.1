import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Bot, Check, X, OctagonX, Play, ListTodo, X as XIcon } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { AGENT_STATUS_LABEL, fmtDate } from '../lib/constants';
import { StatusPill, ResultPill, ProgressBar, Skeleton, ErrorBox, PageHeader, btnPrimary, btnGhost } from '../components/ui';

const STATUSES = ['ACTIVE','IDLE','PAUSED','STOPPED','BLOCKED'];

export default function Agents() {
  const [agents, setAgents] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const load = async () => {
    setLoading(true); setErr('');
    try { const [a, t] = await Promise.all([apiFetch('/api/agents'), apiFetch('/api/tasks')]); setAgents(a || []); setTasks(t || []); } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const changeStatus = async (agent: any, status: string) => {
    setErr(''); setOk('');
    try { await apiFetch('/api/agents', { method: 'PUT', body: JSON.stringify({ id: agent.id, status, actor_code: 'A2', actor_label: 'OZKAN' }) }); setOk(`${agent.code} durumu ${AGENT_STATUS_LABEL[status]} olarak güncellendi.`); await load(); }
    catch (e: any) { setErr(e.message); }
  };
  const taskCount = (code: string) => tasks.filter((t: any) => t.assigned_agent_code === code).length;
  const activeCount = (code: string) => tasks.filter((t: any) => t.assigned_agent_code === code && !['COMPLETED','CANCELLED'].includes(t.status)).length;
  if (loading) return <><PageHeader title="Ajanlar & Birimler" desc="Yükleniyor…" /><Skeleton rows={4} /></>;
  return (
    <div>
      <PageHeader title="Ajanlar & Birimler" desc="OZKAN (A2) nihai yetkili, HERMES (A1) koordinatör, BIRIM-01..05 görev birimleridir. Durum değişiklikleri denetim günlüğüne yazılır. A2 durumu kilitlidir." />
      {err && <div className="mb-4"><ErrorBox msg={err} onRetry={load} /></div>}
      {ok && <p role="status" className="mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{ok}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence>
          {agents.map((a: any, i: number) => (
            <motion.article key={a.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`rounded-3xl border p-5 ${a.code === 'A2' ? 'border-amber-500/40 bg-[#14100a]' : a.code === 'A1' ? 'border-teal-500/30 bg-[#0a101d]' : 'border-slate-800 bg-[#0a101d]'}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${a.code === 'A2' ? 'bg-amber-400 text-slate-950' : 'bg-teal-500/15 text-teal-300 border border-teal-500/30'}`}>{a.code === 'A2' ? <Crown className="h-6 w-6" /> : <Bot className="h-6 w-6" />}</span>
                  <div><p className="font-mono text-xs font-bold text-teal-300">{a.code}</p><h2 className="text-lg font-bold leading-tight text-white">{a.display_name}</h2></div>
                </div><StatusPill status={a.status} />
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-200">{a.role_label}</p>
              <p className="text-xs font-medium text-teal-200/90">{a.unit_label}</p>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">{a.responsibility}</p>
              <div className="mt-3.5 flex items-center gap-2" aria-label={`Yük %${a.current_load}`}><ProgressBar value={a.current_load} tone={a.code === 'A2' ? 'amber' : 'teal'} /><span className="text-xs font-mono text-slate-400">%{a.current_load ?? 0}</span></div>
              <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Yetenekler">
                {(a.capabilities || []).map((c: string) => <span key={c} className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300">{c}</span>)}
              </div>
              <ul className="mt-3.5 space-y-1.5 text-xs" aria-label="Yetki bayrakları">
                <li className="flex items-center gap-2">{a.can_approve ? <Check className="h-4 w-4 text-emerald-300" aria-hidden /> : <X className="h-4 w-4 text-slate-500" aria-hidden />}<span className={a.can_approve ? 'text-emerald-200 font-semibold' : 'text-slate-400'}>Onay verebilir {a.can_approve ? '(yalnızca A2)' : ''}</span></li>
                <li className="flex items-center gap-2">{a.can_coordinate ? <Check className="h-4 w-4 text-teal-300" aria-hidden /> : <X className="h-4 w-4 text-slate-500" aria-hidden />}<span className="text-slate-300">Görev koordine edebilir</span></li>
                <li className="flex items-center gap-2">{a.can_stop_all ? <Check className="h-4 w-4 text-rose-300" aria-hidden /> : <X className="h-4 w-4 text-slate-500" aria-hidden />}<span className="text-slate-300">Durdurma yetkisi (BIRIM-05 / A2)</span></li>
              </ul>
              <p className="mt-3 text-xs text-slate-500">{taskCount(a.code)} görev · {activeCount(a.code)} aktif · Kayıt: {fmtDate(a.created_at)}</p>
              {a.code === 'A2' ? <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200">Kilitli: Nihai yetkili durdurulamaz veya pasife alınamaz.</p> : (
                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <label htmlFor={`st-${a.id}`} className="sr-only">{a.code} durumunu değiştir</label>
                  <select id={`st-${a.id}`} value={a.status} onChange={e => changeStatus(a, e.target.value)} className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-teal-400 focus:outline-none" aria-label={`${a.code} durumu`}>
                    {STATUSES.map(s => <option key={s} value={s}>{AGENT_STATUS_LABEL[s]}</option>)}
                  </select>
                  {a.status === 'STOPPED' ? <button onClick={() => changeStatus(a, 'ACTIVE')} className={btnGhost}><Play className="h-4 w-4" /> Başlat</button> : <button onClick={() => changeStatus(a, 'STOPPED')} className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/20" aria-label={`${a.code} durdur`}><OctagonX className="h-4 w-4" /> Durdur</button>}
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => setSelected(a)} className={btnGhost}>Ajan Detayı</button>
                {a.code !== 'A2' && <Link to={`/gorevler?agent=${a.code}`} className={`${btnPrimary} !px-3.5`}><ListTodo className="h-4 w-4" /> Görev Ata / Gör</Link>}
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={`${selected.code} ajan detayı`}>
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-700 bg-[#0a101d] p-5 sm:rounded-3xl sm:p-6">
              <div className="flex items-start justify-between gap-3"><div><p className="font-mono text-xs font-bold text-teal-300">{selected.code} · {selected.command_level}</p><h2 className="mt-1 text-xl font-bold text-white">{selected.display_name}</h2><p className="text-sm text-teal-200">{selected.unit_label}</p></div><button onClick={() => setSelected(null)} aria-label="Kapat" className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"><XIcon className="h-5 w-5" /></button></div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{selected.responsibility}</p>
              {selected.note && <p className="mt-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs leading-relaxed text-slate-400">{selected.note}</p>}
              <div className="mt-4 flex flex-wrap gap-1.5">{(selected.capabilities || []).map((c: string) => <span key={c} className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300">{c}</span>)}</div>
              <h3 className="mt-5 font-bold text-white">Bu birime atanan görevler ({taskCount(selected.code)})</h3>
              <ul className="mt-2.5 space-y-2">
                {tasks.filter((t: any) => t.assigned_agent_code === selected.code).map((t: any) => (
                  <li key={t.id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/50 px-3.5 py-2.5 text-sm"><span className="font-mono text-xs text-teal-300">{t.code}</span><span className="min-w-0 flex-1 truncate text-slate-200">{t.title}</span><StatusPill status={t.status} /><ResultPill result={t.result} /></li>
                ))}
                {taskCount(selected.code) === 0 && <li className="text-sm text-slate-500">Atanmış görev yok.</li>}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                {selected.code !== 'A2' && <Link to={`/gorevler?agent=${selected.code}`} onClick={() => setSelected(null)} className={btnPrimary}><ListTodo className="h-4 w-4" /> Bu Birime Görev Ata</Link>}
                <button onClick={() => setSelected(null)} className={btnGhost}>Kapat</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
