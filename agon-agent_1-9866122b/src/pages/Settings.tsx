import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, ShieldCheck, Lock, Plus, Trash2, Power } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { Skeleton, ErrorBox, PageHeader, inputCls, labelCls, btnPrimary, btnGhost, RiskPill } from '../components/ui';

export default function Settings() {
  const [settings, setSettings] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', description: '', effect: 'REQUIRE_APPROVAL', risk_level: 'HIGH', applies_to: 'Tüm ajanlar', action_pattern: 'dis_etkili_islem:*' });
  const load = async () => {
    setLoading(true); setErr('');
    try { const [s, p] = await Promise.all([apiFetch('/api/settings'), apiFetch('/api/policies')]); setSettings(s || []); setPolicies(p || []); const d: Record<number, string> = {}; (s || []).forEach((x: any) => { d[x.id] = x.value; }); setDrafts(d); } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const saveSetting = async (s: any) => {
    setBusyId(s.id); setErr(''); setOk('');
    try { await apiFetch('/api/settings', { method: 'PUT', body: JSON.stringify({ id: s.id, value: drafts[s.id] ?? s.value }) }); setOk(`Ayar kaydedildi: ${s.label}`); await load(); } catch (e: any) { setErr(e.message); } finally { setBusyId(null); }
  };
  const toggleSetting = async (s: any) => {
    const next = (drafts[s.id] ?? s.value) === 'true' ? 'false' : 'true'; setDrafts({ ...drafts, [s.id]: next }); setBusyId(s.id); setErr('');
    try { await apiFetch('/api/settings', { method: 'PUT', body: JSON.stringify({ id: s.id, value: next }) }); setOk(`${s.label}: ${next === 'true' ? 'AÇIK' : 'KAPALI'}`); await load(); } catch (e: any) { setErr(e.message); await load(); } finally { setBusyId(null); }
  };
  const createPolicy = async (e: React.FormEvent) => {
    e.preventDefault(); if (!form.name.trim()) { setErr('Politika adı zorunludur.'); return; } setErr(''); setOk('');
    try { await apiFetch('/api/policies', { method: 'POST', body: JSON.stringify(form) }); setOk('Politika oluşturuldu.'); setForm({ name: '', description: '', effect: 'REQUIRE_APPROVAL', risk_level: 'HIGH', applies_to: 'Tüm ajanlar', action_pattern: 'dis_etkili_islem:*' }); await load(); } catch (ex: any) { setErr(ex.message); }
  };
  const togglePolicy = async (p: any) => { try { await apiFetch('/api/policies', { method: 'PUT', body: JSON.stringify({ id: p.id, enabled: !p.enabled }) }); setOk(`${p.code} ${!p.enabled ? 'etkinleştirildi' : 'devre dışı bırakıldı'}.`); await load(); } catch (e: any) { setErr(e.message); } };
  const removePolicy = async (p: any) => { if (!confirm(`${p.code} politikası silinsin mi?`)) return; try { await apiFetch('/api/policies', { method: 'DELETE', body: JSON.stringify({ id: p.id }) }); await load(); } catch (e: any) { setErr(e.message); } };
  const grouped = settings.reduce((acc: any, s: any) => { (acc[s.category] = acc[s.category] || []).push(s); return acc; }, {});
  return (
    <div>
      <PageHeader title="Ayarlar & Politika Katmanı" desc="Güvenlik politikaları OZKAN (A2) tarafından yönetilir. Bazı ayarlar kilitlidir: A2-only onay kapatılamaz, retry en fazla 3 olabilir." />
      {err && <div className="mb-4"><ErrorBox msg={err} onRetry={load} /></div>}
      {ok && <p role="status" className="mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{ok}</p>}
      {loading ? <Skeleton rows={5} /> : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([cat, list]: any) => (
            <section key={cat} aria-label={cat}>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-white"><SettingsIcon className="h-5 w-5 text-teal-300" /> {cat}</h2>
              <div className="space-y-3">
                {list.map((s: any) => {
                  const locked = s.is_sensitive && s.setting_key === 'a2_only_approval';
                  const isBool = s.value_type === 'boolean';
                  const boolOn = (drafts[s.id] ?? s.value) === 'true';
                  return (
                    <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5">
                      <div className="flex flex-wrap items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="flex flex-wrap items-center gap-2 font-bold text-white">{s.label}{locked && <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300"><Lock className="h-3 w-3" /> KİLİTLİ GÜVENLİK</span>}<span className="font-mono text-[11px] font-normal text-slate-500">{s.setting_key}</span></p>
                          <p className="mt-1 text-sm text-slate-400">{s.description}</p>
                        </div>
                        {isBool ? (
                          <button onClick={() => toggleSetting(s)} disabled={locked || busyId === s.id} aria-pressed={boolOn} aria-label={`${s.label} ${boolOn ? 'açık' : 'kapalı'}`} className={`relative h-8 w-14 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 disabled:opacity-50 ${boolOn ? 'bg-teal-500 border-teal-400' : 'bg-slate-800 border-slate-700'}`}>
                            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${boolOn ? 'left-8' : 'left-1'}`} aria-hidden />
                            <span className="sr-only">{boolOn ? 'Açık' : 'Kapalı'}</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2"><label htmlFor={`set-${s.id}`} className="sr-only">{s.label} değeri</label><input id={`set-${s.id}`} value={drafts[s.id] ?? s.value} disabled={locked} onChange={e => setDrafts({ ...drafts, [s.id]: e.target.value })} className={`${inputCls} !w-40`} inputMode={s.value_type === 'number' ? 'numeric' : undefined} /><button onClick={() => saveSetting(s)} disabled={locked || busyId === s.id} className={btnPrimary}>{busyId === s.id ? '…' : 'Kaydet'}</button></div>
                        )}
                      </div>
                      {s.setting_key === 'max_retries' && <p className="mt-2 text-xs text-slate-500">Politika sınırı: 0–3 arası değer kabul edilir; API 3’ün üzerini 3’e sabitler.</p>}
                      {locked && <p className="mt-2 text-xs text-amber-200/90">Bu ilke kapatılamaz: HERMES/BIRIM onay veremez, dış etkili işlem onaysız yürütülemez.</p>}
                    </motion.div>
                  );
                })}
              </div>
            </section>
          ))}
          <section aria-label="Politikalar">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-white"><ShieldCheck className="h-5 w-5 text-teal-300" /> Politika Kuralları</h2>
            <div className="space-y-3">
              {policies.map((p: any) => (
                <div key={p.id} className={`rounded-3xl border p-5 ${p.enabled ? 'border-slate-800 bg-[#0a101d]' : 'border-slate-800 bg-slate-900/40 opacity-70'}`}>
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs font-bold text-teal-300">{p.code}</span><span className="font-bold text-white">{p.name}</span><RiskPill v={p.risk_level} /><span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${p.effect === 'REQUIRE_APPROVAL' ? 'border-amber-500/40 bg-amber-500/15 text-amber-300' : p.effect === 'DENY' ? 'border-rose-500/40 bg-rose-500/15 text-rose-300' : 'border-teal-500/40 bg-teal-500/15 text-teal-300'}`}>{p.effect}</span></p>
                      <p className="mt-1 text-sm text-slate-400">{p.description}</p>
                      <p className="mt-1 font-mono text-xs text-slate-500">Desen: {p.action_pattern} · Kapsam: {p.applies_to}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => togglePolicy(p)} className={btnGhost} aria-label={`${p.code} etkinliğini değiştir`}><Power className="h-4 w-4" />{p.enabled ? ' Devre Dışı' : ' Etkinleştir'}</button>
                      <button onClick={() => removePolicy(p)} className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/20" aria-label={`${p.code} sil`}><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={createPolicy} className="mt-4 rounded-3xl border border-slate-800 bg-[#0a101d] p-5" aria-label="Yeni politika">
              <h3 className="flex items-center gap-2 font-bold text-white"><Plus className="h-5 w-5 text-teal-300" /> Yeni Politika</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="p-name" className={labelCls}>Politika Adı *</label><input id="p-name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="Örn. Ödeme öncesi A2 onayı" /></div>
                <div><label htmlFor="p-effect" className={labelCls}>Etki</label><select id="p-effect" value={form.effect} onChange={e => setForm({ ...form, effect: e.target.value })} className={inputCls}><option value="REQUIRE_APPROVAL">REQUIRE_APPROVAL (onay gerekli)</option><option value="DENY">DENY (yasakla)</option><option value="ALLOW_WITH_LOG">ALLOW_WITH_LOG (logla, izin ver)</option></select></div>
                <div><label htmlFor="p-desc" className={labelCls}>Açıklama</label><input id="p-desc" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className={inputCls} /></div>
                <div><label htmlFor="p-pattern" className={labelCls}>Eylem Deseni</label><input id="p-pattern" value={form.action_pattern} onChange={e => setForm({ ...form, action_pattern: e.target.value })} className={inputCls} /></div>
                <div><label htmlFor="p-risk" className={labelCls}>Risk</label><select id="p-risk" value={form.risk_level} onChange={e => setForm({ ...form, risk_level: e.target.value })} className={inputCls}><option value="LOW">Düşük</option><option value="MEDIUM">Orta</option><option value="HIGH">Yüksek</option><option value="CRITICAL">Kritik</option></select></div>
                <div><label htmlFor="p-applies" className={labelCls}>Kapsam</label><input id="p-applies" value={form.applies_to} onChange={e => setForm({ ...form, applies_to: e.target.value })} className={inputCls} /></div>
              </div>
              <button type="submit" className={`${btnPrimary} mt-4`}><Plus className="h-4 w-4" /> Politikayı Ekle</button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
