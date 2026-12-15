import { getApprovals } from "@/lib/store";
import { PageHead, Panel, PanelHead } from "@/components/ui";
import { ApprovalGate } from "@/components/approval-gate";
import { Reveal } from "@/components/reveal";
import { A2_CATEGORIES, GATE_META } from "@/lib/enums";

export const dynamic = "force-dynamic";

export default async function ApprovalsPage() {
  const rows = await getApprovals();

  const counts = {
    BEKLIYOR: rows.filter((r) => r.state === "BEKLIYOR").length,
    ONAYLANDI: rows.filter((r) => r.state === "ONAYLANDI").length,
    RED: rows.filter((r) => r.state === "RED").length,
    DURDURULDU: rows.filter((r) => r.state === "DURDURULDU").length,
  };

  return (
    <div>
      <PageHead
        channel="KANAL 02 · ONAY KAPILARI VE BROKER"
        title="A2 onay merkezi"
        description="Çift kapı: HERMES ön onayı süzme yapar, OZKAN (A2) final kararı verir, BIRIM-05 teknik kontrolü yapar. DURDURULDU kayıt yalnızca OZKAN kararıyla açılır."
        right={
          <div className="flex gap-3">
            {Object.entries(counts).map(([k, v]) => (
              <div key={k} className="panel min-w-[86px] px-3 py-2.5">
                <div className="label">{k}</div>
                <div className="tnum mt-0.5 font-display text-xl font-semibold text-text">
                  {v}
                </div>
              </div>
            ))}
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Reveal>
          <Panel>
            <PanelHead
              channel="POST /v99/approvals/a2/{approval_id}/decision"
              title="Karar bekleyen kapılar"
              right={<span className="label hidden sm:inline">ANALOG KOL · ON / OFF</span>}
            />
            <ApprovalGate rows={rows} />
          </Panel>
        </Reveal>

        <div className="flex flex-col gap-5">
          <Reveal delay={0.06}>
            <Panel>
              <PanelHead channel="GET /v99/broker/gate-status" title="Kapı ve kural durumu" />
              <div className="space-y-3 p-4">
                {(["HERMES_ON_ONAY", "OZKAN_FINAL", "BIRIM05_TEKNIK"] as const).map(
                  (g) => {
                    const open = rows.filter(
                      (r) =>
                        r.gate === g &&
                        (r.state === "BEKLIYOR" ||
                          (g === "BIRIM05_TEKNIK" && r.state !== "ONAYLANDI")),
                    ).length;
                    return (
                      <div
                        key={g}
                        className="flex items-start justify-between gap-3 border-b border-line pb-2.5"
                      >
                        <div>
                          <div className="text-[13px] text-text">
                            {GATE_META[g].label}
                          </div>
                          <div className="label mt-0.5">{GATE_META[g].who}</div>
                        </div>
                        <span
                          className="tnum font-display text-lg font-semibold"
                          style={{ color: open > 0 ? "#F2A93B" : "#34D399" }}
                        >
                          {open}
                        </span>
                      </div>
                    );
                  },
                )}
                <p className="font-mono text-[10.5px] leading-relaxed tracking-wide text-muted">
                  Kanıt uygunluğu: görevin 12 maddelik teslim bilgisi eksiksiz
                  olmalı, Vault/Skill adında Türkçe ASCII kuralı ve gizli bilgi
                  yasağı sağlanmalı.
                </p>
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.1}>
            <Panel>
              <PanelHead channel="A2 KAPSAMI" title="Onay gerektiren işlemler" />
              <ul className="p-4">
                {A2_CATEGORIES.map((c, i) => (
                  <li
                    key={c}
                    className="flex items-center gap-3 border-b border-line/70 py-2 last:border-0"
                  >
                    <span className="tnum font-mono text-[10px] text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-[11.5px] tracking-wide text-text/90">
                      {c}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
