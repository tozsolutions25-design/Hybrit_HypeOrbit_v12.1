import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { ApiForm } from "@/components/client";
import { Empty, LifeChip, PageHeader, Panel, StatusChip, UnitTag, ago } from "@/components/ui";
import { ensureSeed } from "@/lib/seed";
import { A2_CATEGORIES, PRIORITIES, UNIT_CODES, UNIT_META } from "@/lib/v99";

export const dynamic = "force-dynamic";

const FILTERS: Array<[string, string]> = [
  ["", "Tümü"],
  ["ATANDI", "Bekleyen"],
  ["CALISIYOR", "Devam eden"],
  ["INCELEMEDE", "İncelemede"],
  ["PENDING", "Onay bekleyen"],
  ["TAMAMLANDI", "Tamamlanan"],
  ["HATA", "Hata"],
  ["ENGELLENDI", "Engelli"],
];

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ f?: string; u?: string }> }) {
  await ensureSeed();
  const { f = "", u = "" } = await searchParams;
  let rows = await db.select().from(tasks).orderBy(desc(tasks.updatedAt));
  if (f === "PENDING") rows = rows.filter((t) => t.status === "PENDING_APPROVAL" && !["TAMAMLANDI", "IPTAL"].includes(t.lifecycle));
  else if (f) rows = rows.filter((t) => t.lifecycle === f);
  if (u) rows = rows.filter((t) => t.unitCode === u);
  const q = (ff: string, uu: string) => `/gorevler?${new URLSearchParams({ ...(ff ? { f: ff } : {}), ...(uu ? { u: uu } : {}) })}`;

  return (
    <>
      <PageHeader kicker="Görev yönetimi" title="Görevler">
        Her iş bir görev kimliği taşır. HERMES atar, birim üretir ve 12 maddelik teslim sunar, HERMES inceler; A2 gerektiren işler OZKAN onayı olmadan tamamlanmaz.
      </PageHeader>

      <Panel i={1} className="mb-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Durum filtresi">
          {FILTERS.map(([k, l]) => (
            <Link key={k} href={q(k, u)} className={`btn btn-sm ${f === k ? "btn-primary" : ""}`} aria-current={f === k ? "true" : undefined}>{l}</Link>
          ))}
          <span className="mx-2 h-5 w-px bg-[var(--line-strong)]" aria-hidden />
          <Link href={q(f, "")} className={`btn btn-sm ${!u ? "btn-primary" : ""}`}>Tüm birimler</Link>
          {UNIT_CODES.map((c) => (
            <Link key={c} href={q(f, c)} className={`btn btn-sm ${u === c ? "btn-primary" : ""}`} style={{ borderColor: u === c ? undefined : UNIT_META[c].color }}>{c.slice(-2)}</Link>
          ))}
        </div>
      </Panel>

      <Panel i={2} title={`${rows.length} görev`} kicker="Liste">
        {rows.length === 0 ? (
          <Empty>Bu filtreyle eşleşen görev yok.</Empty>
        ) : (
          <div className="scroll-x">
            <table className="tbl">
              <thead><tr><th>Görev</th><th>Birim</th><th>Öncelik</th><th>Yaşam döngüsü</th><th>Teslim durumu</th><th>Deneme</th><th>Güncelleme</th></tr></thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <Link href={`/gorevler/${t.code}`} className="font-medium hover:underline">{t.title}</Link>
                      <div className="font-mono-ui text-[11px] text-[var(--faint)]">{t.code}{t.a2Category ? ` · A2: ${A2_CATEGORIES[t.a2Category as keyof typeof A2_CATEGORIES]}` : ""}</div>
                    </td>
                    <td><UnitTag code={t.unitCode} /></td>
                    <td className="text-[12.5px]">{t.priority}</td>
                    <td><LifeChip v={t.lifecycle} /></td>
                    <td><StatusChip v={t.status} /></td>
                    <td className="font-mono-ui text-[12px]">{t.attempts}/{t.maxAttempts}</td>
                    <td className="text-[12.5px] text-[var(--muted)]">{ago(t.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel i={3} className="mt-4" title="Yeni görev oluştur" kicker="HERMES / OZKAN">
        <p className="mb-3 text-[13px] text-[var(--muted)]">Aktif rol HERMES veya OZKAN olmalı. Kabul kriteri zorunludur. A2 kategorisi seçilirse onay talebi otomatik açılır.</p>
        <ApiForm
          url="/v99/orchestrator/tasks"
          submit="Görevi oluştur ve ata"
          fields={[
            { name: "title", label: "Başlık", required: true, full: true },
            { name: "description", label: "Açıklama", type: "textarea" },
            { name: "unitCode", label: "Birim", type: "select", required: true, options: UNIT_CODES.map((c) => ({ value: c, label: `${c} · ${UNIT_META[c].short}` })) },
            { name: "priority", label: "Öncelik", type: "select", required: true, defaultValue: "NORMAL", options: PRIORITIES.map((p) => ({ value: p })) },
            { name: "a2Category", label: "A2 gerektiriyor mu?", type: "select", options: Object.entries(A2_CATEGORIES).map(([value, label]) => ({ value, label })) },
            { name: "dependsOn", label: "Bağımlı görev kodları", type: "lines", placeholder: "T-V99-0001" },
            { name: "acceptance", label: "Kabul kriterleri", type: "lines", required: true },
          ]}
        />
      </Panel>
    </>
  );
}
