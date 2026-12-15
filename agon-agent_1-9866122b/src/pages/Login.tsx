import { useState, type FormEvent } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Orbit, Crown, Bot, ShieldCheck, Eye, Lock, Mail, AlertTriangle, MonitorDown } from 'lucide-react';
import supabase from '../lib/supabase';
import { signInWithGoogle } from '../lib/googleAuth';
import { useAuth } from '../contexts/AuthContext';
import { inputCls, labelCls, btnPrimary } from '../components/ui';

export default function Login() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('ozkan@hypeorbit.local');
  const [password, setPassword] = useState('HypeOrbit2026!');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!loading && user) return <Navigate to="/" replace />;
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        const { error: e2 } = await supabase.auth.signInWithPassword({ email, password });
        if (e2) throw e2;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate('/');
    } catch (ex: any) { setErr(ex.message || 'Giriş başarısız'); } finally { setBusy(false); }
  };
  return (
    <div className="min-h-screen bg-[#060a12] text-slate-100 lg:grid lg:grid-cols-2">
      <section className="hidden border-r border-slate-800 bg-[#0a101d] p-10 lg:flex lg:flex-col" aria-label="Sistem özeti">
        <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500 text-slate-950"><Orbit className="h-7 w-7" aria-hidden /></span><div><p className="text-xl font-bold text-white">HypeOrbit <span className="text-teal-300">V99</span></p><p className="text-xs text-slate-400">Görev Koordinasyon · Onay · Denetim Konsolu</p></div></div>
        <div className="mt-12 max-w-lg space-y-4">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
            <div className="flex items-center gap-2 text-amber-300"><Crown className="h-5 w-5" /><h2 className="font-bold text-white">OZKAN (A2) — Nihai Yetkili</h2></div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">Onay gerektiren dış etkili işlemler yalnızca OZKAN onayı ile yürüyebilir. <strong>HERMES veya herhangi bir BIRIM, OZKAN adına onay veremez</strong> — bu kural hem arayüzde hem API katmanında uygulanır.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center gap-2 text-teal-300"><Bot className="h-5 w-5" /><h2 className="font-bold text-white">HERMES (A1) + BIRIM-01..05</h2></div>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
              <li><strong>BIRIM-01</strong> · İçerik / Medya / Marka</li>
              <li><strong>BIRIM-02</strong> · Web / SEO / SaaS</li>
              <li><strong>BIRIM-03</strong> · Ticaret / Pazarlama / Büyüme / Müşteri & Talepler</li>
              <li><strong>BIRIM-04</strong> · Yerel Yapay Zekâ / GPU Koordinasyonu</li>
              <li><strong>BIRIM-05</strong> · Teknik Güvenlik / Durdurma / Denetim</li>
            </ul>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden />
            <p className="text-sm leading-relaxed text-slate-300"><strong className="text-white">Dürüstlük notu:</strong> Bu ekran bulut önizleme ortamındadır. Yerel GPU, Ollama, Obsidian Vault dosyaları ve dış servisler bu ortamda bağlı değildir; sistemde <span className="text-amber-300">“Yapılandırılmadı / Doğrulanmadı”</span> olarak işaretlenir.</p>
          </motion.div>
        </div>
        <p className="mt-auto flex items-center gap-2 text-xs text-slate-500"><MonitorDown className="h-4 w-4" /> Windows 11 yerel kurulum adımları için girişten sonra “Windows 11 Kurulum” sayfasını izleyin.</p>
      </section>
      <section className="flex items-center justify-center p-4 sm:p-8" aria-label="Giriş">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500 text-slate-950"><Orbit className="h-6 w-6" /></span><div><p className="font-bold text-white">HypeOrbit V99</p><p className="text-xs text-slate-400">Onay ve görev konsolu</p></div></div>
          <h1 className="text-2xl font-bold text-white">{mode === 'signin' ? 'Hesabınızla giriş yapın' : 'Yeni hesap oluşturun'}</h1>
          <p className="mt-1 text-sm text-slate-400">OZKAN (A2) hesabıyla giriş yaparsanız onay merkezinde karar verebilirsiniz. Diğer hesaplar izleme ve koordinasyon içindir.</p>
          <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl border border-slate-800 bg-[#0a101d] p-6" noValidate={false}>
            <div><label htmlFor="email" className={labelCls}><Mail className="mr-1 inline h-3.5 w-3.5" />E-posta</label><input id="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={inputCls} placeholder="ornek@firma.com" /></div>
            <div><label htmlFor="pw" className={labelCls}><Lock className="mr-1 inline h-3.5 w-3.5" />Şifre</label><input id="pw" type="password" required autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} className={inputCls} placeholder="••••••••" /></div>
            {err && <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-200">{err}</p>}
            <button type="submit" disabled={busy} className={`${btnPrimary} w-full justify-center py-3`}>{busy ? 'Kontrol ediliyor…' : mode === 'signin' ? 'Giriş Yap' : 'Hesap Oluştur ve Gir'}</button>
            <div className="flex items-center gap-3 text-xs text-slate-500" aria-hidden><span className="h-px flex-1 bg-slate-800" />veya<span className="h-px flex-1 bg-slate-800" /></div>
            <button type="button" onClick={() => signInWithGoogle('HypeOrbit V99')} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300">Google ile giriş yap</button>
            <button type="button" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} className="w-full text-center text-sm font-medium text-teal-300 hover:text-teal-200">{mode === 'signin' ? 'Hesabınız yok mu? Kayıt olun' : 'Zaten hesabınız var mı? Giriş yapın'}</button>
          </form>
          <div className="mt-4 rounded-2xl border border-teal-500/25 bg-teal-500/10 p-4 text-sm text-teal-100">
            <p className="flex items-center gap-2 font-semibold"><Eye className="h-4 w-4" /> Demo OZKAN (A2) hesabı</p>
            <p className="mt-1.5 font-mono text-xs leading-relaxed">ozkan@hypeorbit.local<br />HypeOrbit2026!</p>
            <button onClick={() => { setEmail('ozkan@hypeorbit.local'); setPassword('HypeOrbit2026!'); setMode('signin'); }} className="mt-2 rounded-lg bg-teal-500/20 px-3 py-1.5 text-xs font-bold text-teal-100 hover:bg-teal-500/30">Bilgileri forma doldur</button>
            <p className="mt-2 flex items-start gap-1.5 text-xs text-teal-200/80"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Kendi hesabınızla kayıt olursanız onay veremezsiniz; bu bilinçli bir politika sınırıdır.</p>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
