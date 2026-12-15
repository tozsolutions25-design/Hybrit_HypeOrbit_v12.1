import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, ShieldCheck, ShieldX, Lock, Plus, Send, Inbox } from 'lucide-react';
import { apiFetch, isOzkanUser } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { fmtDate } from '../lib/constants';
import { RiskPill, StatusPill, Skeleton, EmptyState, ErrorBox, PageHeader, inputCls, labelCls, btnPrimary, btnGhost } from '../components/ui';

export default function Approvals() {
  const { user } = useAuth();
  const ozkan = isOzkanUser(user?.email);
  const [items, setItems] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', requested_by: 'A1', action_type: 'DIŞ ETKİLİ İŞLEM', risk_level: 'HIGH' });
  const load = async () => {
    setLoading(true); setErr('');
    try { const [a, g] = await Promise.all([apiFetch('/api/approvals'), apiFetch('/api/agents')]); setItems(a || []); setAgents(g || []); }
    catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const decide = async (item: any, decision: 'APPROVED' | 'REJECTED') => {
    setBusyId(item.id); setErr(''); setOk('');
    try {
      await apiFetch('/api/approvals', { method: 'PUT', body: JSON.stringify({ id: item.id, decision, decision_note: notes[item.id] || '' }) });
      setOk(`${item.code} ${decision === 'APPROVED' ? 'OZKAN (A2) tarafından onaylandı.' : 'OZKAN (A2) tarafından reddedildi.'} İlişkili görev güncellendi ve log yazıldı.`);
      await load();
    } catch (ex: any) { setErr(ex.message); } finally { setBusyId(null); }
  };
  const create = async (e: React.FormEvent) => {
    e.preventDefault(); if (!form.title.trim()) { setErr('Onay başlığı zorunludur.'); return; }
    setErr(''); setOk('');
    try { await apiFetch('/api/approvals', { method: 'POST', body: JSON.stringify(form) }); setOk('Onay talebi oluşturuldu ve OZKAN (A2) merkezine düştü.'); setForm({ title: '', description: '', requested_by: 'A1', action_type: 'DIŞ ETKİLİ İŞLEM', risk_level: 'HIGH' }); setShowForm(false); await load(); }
    catch (ex: any) { setErr(ex.message); }
  };
  const pending = items.filter((i: any) => i.status === 'PENDING');
  const decided = items.filter((i: any) => i.status !== 'PENDING');
  const card = (item: any) => (
    <motion.article key={item.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs font-bold text-amber-300">{item.code}</span><StatusPill status={item.status} /><RiskPill v={item.risk_level} /><span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300">{item.action_type}</span></p>
          <h3 className="mt-2 text-base font-bold text-white">{item.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">{item.description || 'Açıklama girilmedi.'}</p>
          <p className="mt-2 text-xs text-slate-500">Talep eden: <strong className="text-slate-300">{item.requested_by}</strong>{item.task_code ? ` · Görev: ${item.task_code}` : ''} · {fmtDate(item.created_at)}</p>
          {item.status !== 'PENDING' && <p className="mt-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2.5 text-xs text-slate-300">Karar: <strong className="text-white">{item.decided_by}</strong> · {fmtDate(item.decided_at)}{item.decision_note ? ` · Not: ${item.decision_note}` : ''}</p>}
        </div>
      </div>
      {item.status === 'PENDING' && (
        <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
          <div><label htmlFor={`note-${item.id}`} className={labelCls}>Karar Notu (OZKAN)</label><input id={`note-${item.id}`} value={notes[item.id] || ''} disabled={!ozkan} onChange={e => setNotes({ ...notes, [item.id]: e.target.value })} className={inputCls} placeholder={ozkan ? 'Örn. İnceledim, yayınlanabilir.' : 'Not yalnızca OZKAN tarafından yazılabilir'} /></div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => decide(item, 'APPROVED')} disabled={!ozkan || busyId === item.id} className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200" aria-label={`${item.code} onaylat`}><ShieldCheck className="h-4 w-4" />{busyId === item.id ? 'İşleniyor…' : 'OZKAN Olarak Onayla'}</button>
            <button onClick={() => decide(item, 'REJECTED')} disabled={!ozkan || busyId === item.id} className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300" aria-label={`${item.code} reddet`}><ShieldX className="h-4 w-4" /> Reddet</button>
            {!ozkan && <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-200/90"><Lock className="h-3.5 w-3.5" /> Bu hesap onay veremez (A2 gerekli)</span>}
          </div>
        </div>
      )}
    </motion.article>
  );
  return (
    <div>
      <PageHeader title="Onay Merkezi" desc="Onay gerektiren dış etkili işlemler burada OZKAN (A2) kararını bekler. HERMES ve BIRIM-01..05 yalnızca talep oluşturabilir; onaylayamaz. Bu sınır API katmanında da uygulanır.">
        <button onClick={() => setShowForm(v => !v)} className={btnPrimary} aria-expanded={showForm}><Plus className="h-4 w-4" /> Onay Talebi Oluştur</button>
      </PageHeader>
      <div className={`mb-5 flex flex-wrap items-center gap-4 rounded-3xl border p-5 ${ozkan ? 'border-amber-500/40 bg-amber-500/10' : 'border-slate-700 bg-slate-900/70'}`} role="status">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${ozkan ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300 border border-slate-700'}`}>{ozkan ? <Crown className="h-6 w-6" /> : <Lock className="h-6 w-6" />}</span>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-white">{ozkan ? `OZKAN (A2) oturumu aktif: ${user?.email}` : `Onay yetkisi olmayan oturum: ${user?.email}`}</p>
          <p className="text-sm text-slate-400">{ozkan ? 'Karar butonları aktif. Her karar denetim günlüğüne OZKAN (A2) adına yazılır.' : 'Görüntüleyebilir ve talep oluşturabilirsiniz; ancak onay/red yalnızca ozkan@… hesabıyla verilebilir. Ajanlar (HERMES/BIRIM) adına onay sistemde yoktur.'}</p>
        </div>
        <span className="rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1.5 text-sm font-bold text-amber-300">{pending.length} bekleyen</span>
      </div>
      {err && <div className="mb-4"><ErrorBox msg={err} onRetry={load} /></div>}
      {ok && <p role="status" className="mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{ok}</p>}
      <AnimatePresence>
        {showForm && (
          <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={create} className="mb-5 overflow-hidden rounded-3xl border border-slate-800 bg-[#0a101d]" aria-label="Onay talebi formu">
            <div className="space-y-4 p-5 sm:p-6"><h2 className="flex items-center gap-2 font-bold text-white"><Send className="h-5 w-5 text-teal-300" /> Yeni onay talebi (ajan adına)</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><label htmlFor="a-title" className={labelCls}>Talep Başlığı *</label><input id="a-title" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className={inputCls} placeholder="Örn. Dış hesaba içerik yayını" /></div>
                <div className="sm:col-span-2"><label htmlFor="a-desc" className={labelCls}>Açıklama / Risk</label><textarea id="a-desc" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className={inputCls} placeholder="İşlem ne, geri alınabilir mi, etkisi ne?" /></div>
                <div><label htmlFor="a-by" className={labelCls}>Talep Eden Ajan</label><select id="a-by" value={form.requested_by} onChange={e => setForm({ ...form, requested_by: e.target.value })} className={inputCls}>{agents.filter((a: any) => a.code !== 'A2').map((a: any) => <option key={a.id} value={a.code}>{a.code} — {a.display_name}</option>)}</select></div>
                <div><label htmlFor="a-type" className={labelCls}>İşlem Türü</label><select id="a-type" value={form.action_type} onChange={e => setForm({ ...form, action_type: e.target.value })} className={inputCls}><option>DIŞ ETKİLİ İŞLEM</option><option>YAYIN / PAYLAŞIM</option><option>ÖDEME / TİCARET</option><option>SİSTEM DEĞİŞİKLİĞİ</option><option>VERİ PAYLAŞIMI</option></select></div>
                <div><label htmlFor="a-risk" className={labelCls}>Risk</label><select id="a-risk" value={form.risk_level} onChange={e => setForm({ ...form, risk_level: e.target.value })} className={inputCls}><option value="LOW">Düşük</option><option value="MEDIUM">Orta</option><option value="HIGH">Yüksek</option><option value="CRITICAL">Kritik</option></select></div>
              </div>
              <div className="flex flex-wrap gap-2"><button type="submit" className={btnPrimary}><Send className="h-4 w-4" /> Talebi OZKAN’a Gönder</button><button type="button" onClick={() => setShowForm(false)} className={btnGhost}>Vazgeç</button></div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      {loading ? <Skeleton rows={4} /> : (
        <div className="space-y-8">
          <section aria-label="Bekleyen onaylar">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-white"><Inbox className="h-5 w-5 text-amber-300" /> Bekleyen Onaylar ({pending.length})</h2>
            {pending.length === 0 ? <EmptyState title="Bekleyen onay yok" desc="Yeni talep oluşturulduğunda burada listelenir. Onay gerektiren görevler de otomatik olarak buraya düşer." /> : <div className="space-y-3">{pending.map(card)}</div>}
          </section>
          <section aria-label="Sonuçlanmış onaylar">
            <h2 className="mb-3 text-lg font-bold text-white">Karar Geçmişi ({decided.length})</h2>
            {decided.length === 0 ? <EmptyState title="Henüz karar yok" desc="OZKAN (A2) kararları burada denetlenebilir şekilde saklanır." /> : <div className="space-y-3">{decided.map(card)}</div>}
          </section>
        </div>
      )}
    </div>
  );
}
