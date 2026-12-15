import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, RotateCcw, Trash2, X, Save, ShieldAlert, Workflow } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { TASK_STATUSES, TASK_RESULTS, STATUS_LABEL, RESULT_LABEL, UNIT_CHANNELS, fmtDate } from '../lib/constants';
import { StatusPill, ResultPill, PriorityPill, ProgressBar, Skeleton, EmptyState, ErrorBox, PageHeader, inputCls, labelCls, btnPrimary, btnGhost } from '../components/ui';

const LIFECYCLE = ['BACKLOG','QUEUED','IN_PROGRESS','IN_REVIEW','COMPLETED'];

export default function Tasks() {
  const [params] = useSearchParams();
  const [tasks, setTasks] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [search, setSearch] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [fResult, setFResult] = useState('');
  const [fAgent, setFAgent] = useState(params.get('agent') || '');
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', assigned_agent_code: params.get('agent') || 'BIRIM-01', priority: 'NORMAL', channel: UNIT_CHANNELS[0], requires_approval: false, risk_level: 'HIGH', due_label: '' });
  const [edit, setEdit] = useState<any>(null);

  const load = async () => {
    setLoading(true); setErr('');
    try {
      const qs = new URLSearchParams();
      if (fStatus) qs.set('status', fStatus); if (fResult) qs.set('result', fResult); if (fAgent) qs.set('agent', fAgent); if (search) qs.set('search', search);
      const [t, a] = await Promise.all([apiFetch(`/api/tasks${qs.toString() ? '?' + qs.toString() : ''}`), apiFetch('/api/agents')]);
      setTasks(t || []); setAgents(a || []);
      if (selected) { const fresh = (t || []).find((x: any) => x.id === selected.id); if (fresh) setSelected(fresh); }
    } catch (e: any) { setErr(e.message || 'Görevler yüklenemedi'); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [fStatus, fResult, fAgent]);
  useEffect(() => { const t = setTimeout(load, 400); return () => clearTimeout(t); }, [search]);
  useEffect(() => { if (params.get('agent') && !showForm) { setForm(f => ({ ...f, assigned_agent_code: params.get('agent') || f.assigned_agent_code })); } }, [params]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault(); if (!form.title.trim()) { setErr('Görev başlığı zorunludur.'); return; }
    setBusy(true); setErr(''); setOk('');
    try {
      const agent = agents.find((a: any) => a.code === form.assigned_agent_code);
      await apiFetch('/api/tasks', { method: 'POST', body: JSON.stringify({ ...form, assigned_agent_id: agent?.id || null, created_by: 'HERMES (A1)', created_by_code: 'A1' }) });
      setOk(form.requires_approval ? 'Görev oluşturuldu ve OZKAN (A2) onay merkezine gönderildi. Onay olmadan tamamlanamaz.' : 'Görev oluşturuldu ve ilgili birime atandı.');
      setForm({ title: '', description: '', assigned_agent_code: 'BIRIM-01', priority: 'NORMAL', channel: UNIT_CHANNELS[0], requires_approval: false, risk_level: 'HIGH', due_label: '' });
      setShowForm(false); await load();
    } catch (ex: any) { setErr(ex.message || 'Görev oluşturulamadı'); } finally { setBusy(false); }
  };
  const openDetail = (t: any) => { setSelected(t); setEdit({ status: t.status, result: t.result || '', progress: t.progress ?? 0, priority: t.priority, output_summary: t.output_summary || '', assigned_agent_code: t.assigned_agent_code }); setErr(''); setOk(''); };
  const saveDetail = async (e: React.FormEvent) => {
    e.preventDefault(); if (!selected || !edit) return; setBusy(true); setErr(''); setOk('');
    try {
      await apiFetch('/api/tasks', { method: 'PUT', body: JSON.stringify({ id: selected.id, status: edit.status, result: edit.result || null, progress: Number(edit.progress), priority: edit.priority, output_summary: edit.output_summary, assigned_agent_code: edit.assigned_agent_code, actor_code: edit.assigned_agent_code }) });
      setOk('Görev güncellendi ve denetim günlüğüne yazıldı.'); await load();
    } catch (ex: any) { setErr(ex.message || 'Kaydedilemedi'); } finally { setBusy(false); }
  };
  const retry = async (t: any) => {
    setBusy(true); setErr(''); setOk('');
    try { await apiFetch('/api/tasks', { method: 'PUT', body: JSON.stringify({ id: t.id, action: 'retry' }) }); setOk(`${t.code} yeniden kuyruğa alındı (deneme ${(t.retry_count || 0) + 1}/3).`); await load(); }
    catch (ex: any) { setErr(ex.message); } finally { setBusy(false); }
  };
  const remove = async (t: any) => {
    if (!confirm(`${t.code} görevi silinsin mi? Bu işlem denetim özetinde görünür.`)) return;
    try { await apiFetch('/api/tasks', { method: 'DELETE', body: JSON.stringify({ id: t.id }) }); setSelected(null); await load(); } catch (ex: any) { setErr(ex.message); }
  };
  const counts = useMemo(() => { const m: Record<string, number> = {}; tasks.forEach((t: any) => { m[t.status] = (m[t.status] || 0) + 1; }); return m; }, [tasks]);
  const stepIdx = selected ? LIFECYCLE.indexOf(selected.status) : -1;

  return (
    <div>
      <PageHeader title="Görevler" desc="HERMES (A1) görevleri BIRIM-01..05’e atar; yaşam döngüsü ve sonuç enum’ları burada izlenir. En fazla 3 deneme (retry) vardır. Onay gerektiren görevler OZKAN (A2) kararı olmadan tamamlanamaz.">
        <button onClick={() => setShowForm(v => !v)} className={btnPrimary} aria-expanded={showForm}><Plus className="h-4 w-4" /> Yeni Görev Ata</button>
      </PageHeader>
      {err && <div className="mb-4"><ErrorBox msg={err} onRetry={load} /></div>}
      {ok && <p role="status" className="mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{ok}</p>}
      <div className="mb-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5" aria-label="Durum özeti">
        {LIFECYCLE.map(s => <button key={s} onClick={() => setFStatus(fStatus === s ? '' : s)} className={`rounded-2xl border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${fStatus === s ? 'border-teal-400 bg-teal-500/15' : 'border-slate-800 bg-[#0a101d] hover:border-slate-600'}`} aria-pressed={fStatus === s}><p className="text-xl font-bold text-white">{counts[s] || 0}</p><p className="text-[11px] font-medium text-slate-400">{STATUS_LABEL[s]}</p></button>)}
      </div>
      <AnimatePresence>
        {showForm && (
          <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={create} className="mb-5 overflow-hidden rounded-3xl border border-teal-500/25 bg-[#0a101d]" aria-label="Yeni görev formu">
            <div className="space-y-4 p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-bold text-white"><Workflow className="h-5 w-5 text-teal-300" /> HERMES (A1) tarafından görev atama</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><label htmlFor="t-title" className={labelCls}>Görev Başlığı *</label><input id="t-title" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className={inputCls} placeholder="Örn. Marka içerik takvimi taslağı hazırla" /></div>
                <div className="sm:col-span-2"><label htmlFor="t-desc" className={labelCls}>Açıklama</label><textarea id="t-desc" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className={inputCls} placeholder="Beklenen çıktı, kapsam ve kabul ölçütü…" /></div>
                <div><label htmlFor="t-agent" className={labelCls}>Atanacak Birim</label><select id="t-agent" value={form.assigned_agent_code} onChange={e => setForm({ ...form, assigned_agent_code: e.target.value })} className={inputCls}>{agents.filter((a: any) => a.code !== 'A2').map((a: any) => <option key={a.id} value={a.code}>{a.code} — {a.display_name} ({a.unit_label})</option>)}</select></div>
                <div><label htmlFor="t-channel" className={labelCls}>Kanal</label><select id="t-channel" value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value })} className={inputCls}>{UNIT_CHANNELS.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                <div><label htmlFor="t-pri" className={labelCls}>Öncelik</label><select id="t-pri" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className={inputCls}><option value="LOW">Düşük</option><option value="NORMAL">Normal</option><option value="HIGH">Yüksek</option><option value="CRITICAL">Kritik</option></select></div>
                <div><label htmlFor="t-due" className={labelCls}>Hedef / Not (örn. Cuma 17:00)</label><input id="t-due" value={form.due_label} onChange={e => setForm({ ...form, due_label: e.target.value })} className={inputCls} placeholder="Opsiyonel" /></div>
              </div>
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                <input type="checkbox" checked={form.requires_approval} onChange={e => setForm({ ...form, requires_approval: e.target.checked })} className="mt-1 h-4 w-4 accent-amber-400" />
                <span><span className="flex items-center gap-2 text-sm font-bold text-amber-200"><ShieldAlert className="h-4 w-4" /> OZKAN (A2) onayı gerektir (dış etkili / riskli işlem)</span><span className="mt-0.5 block text-xs leading-relaxed text-slate-400">İşaretlenirse görev <span className="font-mono">PENDING_APPROVAL</span> olur ve Onay Merkezi’ne düşer. HERMES veya birim bu görevi kendi başına tamamlayamaz.</span></span>
              </label>
              {form.requires_approval && <div className="max-w-xs"><label htmlFor="t-risk" className={labelCls}>Onay Risk Düzeyi</label><select id="t-risk" value={form.risk_level} onChange={e => setForm({ ...form, risk_level: e.target.value })} className={inputCls}><option value="MEDIUM">Orta</option><option value="HIGH">Yüksek</option><option value="CRITICAL">Kritik</option></select></div>}
              <div className="flex flex-wrap gap-2"><button type="submit" disabled={busy} className={btnPrimary}><Plus className="h-4 w-4" />{busy ? 'Oluşturuluyor…' : 'Görevi Oluştur ve Ata'}</button><button type="button" onClick={() => setShowForm(false)} className={btnGhost}>Vazgeç</button></div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      <div className="mb-5 grid gap-3 rounded-3xl border border-slate-800 bg-[#0a101d] p-4 sm:grid-cols-2 lg:grid-cols-4" role="search" aria-label="Görev filtreleri">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden /><input aria-label="Görev ara" value={search} onChange={e => setSearch(e.target.value)} className={`${inputCls} pl-9`} placeholder="Başlık ara…" /></div>
        <select aria-label="Duruma göre filtrele" value={fStatus} onChange={e => setFStatus(e.target.value)} className={inputCls}><option value="">Tüm Durumlar</option>{TASK_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABEL[s]} ({s})</option>)}</select>
        <select aria-label="Sonuca göre filtrele" value={fResult} onChange={e => setFResult(e.target.value)} className={inputCls}><option value="">Tüm Sonuçlar</option>{TASK_RESULTS.map(r => <option key={r} value={r}>{RESULT_LABEL[r]}</option>)}</select>
        <select aria-label="Birime göre filtrele" value={fAgent} onChange={e => setFAgent(e.target.value)} className={inputCls}><option value="">Tüm Birimler</option>{agents.map((a: any) => <option key={a.id} value={a.code}>{a.code} — {a.display_name}</option>)}</select>
      </div>
      {loading ? <Skeleton rows={5} /> : tasks.length === 0 ? <EmptyState title="Görev bulunamadı" desc="Filtreleri genişletin veya HERMES olarak yeni görev atayın." action={<button onClick={() => setShowForm(true)} className={`${btnPrimary} mt-4`}><Plus className="h-4 w-4" /> Yeni Görev</button>} /> : (
        <ul className="space-y-3">
          <AnimatePresence>
            {tasks.map((t: any, i: number) => (
              <motion.li key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.4) }}>
                <div className="rounded-3xl border border-slate-800 bg-[#0a101d] p-4 hover:border-slate-600 sm:p-5">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs font-bold text-teal-300">{t.code}</span><PriorityPill v={t.priority} />{t.requires_approval && <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300"><ShieldAlert className="h-3 w-3" /> A2 ONAYI GEREKLİ</span>}</p>
                      <button onClick={() => openDetail(t)} className="mt-1.5 block text-left text-base font-bold text-white hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 rounded" aria-label={`${t.code} detayını aç`}>{t.title}</button>
                      <p className="mt-0.5 line-clamp-2 text-sm text-slate-400">{t.description || 'Açıklama girilmedi.'}</p>
                      <p className="mt-2 text-xs text-slate-500">{t.assigned_agent_code} · {t.channel} · {fmtDate(t.created_at)}{t.due_label ? ` · Hedef: ${t.due_label}` : ''} · Deneme {t.retry_count || 0}/3</p>
                    </div>
                    <div className="flex flex-col items-end gap-2"><StatusPill status={t.status} /><ResultPill result={t.result} /></div>
                  </div>
                  <div className="mt-3 flex items-center gap-3"><ProgressBar value={t.progress} tone={t.status === 'BLOCKED' || t.result === 'FAIL' ? 'rose' : t.result === 'PENDING_APPROVAL' ? 'amber' : 'teal'} /><span className="text-xs font-mono text-slate-400">%{t.progress ?? 0}</span></div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => openDetail(t)} className={btnGhost}>Detay & Yaşam Döngüsü</button>
                    <button onClick={() => retry(t)} disabled={busy || (t.retry_count || 0) >= 3} className={btnGhost} aria-label={`${t.code} görevi yeniden dene`}><RotateCcw className="h-4 w-4" /> Yeniden Dene ({t.retry_count || 0}/3)</button>
                    <button onClick={() => remove(t)} className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300" aria-label={`${t.code} sil`}><Trash2 className="h-4 w-4" /> Sil</button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      <AnimatePresence>
        {selected && edit && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={`${selected.code} görev detayı`}>
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-700 bg-[#0a101d] p-5 sm:rounded-3xl sm:p-6">
              <div className="flex items-start justify-between gap-3"><div><p className="font-mono text-xs font-bold text-teal-300">{selected.code} · {selected.assigned_agent_code}</p><h2 className="mt-1 text-xl font-bold text-white">{selected.title}</h2><p className="mt-1 text-sm text-slate-400">{selected.description}</p></div><button onClick={() => setSelected(null)} aria-label="Kapat" className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"><X className="h-5 w-5" /></button></div>
              <ol className="mt-5 flex items-center gap-1" aria-label="Yaşam döngüsü adımları">
                {LIFECYCLE.map((s, idx) => (
                  <li key={s} className="flex flex-1 items-center gap-1">
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${idx <= stepIdx ? 'border-teal-400 bg-teal-500 text-slate-950' : 'border-slate-700 bg-slate-900 text-slate-500'}`} aria-current={idx === stepIdx ? 'step' : undefined}>{idx + 1}</span>
                    <span className="hidden text-[10px] font-medium text-slate-400 md:block">{STATUS_LABEL[s]}</span>
                    {idx < LIFECYCLE.length - 1 && <span className={`h-0.5 flex-1 rounded ${idx < stepIdx ? 'bg-teal-400' : 'bg-slate-800'}`} aria-hidden />}
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-slate-500">Mevcut durum: <strong className="text-slate-200">{STATUS_LABEL[selected.status]} ({selected.status})</strong> · Deneme: <strong className="text-slate-200">{selected.retry_count || 0}/3</strong> · Oluşturan: {selected.created_by}</p>
              {selected.requires_approval && <p className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" /> Bu görev onay gerektirir. Sonuç <span className="font-mono">PENDING_APPROVAL</span> iken COMPLETED yapılamaz; karar Onay Merkezi’nde yalnızca OZKAN (A2) tarafından verilir.</p>}
              <form onSubmit={saveDetail} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label htmlFor="d-status" className={labelCls}>Durum (status)</label><select id="d-status" value={edit.status} onChange={e => setEdit({ ...edit, status: e.target.value })} className={inputCls}>{TASK_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABEL[s]} ({s})</option>)}</select></div>
                  <div><label htmlFor="d-result" className={labelCls}>Sonuç (result enum)</label><select id="d-result" value={edit.result} onChange={e => setEdit({ ...edit, result: e.target.value })} className={inputCls}><option value="">— Sonuç atanmadı —</option>{TASK_RESULTS.map(r => <option key={r} value={r}>{RESULT_LABEL[r]}</option>)}</select></div>
                  <div><label htmlFor="d-agent" className={labelCls}>Yeniden Ata</label><select id="d-agent" value={edit.assigned_agent_code} onChange={e => setEdit({ ...edit, assigned_agent_code: e.target.value })} className={inputCls}>{agents.filter((a: any) => a.code !== 'A2').map((a: any) => <option key={a.id} value={a.code}>{a.code} — {a.display_name}</option>)}</select></div>
                  <div><label htmlFor="d-pri" className={labelCls}>Öncelik</label><select id="d-pri" value={edit.priority} onChange={e => setEdit({ ...edit, priority: e.target.value })} className={inputCls}><option value="LOW">Düşük</option><option value="NORMAL">Normal</option><option value="HIGH">Yüksek</option><option value="CRITICAL">Kritik</option></select></div>
                </div>
                <div><label htmlFor="d-prog" className={labelCls}>İlerleme: %{edit.progress}</label><input id="d-prog" type="range" min={0} max={100} step={5} value={edit.progress} onChange={e => setEdit({ ...edit, progress: Number(e.target.value) })} className="w-full accent-teal-400" aria-valuetext={`%${edit.progress}`} /></div>
                <div><label htmlFor="d-out" className={labelCls}>Çıktı / Sonuç Özeti</label><textarea id="d-out" rows={3} value={edit.output_summary} onChange={e => setEdit({ ...edit, output_summary: e.target.value })} className={inputCls} placeholder="Yapılan iş, doğrulama ve kalan riskler…" /></div>
                {selected.output_summary && <p className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-400"><strong className="text-slate-200">Kayıtlı çıktı özeti:</strong> {selected.output_summary}</p>}
                <div className="flex flex-wrap gap-2">
                  <button type="submit" disabled={busy} className={btnPrimary}><Save className="h-4 w-4" />{busy ? 'Kaydediliyor…' : 'Kaydet'}</button>
                  <button type="button" onClick={() => retry(selected)} disabled={busy || (selected.retry_count || 0) >= 3} className={btnGhost}><RotateCcw className="h-4 w-4" /> Yeniden Dene ({selected.retry_count || 0}/3)</button>
                  <button type="button" onClick={() => setSelected(null)} className={btnGhost}>Kapat</button>
                </div>
                <p className="text-xs text-slate-500">Kaydedilen her değişiklik <strong className="text-slate-300">Log & Aktivite</strong> sayfasına denetim kaydı olarak yazılır.</p>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
