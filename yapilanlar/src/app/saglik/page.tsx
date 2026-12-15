import { sql } from "drizzle-orm";
import { db } from "@/db";
import { Empty, PageHeader, Panel } from "@/components/ui";
import { ROUTES } from "@/lib/routes";
import { ensureSeed } from "@/lib/seed";
import { telemetry } from "@/lib/services/ops";

export const dynamic = "force-dynamic";

async function ping() {
  const t0 = Date.now();
  try {
    await db.execute(sql`select 1`);
    return { ok: true, ms: Date.now() - t0 };
  } catch {
    return { ok: false, ms: Date.now() - t0 };
  }
}

export default async function HealthPage() {
  await ensureSeed();
  const [db1, t] = await Promise.all([ping(), telemetry()]);
  const gpu = t.gpu as { available: boolean };
  const rows: Array<[string, "ok" | "warn" | "err" | "mute", string, string]> = [
    ["Next.js sunucusu", "ok", "çalışıyor", `${t.platform}`],
    ["PostgreSQL", db1.ok ? "ok" : "err", db1.ok ? `bağlı · ${db1.ms} ms` : "ULAŞILAMIYOR", "Drizzle ORM · DATABASE_URL (değer gösterilmez)"],
    ["API rota tablosu", "ok", `${ROUTES.length} uç`, "/v99/* → /api/v99/*"],
    ["Telemetri (host)", "ok", `CPU ${t.cpu.usagePct ?? "?"}% · RAM boş ${t.ram.freeGiB} GiB`, "os modülü; gerçek ölçüm"],
    ["GPU (bu makine)", gpu.available ? "ok" : "mute", gpu.available ? "nvidia-smi okundu" : "algılanmadı", "TOZ-GAMER ayrı makinedir"],
    ["TOZ-GAMER worker", "mute", "bağlı değil", "TODO: LAN worker/ajan + kuyruk tüketici"],
    ["n8n / MCP / Ollama", "mute", "izlenmiyor", "TODO: BIRIM-05 sağlık probeları (HTTP/port kontrolü)"],
  ];
  const env: Array<[string, boolean]> = [["DATABASE_URL", !!process.env.DATABASE_URL], ["HYPEORBIT_ROOT", !!process.env.HYPEORBIT_ROOT], ["HO_SEED_DEMO", process.env.HO_SEED_DEMO !== "0"]];
  return (
    <>
      <PageHeader kicker="BIRIM-05 teknik operasyon" title="Sistem sağlığı">Gerçek probe sonuçları. Ölçülmeyen bileşen “yeşil” gösterilmez; izlenmiyor olarak işaretlenir.</PageHeader>
      <Panel i={1} title="Bileşenler" kicker="Durum">
        <ul className="grid gap-2">
          {rows.map(([n, tone, s, d]) => (
            <li key={n} className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--line)] p-3">
              <span className={`chip c-${tone}`}>{s}</span><strong className="font-display">{n}</strong><span className="text-[12.5px] text-[var(--muted)]">{d}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel i={2} className="mt-4" title="Ortam değişkenleri" kicker="Yalnızca var / yok">
        {env.length === 0 ? <Empty>—</Empty> : <ul className="grid gap-1.5 text-[13.5px]">{env.map(([k, v]) => (<li key={k} className="flex items-center gap-3"><span className={`chip ${v ? "c-ok" : "c-mute"}`}>{v ? "tanımlı" : "yok"}</span><span className="font-mono-ui">{k}</span></li>))}</ul>}
        <p className="mt-3 text-[12px] text-[var(--faint)]">Değerler hiçbir zaman gösterilmez, loglanmaz veya dosyaya yazılmaz.</p>
      </Panel>
    </>
  );
}
