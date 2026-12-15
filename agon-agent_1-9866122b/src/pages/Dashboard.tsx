import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ListTodo, ShieldCheck, CheckCircle2, OctagonAlert, Bot, HeartPulse, ArrowRight, Crown, Boxes, MonitorDown } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { STATUS_LABEL, TASK_STATUSES, RESULT_SHORT, fmtDate } from '../lib/constants';
import { StatusPill, ResultPill, ProgressBar, Skeleton, ErrorBox, HealthPill } from '../components/ui';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [health, setHealth] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const load = async () => {
    setLoading(true); setErr('');
    try {
      const [s, a, t, h] = await Promise.all([apiFetch('/api/stats'), apiFetch('/api/agents'), apiFetch('/api/tasks'), apiFetch('/api/health')]);
      setStats(s); setAgents(a || []); setTasks((t || []).slice(0, 8)); setHealth(h.checks || []);
    } catch (e: any) { setErr(e.message || 'Veriler yüklenemedi'); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const ozkan = agents.find((a: any) => a.code === 'A2');
  const hermes = agents.find((a: any) => a.code === 'A1');
  const statCards = [
    { label: 'Aktif Görevler', value: stats?.active_tasks ?? '—', sub: `${stats?.total_tasks ?? 0} toplam görev`, icon: ListTodo, color: 'text-teal-300 bg-teal-500/15 border-teal-500/30', to: '/gorevler' },
    { label: 'Onay Bekliyor', value: stats?.pending_approvals ?? '—', sub: `${stats?.critical_pending ?? 0} yüksek/kritik risk`, icon: ShieldCheck, color: 'text-amber-300 bg-amber-500/15 border-amber-500/30', to: '/onaylar' },
    { label: 'PASS Sonuçları', value: stats?.pass_tasks ?? '—', sub: 'Başarıyla tamamlananlar', icon: CheckCircle2, color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30', to: '/gorevler' },
    { label: 'Bloke Görevler', value: stats?.blocked_tasks ?? '—', sub: 'Müdahale gerekebilir', icon: OctagonAlert, color: 'text-rose-300 bg-rose-500/15 border-rose-500/30', to: '/gorevler' },
  ];
  if (loading) return <><h1 className="mb-2 text-2xl font-bold text-white">Genel Bakış yükleniyor</h1><Skeleton rows={5} /></>;
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-300"><Boxes className="h-4 w-4" /> HypeOrbit_V99 · Durum Odası</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">Sistem, görevler ve onaylar tek bakışta</h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-400">Görev yaşam döngüsü, sonuç enum’ları (<span className="font-mono text-slate-300">PASS, FAIL, BLOCKED, REVISION_REQUIRED, PENDING_APPROVAL, NOT_APPLICABLE</span>) ve denetim kayıtları veritabanından canlı okunur. Bağlı olmayan entegrasyonlar gizlenmez; aşağıda açıkça gösterilir.</p>
      </motion.div>
      {err && <ErrorBox msg={err} onRetry={load} />}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="rounded-3xl border border-amber-500/30 bg-[#14100a] p-5">
          <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 text-amber-300"><Crown className="h-5 w-5" /><strong className="text-white">OZKAN (A2)</strong></span><span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-slate-950">NİHAİ YETKİLİ</span></div>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{ozkan?.responsibility || 'Nihai onay mercii.'} Onay gerektiren işlemler OZKAN kararı olmadan yürütülemez.</p>
          <Link to="/onaylar" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-200 hover:text-amber-100">Onay Merkezine Git <ArrowRight className="h-4 w-4" /></Link>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5">
          <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 text-teal-300"><Bot className="h-5 w-5" /><strong className="text-white">HERMES (A1)</strong></span><StatusPill status={hermes?.status} /></div>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{hermes?.responsibility || 'Görev koordinasyonu.'} BIRIM-01..05’e görev atar, izler ve sonuçları toplayıp incelemeye sunar; onay veremez.</p>
          <Link to="/ajanlar" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-200 hover:text-teal-100">Ajanları Görüntüle <ArrowRight className="h-4 w-4" /></Link>
        </motion.div>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {statCards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i }}>
            <Link to={c.to} className="block rounded-3xl border border-slate-800 bg-[#0a101d] p-5 hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300" aria-label={`${c.label}: ${c.value}`}>
              <span className={`inline-flex rounded-xl border p-2.5 ${c.color}`}><c.icon className="h-5 w-5" aria-hidden /></span>
              <p className="mt-3 text-3xl font-bold text-white">{c.value}</p><p className="text-sm font-semibold text-slate-200">{c.label}</p><p className="text-xs text-slate-500">{c.sub}</p>
            </Link>
          </motion.div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <section className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5 xl:col-span-2" aria-label="Görev akışı">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-white">Görev Yaşam Döngüsü</h2><Link to="/gorevler" className="text-sm font-semibold text-teal-300 hover:text-teal-200">Tümünü gör</Link></div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {TASK_STATUSES.map(s => (
              <div key={s} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5"><p className="text-2xl font-bold text-white">{stats?.by_status?.[s] || 0}</p><p className="mt-0.5 text-xs font-medium text-slate-400">{STATUS_LABEL[s]}</p><p className="font-mono text-[10px] text-slate-600">{s}</p></div>
            ))}
          </div>
          <h3 className="mt-5 text-sm font-semibold text-slate-300">Sonuç Dağılımı (enum)</h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {Object.keys(RESULT_SHORT).map(r => <span key={r} className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300"><ResultPill result={r} />{stats?.by_result?.[r] || 0}</span>)}
          </div>
          <div className="mt-5 space-y-2.5">
            {tasks.map((t: any) => (
              <Link key={t.id} to="/gorevler" className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 px-4 py-3 hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300">
                <span className="font-mono text-xs text-teal-300">{t.code}</span><span className="min-w-0 flex-1 truncate text-sm font-medium text-white">{t.title}</span>
                <span className="hidden text-xs text-slate-400 sm:inline">{t.assigned_agent_code}</span><StatusPill status={t.status} /><ResultPill result={t.result} />
              </Link>
            ))}
            {tasks.length === 0 && <p className="text-sm text-slate-500">Henüz görev yok. Görevler sayfasından ilk görevi oluşturun.</p>}
          </div>
        </section>
        <section className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5" aria-label="Ajan özeti">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-white">Birimler</h2><Link to="/ajanlar" className="text-sm font-semibold text-teal-300 hover:text-teal-200">Detaylar</Link></div>
          <div className="space-y-3">
            {agents.map((a: any) => (
              <div key={a.id} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3.5">
                <div className="flex items-center justify-between gap-2"><p className="text-sm font-bold text-white">{a.code} <span className="font-medium text-slate-400">· {a.display_name}</span></p><StatusPill status={a.status} /></div>
                <p className="mt-0.5 truncate text-xs text-slate-400" title={a.unit_label}>{a.unit_label}</p>
                <div className="mt-2.5 flex items-center gap-2"><ProgressBar value={a.current_load} tone={a.code === 'A2' ? 'amber' : 'teal'} /><span className="w-10 text-right text-xs font-mono text-slate-400">%{a.current_load ?? 0}</span></div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5" aria-label="Son aktiviteler">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-white">Son Aktiviteler</h2><Link to="/gunlukler" className="text-sm font-semibold text-teal-300 hover:text-teal-200">Logların tümü</Link></div>
          <ul className="space-y-2.5">
            {(stats?.recent_logs || []).slice(0, 6).map((l: any) => (
              <li key={l.id} className="flex gap-3 text-sm"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-400" aria-hidden /><p className="flex-1 text-slate-300">{l.message}<span className="block text-xs text-slate-500">{fmtDate(l.created_at)} · {l.actor_code}</span></p></li>
            ))}
          </ul>
        </section>
        <section className="rounded-3xl border border-slate-800 bg-[#0a101d] p-5" aria-label="Sistem sağlığı özeti">
          <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 font-bold text-white"><HeartPulse className="h-5 w-5 text-teal-300" /> Entegrasyon Dürüstlüğü</h2><Link to="/sistem" className="text-sm font-semibold text-teal-300 hover:text-teal-200">Sağlık sayfası</Link></div>
          <ul className="space-y-2.5">
            {health.slice(0, 6).map((h: any) => (
              <li key={h.id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/50 px-3.5 py-2.5"><span className="flex-1 text-sm font-medium text-slate-200">{h.name}</span><HealthPill status={h.status} />{h.is_live && <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">CANLI KONTROL</span>}</li>
            ))}
          </ul>
          <p className="mt-3 flex items-start gap-2 rounded-2xl border border-slate-800 bg-slate-900/50 p-3.5 text-xs leading-relaxed text-slate-400"><MonitorDown className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" /> Bu önizleme buluttadır. Windows 11 yerel kurulumda PostgreSQL, Obsidian Vault ve GPU/LLM bağlantıları kendi makinenizde yapılandırılır; kurulum sayfası adım adım anlatır.</p>
        </section>
      </div>
    </div>
  );
}
