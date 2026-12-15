import { PageHead, Panel, PanelHead } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import {
  APPROVAL_GATES,
  GATE_META,
  HYPEORBIT_TASK_STATUS_V99,
  STATUS_META,
  TASK_STAGES,
  STAGE_META,
} from "@/lib/enums";

export const dynamic = "force-dynamic";

const ROLES = [
  { code: "ROLE-OWNER-001", name: "OZKAN", type: "HUMAN_OWNER", level: "A2", note: "Nihai insan onayı. Günlük işe karışmaz, A2 kararlarını verir, OPENCODE'u çağırır." },
  { code: "ROLE-CEO-001", name: "HERMES", type: "CEO_ORCHESTRATOR", level: "A1", note: "Tek CEO ve tek yönetim merkezi. Görev atar, 5 defteri toplar, ön onay verir; A2 onaylayamaz." },
  { code: "ROLE-UNIT-01..04", name: "BIRIM-01..04", type: "SPECIALIST_UNIT", level: "A0", note: "Kendi uzmanlık alanında üretir; kendi kapsamını genişletemez." },
  { code: "ROLE-UNIT-05", name: "BIRIM-05", type: "SENTINEL_BROKER", level: "A0+SENTINEL", note: "DUR dediğinde HERMES onayı olmadan iş devam edemez; Broker kapı bekçisi." },
  { code: "ROLE-EXT-OPENCODE-001", name: "OPENCODE", type: "EXTERNAL_TOOL", level: "SİSTEM DIŞI", note: "Haritada düğüm değildir; yalnızca OZKAN çağırır. Sistem ona bağlı değildir." },
  { code: "ROLE-MEMORY-VAULT-001", name: "VAULT", type: "CORPORATE_MEMORY", level: "—", note: "CEO değildir, görev atamaz, onay vermez; yalnızca hafıza katmanı." },
];

export default function SettingsPage() {
  return (
    <div>
      <PageHead
        channel="KANAL 06 · AYARLAR VE REFERANS"
        title="Yetki matrisi, enum referansı ve kurallar"
        description="Bu ekran salt okunurdur: yetki ve enum tanımları kod tarafında (src/lib/enums.ts) tek kaynaktan yönetilir, arayüz yalnızca yansıtır."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Reveal>
          <Panel>
            <PanelHead channel="ROLLER VE YETKİ" title="Yetki matrisi" />
            <div className="divide-y divide-line">
              {ROLES.map((r) => (
                <div key={r.code} className="grid gap-1.5 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[14px] text-text">
                      {r.name}
                    </span>
                    <span className="rounded-sm border border-line px-1.5 py-0.5 font-mono text-[9.5px] tracking-wider text-teal uppercase">
                      {r.level}
                    </span>
                    <span className="label ml-auto">{r.type}</span>
                  </div>
                  <p className="text-[12.5px] leading-snug text-muted">{r.note}</p>
                  <span className="font-mono text-[10px] text-muted">{r.code}</span>
                </div>
              ))}
            </div>
          </Panel>
        </Reveal>

        <div className="flex flex-col gap-5">
          <Reveal delay={0.05}>
            <Panel>
              <PanelHead
                channel="HYPEORBIT_TASK_STATUS_V99"
                title="Teslim durumu enum'ı"
              />
              <ul className="divide-y divide-line">
                {HYPEORBIT_TASK_STATUS_V99.map((s) => (
                  <li key={s} className="flex items-center gap-3 px-4 py-2.5">
                    <i
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: STATUS_META[s].color }}
                    />
                    <span className="w-40 font-mono text-[11.5px] text-text">
                      {s}
                    </span>
                    <span className="text-[12.5px] text-muted">
                      {STATUS_META[s].hint}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </Reveal>

          <Reveal delay={0.08}>
            <Panel>
              <PanelHead channel="GÖREV SAHNESİ" title="Yaşam döngüsü" />
              <div className="flex flex-wrap items-center gap-2 p-4">
                {TASK_STAGES.map((s, i) => (
                  <span key={s} className="flex items-center gap-2">
                    <span
                      className="rounded-sm border px-2 py-1 font-mono text-[10.5px] tracking-wider uppercase"
                      style={{
                        color: STAGE_META[s].color,
                        borderColor: `${STAGE_META[s].color}55`,
                        background: `${STAGE_META[s].color}12`,
                      }}
                    >
                      {STAGE_META[s].label}
                    </span>
                    {i < TASK_STAGES.length - 1 && (
                      <span className="text-line2">→</span>
                    )}
                  </span>
                ))}
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.11}>
            <Panel>
              <PanelHead channel="ONAY KAPILARI" title="Üç kapı" />
              <ul className="p-4">
                {APPROVAL_GATES.map((g) => (
                  <li key={g} className="border-b border-line py-2 last:border-0">
                    <div className="text-[13px] text-text">{GATE_META[g].label}</div>
                    <div className="label mt-0.5">{GATE_META[g].who}</div>
                  </li>
                ))}
              </ul>
            </Panel>
          </Reveal>

          <Reveal delay={0.14}>
            <Panel>
              <PanelHead channel="DOSYA KURALLARI" title="Türkçe ASCII ve adlandırma" />
              <ul className="space-y-1.5 p-4 font-mono text-[11.5px] leading-relaxed tracking-wide text-muted">
                <li>ğ→g, ü→u, ö→o, ı→i, ş→s, ç→c</li>
                <li>baş/son - ve _ temizlenir, çift _ → tek _</li>
                <li>uzunluk en fazla 80 karakter</li>
                <li>skill klasörü _SKILL ile biter, Vault dosyası bitmez</li>
                <li>.env / token / anahtar hiçbir yere yazılmaz</li>
                <li>kritik değişim öncesi 06_BACKUPS_BAK altına .bak</li>
              </ul>
            </Panel>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
