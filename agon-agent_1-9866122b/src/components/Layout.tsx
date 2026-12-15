import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ListTodo, ShieldCheck, Bot, ScrollText, HeartPulse, FolderOpen, Settings, BookOpenCheck, Orbit, LogOut, Menu, X, Crown, BellRing } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import supabase from '../lib/supabase';
import { apiFetch, isOzkanUser } from '../lib/api';

const NAV = [
  { to: '/', label: 'Genel Bakış', icon: LayoutDashboard, end: true },
  { to: '/gorevler', label: 'Görevler', icon: ListTodo },
  { to: '/onaylar', label: 'Onay Merkezi', icon: ShieldCheck, badgeKey: 'pending' },
  { to: '/ajanlar', label: 'Ajanlar & Birimler', icon: Bot },
  { to: '/gunlukler', label: 'Log & Aktivite', icon: ScrollText },
  { to: '/sistem', label: 'Sistem Sağlığı', icon: HeartPulse },
  { to: '/vault', label: 'Obsidian Vault', icon: FolderOpen },
  { to: '/ayarlar', label: 'Ayarlar & Politikalar', icon: Settings },
  { to: '/kurulum', label: 'Windows 11 Kurulum', icon: BookOpenCheck },
];

export default function Layout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pending, setPending] = useState(0);
  const ozkan = isOzkanUser(user?.email);
  useEffect(() => {
    apiFetch('/api/stats').then((s: any) => setPending(s.pending_approvals || 0)).catch(() => {});
    const t = setInterval(() => apiFetch('/api/stats').then((s: any) => setPending(s.pending_approvals || 0)).catch(() => {}), 30000);
    return () => clearInterval(t);
  }, []);
  const signOut = async () => { await supabase.auth.signOut(); navigate('/login'); };
  const navContent = (close?: () => void) => (
    <nav aria-label="Ana gezinme" className="space-y-1">
      {NAV.map(item => (
        <NavLink key={item.to} to={item.to} end={item.end} onClick={close} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${isActive ? 'bg-teal-500/15 text-teal-200 border border-teal-500/30' : 'text-slate-300 hover:bg-slate-800/80 hover:text-white border border-transparent'}`}>
          <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
          <span className="flex-1">{item.label}</span>
          {item.badgeKey && pending > 0 && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-slate-950" aria-label={`${pending} bekleyen onay`}>{pending}</span>}
        </NavLink>
      ))}
    </nav>
  );
  const authorityBox = (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
      <div className="flex items-center gap-2 text-amber-300"><Crown className="h-4 w-4" aria-hidden /><span className="text-xs font-bold uppercase tracking-wider">Nihai Yetki · A2</span></div>
      <p className="mt-2 text-sm font-semibold text-white">OZKAN</p>
      <p className="text-xs leading-relaxed text-amber-200/80">Onay merkezi kararları yalnızca OZKAN hesabıyla verilebilir. HERMES ve birimler onay isteyebilir, onaylayamaz.</p>
      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-900/70 px-2.5 py-1 text-[11px] font-mono text-slate-300"><BellRing className="h-3 w-3 text-amber-300" />{pending} onay bekliyor</p>
    </div>
  );
  return (
    <div className="min-h-screen bg-[#060a12] text-slate-100">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-teal-500 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-slate-950">İçeriğe geç</a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[280px] flex-col border-r border-slate-800 bg-[#0a101d] p-4 lg:flex" aria-label="Kenar çubuğu">
        <div className="flex items-center gap-3 px-2 py-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500 text-slate-950"><Orbit className="h-6 w-6" aria-hidden /></span>
          <div><p className="text-base font-bold leading-tight text-white">HypeOrbit <span className="text-teal-300">V99</span></p><p className="text-[11px] text-slate-400">Görev · Onay · Denetim</p></div>
        </div>
        <div className="mt-4">{authorityBox}</div>
        <div className="mt-4 flex-1 overflow-y-auto">{navContent()}</div>
        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5">
          <p className="truncate text-sm font-semibold text-white" title={user?.email}>{user?.email}</p>
          <p className="text-xs text-slate-400">{ozkan ? 'OZKAN (A2) · Nihai onay yetkili' : 'İzleyici / Koordinasyon hesabı · Onay yetkisi yok'}</p>
          <button onClick={signOut} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"><LogOut className="h-4 w-4" /> Çıkış Yap</button>
        </div>
      </aside>
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0a101d]/95 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => setMobileOpen(v => !v)} aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={mobileOpen} className="rounded-lg border border-slate-700 p-2 text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300">{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 text-slate-950"><Orbit className="h-5 w-5" aria-hidden /></span>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-white">HypeOrbit V99</p><p className="truncate text-[11px] text-slate-400">{ozkan ? 'OZKAN (A2) oturumu' : user?.email}</p></div>
          {pending > 0 && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-slate-950">{pending} onay</span>}
          <button onClick={signOut} aria-label="Çıkış yap" className="rounded-lg border border-slate-700 p-2 text-slate-200"><LogOut className="h-4 w-4" /></button>
        </div>
        {mobileOpen && <div className="space-y-3 border-t border-slate-800 p-4">{authorityBox}{navContent(() => setMobileOpen(false))}</div>}
      </header>
      <main id="main" className="lg:pl-[280px]" tabIndex={-1}><div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"><Outlet /></div></main>
      <footer className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-500 lg:ml-[280px]">HypeOrbit V99 · OZKAN (A2) nihai yetkili · HERMES (A1) koordinasyon · Yapılandırılmamış entegrasyonlar açıkça işaretlenir, çalışıyormuş gibi gösterilmez.</footer>
    </div>
  );
}
export function ShellWrap({ children }: { children: ReactNode }) { return <>{children}</>; }
