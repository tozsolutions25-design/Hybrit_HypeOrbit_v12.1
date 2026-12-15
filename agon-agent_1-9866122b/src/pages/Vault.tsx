import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FolderOpen, Plus, Save, Trash2, X, AlertTriangle, FileText } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { fmtDate } from '../lib/constants';
import { Skeleton, EmptyState, ErrorBox, PageHeader, inputCls, labelCls, btnPrimary, btnGhost } from '../components/ui';

export default function Vault() {
  const [notes, setNotes] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [folder, setFolder] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [edit, setEdit] = useState<any>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', folder: '00-Inbox', content: '', tags: '', linked_agent_code: 'BIRIM-01', linked_task_code: '' });
  const load = async () => {
    setLoading(true); setErr('');
    try {
      const qs = new URLSearchParams(); if (folder) qs.set('folder', folder); if (search) qs.set('search', search);
      const [n, a] = await Promise.all([apiFetch(`/api/vault${qs.toString() ? '?' + qs.toString() : ''}`), apiFetch('/api/agents')]); setNotes(n || []); setAgents(a || []);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [folder]);
  useEffect(() => { const t = setTimeout(load, 400); return () => clearTimeout(t); }, [search]);
  const folders = useMemo(() => Array.from(new Set(notes.map((n: any) => n.folder).filter(Boolean))), [notes]);
  const open = (n: any) => { setSelected(n); setEdit({ ...n, tags: Array.isArray(n.tags) ? n.tags.join(', ') : String(n.tags || '') }); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!selected || !edit) return; setErr(''); setOk('');
    try { await apiFetch('/api/vault', { method: 'PUT', body: JSON.stringify({ id: selected.id, title: edit.title, folder: edit.folder, content: edit.content, tags: edit.tags ? edit.tags.split(',').map((s: string) => s.trim()).filter(Boolean) : [], linked_agent_code: edit.linked_agent_code, linked_task_code: edit.linked_task_code }) }); setOk('Not güncellendi (DB ayna kopyası).'); setSelected(null); await load(); } catch (ex: any) { setErr(ex.message); }
  };
  const create = async (e: React.FormEvent) => {
    e.preventDefault(); if (!form.title.trim()) { setErr('Not başlığı zorunludur.'); return; } setErr(''); setOk('');
    try { await apiFetch('/api/vault', { method: 'POST', body: JSON.stringify({ ...form, tags: form.tags ? form.tags.split(',').map(s => s.trim()).filter(Boolean) : [] }) }); setOk('Not oluşturuldu. Yerel kurulumda Vault klasörüne .md olarak eşleyin.'); setCreating(false); setForm({ title: '', folder: '00-Inbox', content: '', tags: '', linked_agent_code: 'BIRIM-01', linked_task_code: '' }); await load(); } catch (ex: any) { setErr(ex.message); }
  };
  const remove = async (n: any) => { if (!confirm(`“${n.title}” notu silinsin mi?`)) return; try { await apiFetch('/api/vault', { method: 'DELETE', body: JSON.stringify({ id: n.id }) }); setSelected(null); await load(); } catch (ex: any) { setErr(ex.message); } };
  const syncBadge = (s: string) => s === 'DB_MIRROR' ? <span className="rounded-full border border-sky-500/30 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-300">DB AYNASI</span> : s === 'SYNCED_LOCAL' ? <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">YERELDE EŞLENDİ</span> : <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300">VAULT BAĞLI DEĞİL</span>;
  return (
    <div>
      <PageHeader title="Obsidian Vault · Ortak Bilgi" desc="PostgreSQL işlemsel/denetim kaydıdır; Obsidian Vault insan-okunur bilgi katmanıdır. Bu önizlemede notlar veritabanı aynası olarak saklanır — gerçek Vault dosyalarına erişim kurulmamıştır ve öyle işaretlenir.">
        <button onClick={() => setCreating(v => !v)} className={btnPrimary} aria-expanded={creating}><Plus className="h-4 w-4" /> Yeni Not</button>
      </PageHeader>
      <div className="mb-5 flex items-start gap-3 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-4" role="note">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden />
        <p className="text-sm leading-relaxed text-slate-300"><strong className="text-white">Yerel model:</strong> Windows 11 kurulumunda Vault yolunuz (ör. <span className="font-mono text-teal-200">C:\HypeOrbit\Vault</span>) olur; bu tablodaki her satır aynı isimli bir <span className="font-mono text-teal-200">.md</span> dosyasına karşılık gelir. Bulut önizlemede dosya sistemi erişimi yoktur — bu yüzden durum <strong>DB_MIRROR / VAULT_NOT_CONNECTED</strong> gösterilir.</p>
      </div>
      {err && <div className="mb-4"><ErrorBox msg={err} onRetry={load} /></div>}
      {ok && <p role="status" className="mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{ok}</p>}
      <AnimatePresence>
        {creating && (
          <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={create} className="mb-5 overflow-hidden rounded-3xl border border-slate-800 bg-[#0a101d]" aria-label="Yeni vault notu">
            <div className="space-y-4 p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-bold text-white"><FileText className="h-5 w-5 text-teal-300" /> Yeni Vault Notu</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="v-title" className={labelCls}>Başlık *</label><input id="v-title" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className={inputCls} placeholder="Örn. Marka ses tonu rehberi" /></div>
                <div><label htmlFor="v-folder" className={labelCls}>Klasör</label><select id="v-folder" value={form.folder} onChange={e => setForm({ ...form, folder: e.target.value })} className={inputCls}><option>00-Inbox</option><option>10-Birimler</option><option>20-Islemler</option><option>30-Denetim</option><option>40-Sablonlar</option></select></div>
                <div><label htmlFor="v-agent" className={labelCls}>İlişkili Ajan</label><select id="v-agent" value={form.linked_agent_code} onChange={e => setForm({ ...form, linked_agent_code: e.target.value })} className={inputCls}>{agents.map((a: any) => <option key={a.id} value={a.code}>{a.code} — {a.display_name}</option>)}</select></div>
                <div><label htmlFor="v-tags" className={labelCls}>Etiketler (virgülle)</label><input id="v-tags" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} className={inputCls} placeholder="marka, icerik" /></div>
                <div className="sm:col-span-2"><label htmlFor="v-content" className={labelCls}>İçerik (Markdown)</label><textarea id="v-content" rows={6} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} className={`${inputCls} font-mono text-[13px]`} placeholder={'# Başlık\n\nNot içeriği…'} /></div>
              </div>
              <div className="flex gap-2"><button type="submit" className={btnPrimary}><Plus className="h-4 w-4" /> Oluştur</button><button type="button" onClick={() => setCreating(false)} className={btnGhost}>Vazgeç</button></div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Klasör filtresi">
        <button onClick={() => setFolder('')} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${folder === '' ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>Tümü</button>
        {folders.map(f => <button key={f} onClick={() => setFolder(f)} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${folder === f ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>{f}</button>)}
        <input aria-label="Not ara" value={search} onChange={e => setSearch(e.target.value)} className={`${inputCls} !w-auto flex-1 min-w-[180px]`} placeholder="Başlık ara…" />
      </div>
      {loading ? <Skeleton rows={4} /> : notes.length === 0 ? <EmptyState title="Not bulunamadı" desc="İlk vault notunu oluşturun; klasör yapısı Windows kurulumunda Obsidian ile aynalanır." /> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {notes.map((n: any, i: number) => (
            <motion.button key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.4) }} onClick={() => open(n)} className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5 text-left hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300" aria-label={`${n.title} notunu aç`}>
              <p className="flex flex-wrap items-center gap-2"><FolderOpen className="h-4 w-4 text-teal-300" aria-hidden /><span className="font-mono text-[11px] text-slate-400">{n.path}</span></p>
              <h3 className="mt-2 font-bold text-white">{n.title}</h3>
              <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-slate-400">{n.content || 'İçerik boş.'}</p>
              <p className="mt-3 flex flex-wrap items-center gap-2">{syncBadge(n.sync_status)}{(n.tags || []).map((t: string) => <span key={t} className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">#{t}</span>)}</p>
              <p className="mt-2 text-xs text-slate-500">{n.linked_agent_code || 'Ajan yok'}{n.linked_task_code ? ` · ${n.linked_task_code}` : ''} · {fmtDate(n.updated_at)}</p>
            </motion.button>
          ))}
        </div>
      )}
      <AnimatePresence>
        {selected && edit && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Vault notu düzenle">
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-700 bg-[#0a101d] p-5 sm:rounded-3xl sm:p-6">
              <div className="flex items-start justify-between gap-3"><div><p className="font-mono text-xs text-teal-300">{selected.path}</p><h2 className="mt-1 text-xl font-bold text-white">Notu Düzenle</h2></div><button onClick={() => setSelected(null)} aria-label="Kapat" className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"><X className="h-5 w-5" /></button></div>
              <form onSubmit={save} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label htmlFor="e-title" className={labelCls}>Başlık</label><input id="e-title" value={edit.title} onChange={e => setEdit({ ...edit, title: e.target.value })} className={inputCls} /></div>
                  <div><label htmlFor="e-folder" className={labelCls}>Klasör</label><input id="e-folder" value={edit.folder} onChange={e => setEdit({ ...edit, folder: e.target.value })} className={inputCls} /></div>
                  <div><label htmlFor="e-agent" className={labelCls}>İlişkili Ajan</label><select id="e-agent" value={edit.linked_agent_code} onChange={e => setEdit({ ...edit, linked_agent_code: e.target.value })} className={inputCls}>{agents.map((a: any) => <option key={a.id} value={a.code}>{a.code} — {a.display_name}</option>)}</select></div>
                  <div><label htmlFor="e-tags" className={labelCls}>Etiketler</label><input id="e-tags" value={edit.tags} onChange={e => setEdit({ ...edit, tags: e.target.value })} className={inputCls} /></div>
                </div>
                <div><label htmlFor="e-content" className={labelCls}>İçerik (Markdown)</label><textarea id="e-content" rows={10} value={edit.content} onChange={e => setEdit({ ...edit, content: e.target.value })} className={`${inputCls} font-mono text-[13px]`} /></div>
                <div><label htmlFor="e-task" className={labelCls}>İlişkili Görev Kodu</label><input id="e-task" value={edit.linked_task_code} onChange={e => setEdit({ ...edit, linked_task_code: e.target.value })} className={inputCls} placeholder="TSK-2026-…" /></div>
                <div className="flex flex-wrap gap-2"><button type="submit" className={btnPrimary}><Save className="h-4 w-4" /> Kaydet</button><button type="button" onClick={() => remove(selected)} className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/20"><Trash2 className="h-4 w-4" /> Sil</button><button type="button" onClick={() => setSelected(null)} className={btnGhost}>Kapat</button></div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
