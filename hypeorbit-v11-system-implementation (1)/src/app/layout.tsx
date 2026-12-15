import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HypeOrbit V11 - Komuta Paneli",
  description: "TozEcoSolutions HypeOrbit hibrit otonom ofis: dashboard, kuyruk, onay ve kanit paneli (sanal dogrulama ortami).",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body className="bg-[#0b0f17] text-slate-200 antialiased">{children}</body>
    </html>
  );
}
