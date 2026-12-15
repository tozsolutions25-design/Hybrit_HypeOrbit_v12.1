import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HypeOrbit V11 - Otonom Ofis Komuta Konsolu",
  description:
    "TozEcoSolutions / HypeOrbit V11 Hibrit otonom ofis mimarisi: broker, sentinel, kuyruk, iki kademeli medya uretimi, sanal simulasyon test paketi (V-TEST-01..07) ve faz-kilitli kurulum kanitlari.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
