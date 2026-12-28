import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/space-grotesk";
import "./globals.css";

export const metadata: Metadata = {
  title: "HypeOrbit · Orbital Komuta Merkezi",
  description: "TozEcoSolutions HypeOrbit Hibrit Otonom Ofis — 6 Birim, Vault, Kuyruk, Onay ve SHA-256 Kanıt Paneli.",
  icons: { icon: "/hypeorbit-logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className="dark">
      <body className="min-h-screen bg-[#06090F] font-sans text-slate-200 antialiased selection:bg-indigo-500/30 selection:text-indigo-100">
        {children}
      </body>
    </html>
  );
}
