import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Database, FolderOpen, Cpu, Mail, Globe, Monitor, KeyRound, AlertTriangle, CheckCircle2, BookOpenCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { fmtDate } from '../lib/constants';
import { HealthPill, Skeleton, ErrorBox, PageHeader, btnPrimary, btnGhost } from '../components/ui';

const iconFor = (code: string) => {
  if (code.includes('POSTGRES')) return Database; if (code.includes('VAULT') || code.includes('OBSIDIAN')) return FolderOpen;
  if (code.includes('GPU') || code.includes('LLM') || code.includes('OLLAMA')) return Cpu; if (code.includes('MAIL') || code.includes('SMTP')) return Mail;
  if (code.includes('API') || code.includes('DIS') || code.includes('SEO')) return Globe; if (code.includes('WINDOWS') || code.includes('YEREL')) return Monitor;
  if (code.includes('AUTH') || code.includes('KIMLIK')) return KeyRound; return CheckCircle2;
};
export default function SystemHealth() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [checking, setChecking] = useState(false);
  const [ok, setOk] = useState('');
  const load = async (live = false) => {
    if (live) setChecking(true); else setLoading(true); setErr('');
    try { const d = await apiFetch('/api/health', live ? { method: 'POST', body: JSON.stringify({}) } : {}); setData(d); if (live) setOk(`Canlı kontrol tamamlandı: ${fmtDate(d.live?.checked_at)} · DB gecikme ${d.live?.latency_ms} ms.`); }
    catch (e: any) { setErr(e.message); } finally { setLoading(false); setChecking(false); }
  };
  useEffect(() => { load(); }, []);
  const checks: any[] = data?.checks || [];
  const okCount = checks.filter((c: any) => c.status === 'OK').length;
  const notConf = checks.filter((c: any) => ['NOT_CONFIGURED','UNVERIFIED'].includes(c.status)).length;
  return (
    <div>
      <PageHeader title="Sistem Sağlığı & Entegrasyonlar" desc="Yalnızca veritabanı bu önizlemede canlı kontrol edilir. Diğer bileşenler yapılandırılmadıysa veya doğrulanmadıysa açıkça işaretlenir — çalışıyormuş gibi gösterilmez.">
        <button onClick={() => load(true)} disabled={checking} className={btnPrimary}><RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />{checking ? 'Kontrol Ediliyor…' : 'Şimdi Canlı Kontrol Et'}</button>
        <Link to="/kurulum" className={btnGhost}><BookOpenCheck className="h-4 w-4" /> Kurulum Adımları</Link>
      </PageHeader>
      {err && <div className="mb-4"><ErrorBox msg={err} onRetry={() => load()} /></div>}
      {ok && <p role="status" className="mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{ok}</p>}
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5"><p className="text-3xl font-bold text-white">{loading ? '…' : `${okCount}/${checks.length}`}</p><p className="text-sm text-slate-400">Sağlıklı / bağlantılı bileşen</p></div>
        <div className="rounded-3xl border border-amber-500/30 bg-[#0a101d] p-5"><p className="text-3xl font-bold text-amber-300">{loading ? '…' : notConf}</p><p className="text-sm text-slate-400">Yapılandırılmadı / doğrulanmadı</p></div>
        <div className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5"><p className="text-sm font-semibold text-slate-300">Son canlı kontrol</p><p className="mt-1 font-mono text-sm text-teal-200">{data?.live ? `${data.live.latency_ms} ms · ${fmtDate(data.live.checked_at)}` : '—'}</p><p className="mt-1 text-xs text-slate-500">{data?.live?.environment}</p></div>
      </div>
      <div className="mb-5 flex items-start gap-3 rounded-3xl border border-slate-800 bg-[#0a101d] p-5" role="note">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden />
        <p className="text-sm leading-relaxed text-slate-300"><strong className="text-white">Ortam dürüstlüğü:</strong> Bu sayfa, Vercel + Supabase bulut önizlemesinde çalışır. Windows 11 yerel kurulumunda aynı kod; kendi PostgreSQL’iniz, yerel Obsidian Vault klasörünüz ve (varsa) GPU/Ollama uç noktanızla çalışır. Aşağıdaki <span className="text-amber-300">“Yapılandırılmadı”</span> satırları, o bileşenlerin bu önizlemede bağlı olmadığını gösterir.</p>
      </div>
      {loading ? <Skeleton rows={6} /> : (
        <div className="space-y-3">
          {checks.map((c: any, i: number) => {
            const Icon = iconFor(c.component_code || '');
            return (
              <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5">
                <div className="flex flex-wrap items-start gap-3">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${c.status === 'OK' ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300' : ['NOT_CONFIGURED','UNVERIFIED'].includes(c.status) ? 'border-slate-600 bg-slate-800 text-slate-300' : 'border-amber-500/30 bg-amber-500/15 text-amber-300'}`}><Icon className="h-5 w-5" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-white">{c.name}</h2><HealthPill status={c.status} />{c.is_live && <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[10px] font-bold text-emerald-300">CANLI KONTROL EDİLDİ</span>}</div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{c.detail}</p>
                    <p className="mt-1.5 text-xs text-slate-500">Kategori: {c.category} · Kontrol yöntemi: {c.check_method}{c.latency_ms ? ` · Son gecikme: ${c.latency_ms} ms` : ''} · Kayıt: {fmtDate(c.checked_at)}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
      <section className="mt-6 rounded-3xl border border-teal-500/25 bg-teal-500/10 p-5" aria-label="Yerel hazır olma kontrol listesi">
        <h2 className="font-bold text-white">Windows 11 Yerel Kurulum Hazırlık Listesi</h2>
        <ul className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
          <li>☐ Node.js 20+ ve Git kuruldu</li><li>☐ PostgreSQL 16+ veya Docker Desktop hazır</li><li>☐ Obsidian Vault klasörü oluşturuldu</li><li>☐ <span className="font-mono text-xs">.env</span> dosyası dolduruldu (örnek: <span className="font-mono text-xs">.env.example</span>)</li>
          <li>☐ <span className="font-mono text-xs">npm install</span> ve <span className="font-mono text-xs">npm run build</span> başarılı</li><li>☐ OZKAN hesabı oluşturuldu ve test edildi</li>
        </ul>
        <Link to="/kurulum" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-200 hover:text-teal-100">Adım adım kurulum sayfasına git →</Link>
      </section>
    </div>
  );
}
