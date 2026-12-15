import { desc } from "drizzle-orm";
import { db } from "@/db";
import { systemState, vaultItems } from "@/db/schema";
import { ApiButton } from "@/components/client";
import { Chip, Empty, PageHeader, Panel, UnitTag } from "@/components/ui";
import { ensureSeed } from "@/lib/seed";
import { buildGraph } from "@/lib/services/notebooks";
import { UNIT_CODES, UNIT_META, fmtDate } from "@/lib/v99";

export const dynamic = "force-dynamic";

export default async function VaultPage() {
  await ensureSeed();
  const [items, g, state] = await Promise.all([
    db.select().from(vaultItems).orderBy(desc(vaultItems.id)),
    buildGraph(),
    db.select().from(systemState),
  ]);
  const snap = state.find((s) => s.key === "graph")?.value as { builtAt?: string } | undefined;
  return (
    <>
      <PageHeader kicker="Kurumsal hafıza · Obsidian + Graphify" title="Vault ve bilgi grafı">
        Vault kaydı A2 onayı anlamına gelmez; yalnızca çift kapıdan geçmiş bilgiyi saklar. Grafikte OZKAN → HERMES → 5 birim hiyerarşisi vardır, OPENCODE düğümü yoktur.
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Düğüm", g.nodes.length], ["Kenar", g.edges.length], ["Vault/Skill", items.length], ["Ortak aday", g.sharedVaultCandidates.length]].map(([k, n], i) => (
          <div key={k as string} className="panel kpi rise" style={{ ["--i" as string]: i }}><span className="kicker">{k as string}</span><span className="kpi-n font-display">{n as number}</span></div>
        ))}
      </div>

      <Panel i={2} title="Graphify kümeleri" kicker="5 küme · 5 renk" action={<ApiButton url="/v99/graph/rebuild-index" label="İndeksi yenile" small />}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {UNIT_CODES.map((u) => {
            const list = items.filter((i) => i.unitCode === u);
            return (
              <div key={u} className="rounded-xl border p-3" style={{ borderColor: UNIT_META[u].color + "88" }}>
                <UnitTag code={u} />
                <p className="font-mono-ui mt-1 text-[10.5px] text-[var(--faint)]">{UNIT_META[u].cluster}</p>
                <ul className="mt-2 grid gap-1 text-[12.5px]">
                  {list.length === 0 ? <li className="text-[var(--faint)]">boş</li> : list.map((i) => (<li key={i.id} className="flex items-center gap-1.5"><span className="dot" style={{ ["--u" as string]: UNIT_META[u].color }} />{i.title}{i.kind === "SKILL" && <Chip tone="c-wait">skill</Chip>}</li>))}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[12.5px] text-[var(--muted)]">Son indeks: {snap?.builtAt ? fmtDate(snap.builtAt) : "henüz yenilenmedi"}. BIRIM-05 → BIRIM-01..04 koruma kenarları: {g.edges.filter((e) => e.type === "GUARD").length}.</p>
        {g.sharedVaultCandidates.length > 0 && (
          <div className="mt-3 rounded-xl border border-[var(--accent)] p-3 text-[13px]"><strong>Ortak Vault adayı sinyali:</strong> {g.sharedVaultCandidates.map((s) => `${s.node} ← ${s.units.join(", ")}`).join(" · ")}</div>
        )}
      </Panel>

      <Panel i={3} className="mt-4" title="Vault ve Skill kayıtları" kicker="01_Vault · 02_SKILL">
        {items.length === 0 ? <Empty>Henüz Vault’a işlenmiş kayıt yok. Defter sayfasından aday akışını çalıştırın.</Empty> : (
          <div className="grid gap-3">
            {items.map((i) => (
              <details key={i.id} className="rounded-xl border border-[var(--line)] p-3">
                <summary className="flex cursor-pointer flex-wrap items-center gap-3"><UnitTag code={i.unitCode} link={false} /><strong>{i.title}</strong><Chip tone={i.kind === "SKILL" ? "c-wait" : "c-info"}>{i.kind}</Chip><span className="font-mono-ui ml-auto text-[11px] text-[var(--faint)]">{i.path}</span></summary>
                <pre className="font-mono-ui mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-[var(--bg-2)] p-3 text-[12px]">{i.content}</pre>
              </details>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}
