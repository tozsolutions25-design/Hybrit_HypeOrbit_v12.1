import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ActorSwitch, Nav, ThemeToggle } from "@/components/client";
import "./globals.css";

export const metadata: Metadata = {
  title: "HypeOrbit V99 — Ajan Ofisi",
  description: "TozEcoSolutions HypeOrbit_V99: HERMES orkestrasyonlu, 5 uzman birimli yapay zeka ajan ofisi paneli.",
};

const themeScript = `try{var t=localStorage.getItem("ho_theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#icerik" className="skip">İçeriğe geç</a>
        <div className="shell">
          <Nav />
          <div>
            <div className="flex flex-wrap items-center justify-end gap-3 border-b border-[var(--line)] px-7 py-2.5 max-md:px-3">
              <span className="mr-auto flex items-center gap-2 text-[12px] text-[var(--muted)]">
                <span className="live-dot" aria-hidden /> Yerel mod · tek kullanıcı · V99
              </span>
              <ActorSwitch compact />
              <ThemeToggle />
            </div>
            <main id="icerik" className="main">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
