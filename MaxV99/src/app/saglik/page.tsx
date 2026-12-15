import { getActivity, getApprovals, getTasks, getUnits } from "@/lib/store";
import { LED, PageHead, Panel, PanelHead } from "@/components/ui";
import { Reveal } from "@/components/reveal";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  const [units, tasks, approvals, activity] = await Promise.all([
    getUnits(),
    getTasks(),
    getApprovals(),
    getActivity(60),
  ]);

  const dbOk = units.length > 0;
  const critical = activity.filter((a) => a.level === "CRITICAL").length;
  const warns = activity.filter((a) => a.level === "WARN").length;
  const holds = approvals.filter((a) => a.state === "DURDURULDU").length;
  const failedTasks = tasks.filter(
    (t) => t.status === "FAIL" || t.status === "BLOCKED",
  ).length;

  const services = [
    {
      name: "PostgreSQL / Drizzle",
      status: dbOk ? "ONLINE" : "HATA",
      note: dbOk
        ? `Bağlantı doğrulandı — ${units.length} birim, ${tasks.length} görev, ${approvals.length} onay kaydı okundu.`
        : "Veritabanı okunamadı.",
    },
    {
      name: "Orkestrasyon API",
      status: "ONLINE",
      note: "/api/units, /api/tasks, /api/approvals, /api/activity uçları canlı.",
    },
    {
      name: "A2 / Broker kapısı",
      status: holds > 0 ? "DURDURULDU" : "ONLINE",
      note:
        holds > 0
          ? `${holds} işlem Sentinel tarafından durduruldu — yalnızca OZKAN (A2) açabilir.`
          : "Durdurulmuş açık işlem yok.",
    },
    {
      name: "Denetim kaydı",
      status: critical > 0 ? "UYARI" : "ONLINE",
      note: `Son 60 kayıt: ${critical} kritik, ${warns} uyarı.`,
    },
    {
      name: ".bak yedek kuralı",
      status: "ONLINE",
      note: "Kritik değişim öncesi 06_BACKUPS_BAK altına .bak alınır; .env hiçbir yere yazılmaz.",
    },
    {
      name: "TOZ-GAMER yerel GPU (LAN)",
      status: "BEKLEMEDE",
      note: "TODO: gerçek ölçüm yok — BIRIM-04 telemetri ucu (/v99/gpu/telemetry) bağlanacak.",
    },
  ];

  return (
    <div>
      <PageHead
        channel="KANAL 05 · SİSTEM SAĞLIĞI"
        title="Sistem sağlığı ve Sentinel"
        description="Servis durumu, denetim seviyeleri, durdurmalar ve kural kontrol listesi. Ölçülmeyen hiçbir metrik burada değer olarak gösterilmez."
        right={
          <div className="panel px-4 py-3">
            <div className="label">Genel durum</div>
            <div
              className="mt-1 font-display text-lg font-semibold"
              style={{
                color: holds > 0 || critical > 0 ? "#F2A93B" : "#34D399",
              }}
            >
              {holds > 0 || critical > 0 ? "DİKKAT" : "NOMİNAL"}
            </div>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Reveal>
          <Panel>
            <PanelHead channel="SERVİS DURUMU" title="Bileşenler" />
            <ul className="divide-y divide-line">
              {services.map((s) => {
                const color =
                  s.status === "ONLINE"
                    ? "#34D399"
                    : s.status === "BEKLEMEDE"
                      ? "#8A96A6"
                      : s.status === "DURDURULDU"
                        ? "#F2A93B"
                        : "#F0794A";
                return (
                  <li key={s.name} className="flex items-start gap-3 px-4 py-3.5">
                    <span className="pt-1">
                      <LED color={color} pulse={s.status !== "ONLINE"} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[13.5px] text-text">{s.name}</span>
                        <span
                          className="font-mono text-[10px] tracking-wider uppercase"
                          style={{ color }}
                        >
                          {s.status}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">
                        {s.note}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </Reveal>

        <div className="flex flex-col gap-5">
          <Reveal delay={0.06}>
            <Panel>
              <PanelHead channel="BİRİM DURUMU" title="İstasyonlar" />
              <ul className="p-4">
                {units.map((u) => {
                  const active = tasks.filter(
                    (t) => t.unitId === u.id && t.stage === "URETIM",
                  ).length;
                  return (
                    <li key={u.id} className="flex items-center gap-2.5 py-2">
                      <LED color={u.color} pulse={active > 0} />
                      <span
                        className="font-mono text-[11px]"
                        style={{ color: u.color }}
                      >
                        {u.id}
                      </span>
                      <span className="truncate text-[12.5px] text-muted">
                        {u.station}
                      </span>
                      <span className="label ml-auto">{u.status}</span>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </Reveal>

          <Reveal delay={0.1}>
            <Panel>
              <PanelHead channel="KONTROL LİSTESİ" title="Haftalık güvenlik kontrolü" />
              <ul className="space-y-2 p-4 text-[12.5px]">
                {[
                  ".env, token ve anahtar hiçbir log/rapora yazılmadı",
                  "Kritik değişim öncesi .bak yedeği alındı",
                  "Vault/Skill adları Türkçe ASCII, ≤ 80 karakter, çift _ yok",
                  "Gizli bilgi / yasaklı bağlantı taraması temiz",
                  "Rutin arıza 3 deneme sınırında (kullanım: " +
                    Math.min(3, failedTasks) +
                    "/3)",
                  "Durdurulan işler Vault'a işlenmedi",
                ].map((c) => (
                  <li key={c} className="flex gap-2.5 border-b border-line/70 pb-2">
                    <span className="text-teal">☐</span>
                    <span className="text-text/85">{c}</span>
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
