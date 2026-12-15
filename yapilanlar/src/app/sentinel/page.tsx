import { desc } from "drizzle-orm";
import { db } from "@/db";
import { backups, incidents, sentinelHalts } from "@/db/schema";
import { ApiButton, ApiForm } from "@/components/client";
import { Empty, GenericChip, PageHeader, Panel, ago } from "@/components/ui";
import { ensureSeed } from "@/lib/seed";
import { gateStatus } from "@/lib/services/tasks";

export const dynamic = "force-dynamic";

export default async function SentinelPage() {
  await ensureSeed();
  const [halts, incs, baks, gate] = await Promise.all([
    db.select().from(sentinelHalts).orderBy(desc(sentinelHalts.id)).limit(20),
    db.select().from(incidents).orderBy(desc(incidents.id)).limit(20),
    db.select().from(backups).orderBy(desc(backups.id)).limit(10),
    gateStatus(null),
  ]);
  return (
    <>
      <PageHeader kicker="BIRIM-05 · Sentinel · Broker" title="Güvenlik, arıza ve yedek">
        BIRIM-05 koruma yazar, üretim yapmaz. “DUR” dediği iş HERMES onayı olmadan devam etmez. Rutin arızada en fazla 3 onarım denemesi; güvenlik riskinde deneme yok, anında DUR.
      </PageHeader>

      <Panel i={1} title="Broker kapısı" kicker="Genel durum" action={<span className={`chip ${gate.allClear ? "c-ok" : "c-err"}`}>{gate.allClear ? "Temiz" : "DUR aktif"}</span>}>
        <ul className="grid gap-2 text-[13.5px]">{gate.gates.map((g) => (<li key={g.gate} className="flex items-center gap-3"><span className={`chip ${g.ok ? "c-ok" : "c-err"}`}>{g.ok ? "OK" : "DUR"}</span><span className="font-mono-ui text-[12px]">{g.gate}</span><span className="text-[var(--muted)]">{g.detail}</span></li>))}</ul>
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel i={2} title="DUR sinyalleri" kicker="Sentinel">
          {halts.length === 0 ? <Empty>Kayıt yok.</Empty> : (
            <ul className="mb-4 grid gap-2">{halts.map((h) => (<li key={h.id} className="rounded-xl border border-[var(--line)] p-3 text-[13px]"><div className="flex flex-wrap items-center gap-2"><span className={`chip ${h.active ? "c-err" : "c-mute"}`}>{h.active ? "AKTİF" : "kaldırıldı"}</span><span className="chip c-wait">{h.severity}</span><span className="font-mono-ui text-[11.5px] text-[var(--faint)]">#{h.id} · {h.scope} · {h.createdBy} · {ago(h.createdAt)}</span></div><p className="mt-1">{h.reason}</p>{h.active && <div className="mt-2"><ApiButton small url={`/v99/sentinel/halts/${h.id}/release`} body={{ note: "HERMES onayı ile devam" }} label="DUR kaldır (HERMES)" /></div>}</li>))}</ul>
          )}
          <p className="kicker mb-2">DUR ver (BIRIM-05 / OZKAN)</p>
          <ApiForm url="/v99/sentinel/halt" submit="DUR sinyali gönder" fields={[{ name: "scope", label: "Kapsam", type: "select", required: true, options: [{ value: "task" }, { value: "service" }, { value: "access" }] }, { name: "severity", label: "Önem", type: "select", defaultValue: "RUTIN", required: true, options: [{ value: "RUTIN" }, { value: "GUVENLIK" }] }, { name: "taskCode", label: "Görev kodu (scope=task)" }, { name: "target", label: "Hedef servis/erişim" }, { name: "reason", label: "Gerekçe", required: true, full: true }]} />
        </Panel>

        <Panel i={3} title="Arıza ve kök neden" kicker="3 deneme kuralı">
          {incs.length === 0 ? <Empty>Kayıt yok.</Empty> : (
            <ul className="mb-4 grid gap-2">{incs.map((n) => (<li key={n.id} className="rounded-xl border border-[var(--line)] p-3 text-[13px]"><div className="flex flex-wrap items-center gap-2"><span className="font-mono-ui text-[12px]">{n.code}</span><GenericChip v={n.state} /><span className="font-mono-ui ml-auto text-[11.5px]">deneme {n.attempts}/3</span></div><p className="mt-1">{n.title}</p>{n.rootCause && <p className="text-[12.5px] text-[var(--muted)]">Kök neden: {n.rootCause}</p>}{n.state === "ACIK" && <div className="mt-2"><ApiButton small url="/v99/incidents/root-cause" body={{ incidentCode: n.code, attemptNote: "Onarım denemesi (panel)" }} label="Onarım denemesi kaydet" /></div>}</li>))}</ul>
          )}
          <p className="kicker mb-2">Yeni arıza (BIRIM-05 / HERMES)</p>
          <ApiForm url="/v99/incidents/root-cause" submit="Arıza aç" fields={[{ name: "title", label: "Başlık", required: true, full: true }, { name: "taskCode", label: "Görev kodu" }, { name: "security", label: "Güvenlik riski (deneme yok, anında DUR)", type: "checkbox" }]} />
        </Panel>
      </div>

      <Panel i={4} className="mt-4" title=".bak yedekleri" kicker="06_BACKUPS_BAK · SHA-256">
        {baks.length === 0 ? <Empty>Henüz yedek yok.</Empty> : (
          <div className="scroll-x"><table className="tbl"><thead><tr><th>Hedef</th><th>.bak</th><th>SHA-256</th><th>Doğrulama</th><th>Tarih</th></tr></thead><tbody>{baks.map((b) => (<tr key={b.id}><td className="font-mono-ui text-[12px]">{b.target}</td><td className="font-mono-ui text-[12px]">{b.bakPath}</td><td className="font-mono-ui text-[11px]">{b.sha256.slice(0, 16)}…</td><td><span className={`chip ${b.verified ? "c-ok" : "c-err"}`}>{b.verified ? "doğrulandı" : "HATA"}</span></td><td className="text-[12.5px]">{ago(b.createdAt)}</td></tr>))}</tbody></table></div>
        )}
        <div className="mt-5 border-t border-[var(--line)] pt-4"><p className="kicker mb-2">Yedek al (yalnızca BIRIM-05)</p>
          <ApiForm url="/v99/backups/bak/create" submit="Yedekle ve doğrula" fields={[{ name: "target", label: "Kök’e göreli dosya yolu", required: true, placeholder: "03_STATE/gorev_durumlari.json" }, { name: "reason", label: "Gerekçe", required: true }]} />
          <p className="mt-2 text-[12px] text-[var(--faint)]">.env, anahtar ve token dosyaları reddedilir. Kök: HYPEORBIT_ROOT ortam değişkeni (yoksa ./HypeOrbit_V99).</p></div>
      </Panel>
    </>
  );
}
