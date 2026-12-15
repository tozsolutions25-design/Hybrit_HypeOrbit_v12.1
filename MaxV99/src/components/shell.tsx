"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  BookText,
  Gauge,
  HeartPulse,
  ListChecks,
  ScrollText,
  Settings2,
  ShieldCheck,
  Users,
} from "lucide-react";

const NAV = [
  { href: "/", label: "Konsol", icon: Gauge },
  { href: "/gorevler", label: "Görevler", icon: ListChecks },
  { href: "/birimler", label: "Birimler", icon: Users },
  { href: "/onaylar", label: "Onay", icon: ShieldCheck },
  { href: "/denetim", label: "Denetim", icon: ScrollText },
  { href: "/saglik", label: "Sağlık", icon: HeartPulse },
  { href: "/dokumantasyon", label: "Doküman", icon: BookText },
  { href: "/ayarlar", label: "Ayarlar", icon: Settings2 },
];

const UNIT_COLORS: Record<string, string> = {
  "BIRIM-01": "#E879A8",
  "BIRIM-02": "#5B9CF8",
  "BIRIM-03": "#9B87F5",
  "BIRIM-04": "#34D399",
  "BIRIM-05": "#F0794A",
};

function OrbitMark() {
  return (
    <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
      <circle cx="20" cy="20" r="6" fill="#2DD4BF" />
      <ellipse
        cx="20"
        cy="20"
        rx="17"
        ry="8"
        fill="none"
        stroke="#2A3543"
        strokeWidth="1.5"
        transform="rotate(-28 20 20)"
      />
      <ellipse
        cx="20"
        cy="20"
        rx="17"
        ry="8"
        fill="none"
        stroke="#2DD4BF"
        strokeWidth="1.5"
        strokeOpacity="0.55"
        transform="rotate(38 20 20)"
      />
      <circle cx="33" cy="12" r="2.4" fill="#F2A93B" />
    </svg>
  );
}

function Clock() {
  const [now, setNow] = useState<string>("--:--:--");
  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleTimeString("tr-TR", { hour12: false }),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="label tnum text-text/80" aria-label="Yerel saat">
      {now}
    </span>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  return (
    <div className="min-h-screen">
      {/* --- Sol ikon rayı (masaüstü) --- */}
      <nav
        aria-label="Ana gezinme"
        className="fixed left-0 top-0 z-40 hidden h-screen w-[72px] flex-col items-center border-r border-line bg-ink2/95 py-4 backdrop-blur md:flex"
      >
        <Link href="/" aria-label="HypeOrbit konsolu" className="mb-6">
          <OrbitMark />
        </Link>
        <ul className="flex flex-1 flex-col gap-1">
          {NAV.map((n) => {
            const active =
              n.href === "/"
                ? path === "/"
                : path.startsWith(n.href);
            const Icon = n.icon;
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={`group flex w-[56px] flex-col items-center gap-1 rounded-sm px-1 py-2.5 transition-colors ${
                    active
                      ? "bg-[#16202b] text-teal"
                      : "text-muted hover:bg-[#131a23] hover:text-text"
                  }`}
                >
                  <Icon size={17} strokeWidth={1.6} />
                  <span className="font-mono text-[9px] tracking-wider uppercase">
                    {n.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="label rotate-180 [writing-mode:vertical-rl] text-[9px] tracking-[0.3em]">
          V99
        </div>
      </nav>

      <div className="md:pl-[72px]">
        {/* --- Üst orbit şeridi: OZKAN → HERMES → 5 birim --- */}
        <header className="sticky top-0 z-30 border-b border-line bg-ink/92 backdrop-blur">
          <div className="flex items-center gap-4 overflow-x-auto px-4 py-2.5 md:px-6">
            <div className="flex shrink-0 items-center gap-2 md:hidden">
              <OrbitMark />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="label">OZKAN</span>
              <span className="h-px w-5 bg-line2" />
              <span className="label text-amber">A2</span>
              <span className="h-px w-5 bg-line2" />
              <span className="label text-text">HERMES</span>
              <span className="h-px w-5 bg-line2" />
              <span className="label">A1</span>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              {Object.entries(UNIT_COLORS).map(([id, color]) => (
                <span key={id} className="flex items-center gap-1.5">
                  <i
                    className="led inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: color, color }}
                  />
                  <span className="label text-[9px]">{id}</span>
                </span>
              ))}
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-4">
              <span className="label hidden lg:inline">
                OPENCODE · SİSTEM DIŞI
              </span>
              <Clock />
            </div>
          </div>
        </header>

        <main className="px-4 pb-24 pt-5 md:px-6 md:pb-10">
          {children}
        </main>
      </div>

      {/* --- Alt gezinme (mobil) --- */}
      <nav
        aria-label="Mobil gezinme"
        className="fixed inset-x-0 bottom-0 z-40 flex overflow-x-auto border-t border-line bg-ink2/97 backdrop-blur md:hidden"
      >
        {NAV.map((n) => {
          const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-[64px] flex-1 flex-col items-center gap-0.5 px-1 py-2 ${
                active ? "text-teal" : "text-muted"
              }`}
            >
              <Icon size={16} strokeWidth={1.6} />
              <span className="font-mono text-[9px] tracking-wide uppercase">
                {n.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
