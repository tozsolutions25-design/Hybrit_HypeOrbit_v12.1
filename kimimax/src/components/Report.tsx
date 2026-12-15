import { db } from "@/db";
import { testRuns } from "@/db/schema";
import { desc } from "drizzle-orm";

const COMMENTS: { t: string; b: string }[] = [
  {
    t: "Faz-kilitli kapı mantigi saglam",
    b: "Tek seferde yigma yasagi, her fazin kanit uretmeden acilmamasi seklinde kodlandi: sanal dongu (ADIM 0) bitmeden canli klasorlere tek bir satir bile yazilmiyor. Bu, en buyuk operasyonel riski (yarim kurulum + geri alinamayan degisiklik) teknik olarak engelliyor.",
  },
  {
    t: "Tek yazma kapisi (Broker) uygulanabilir",
    b: "Allowlist + lockedRoots ikilisi kodda: cekirdek klasorler (core, broker, sentinel, logs, models_router, 01_VAULT) hicbir ajan icin kapali, dis girdi ise 02_MAILBOX_IN / 03_OUTBOX_AJAN drop-zone'ina yonlendiriliyor. V-TEST-05 bunu uc farkli denemeyle kanitliyor.",
  },
  {
    t: "Audit zinciri dogrulanabilir",
    b: "audit.jsonl satirlari prev -> sha baglantisiyla zincirleniyor; tek bir satir degistirilince zincir kopuyor ve V-TEST-01 FAIL veriyor. anchors.txt ikinci bir ozet katmani olusturuyor.",
  },
  {
    t: "Iki kademeli uretim en kritik halka",
    b: "DRAFT_LOWRES -> param_lock -> onay kapisi -> FINAL_HIGHRES zincirinde parametre hash'i her adimda yeniden hesaplanip karsilastiriliyor. Onay verilmeden yapilan terfi denemesi BLOCKED oluyor; bu, geri alinamaz maliyetli uretimi dogru yerden koruyor.",
  },
  {
    t: "Karantina hizi iyi, derinligi sinirli",
    b: "Regex tabanli tarama 8 kalibi (prompt injection, silme komutu, yetki artirma, anahtar sizintisi) yakaliyor ve kanitlanabilir. Ancak yeni bicimli saldirilari kacirabilir; tek katman olarak yeterli gorulmemeli.",
  },
  {
    t: "Kuyruk durum makinesi net",
    b: "QUEUED -> CLAIMED -> DRAFT_LOWRES -> WAITING_APPROVAL -> FINAL_HIGHRES -> DONE (+ BLOCKED / CANCELLED) ve auto_pull / manual_release modlari ayri ayri test ediliyor. Gamer kapaliyken isin beklemesi, acilinca devralinmasi dogrulaniyor.",
  },
];

const RECOMMENDATIONS: { p: "YUKSEK" | "ORTA" | "DUSUK"; t: string; b: string }[] = [
  {
    p: "YUKSEK",
    t: "Karantinaya ikinci katman: imza/whitelist + LLM siniflandirma",
    b: "Mevcut regex katmani hizli; buna ek olarak dis kaynakli iceriklerin hash'i bir imza listesiyle karsilastirilsin, eslesmeyenler ucuz bir modelle siniflandirilsin. Aksi halde saldiri deseni degistiginde koruma dusmus olur.",
  },
  {
    p: "YUKSEK",
    t: "Medya islerinde varsayilan mod manual_release olsun",
    b: "Yuksek cozunurluk uretimi geri alinamaz maliyet uretir. Yeni acilan isler icin varsayilan 'manual_release' OZKAN tarafindan acikca 'auto_pull' ile degistirilebilir sekilde birakilsin.",
  },
  {
    p: "YUKSEK",
    t: "Nemotron / NIM anahtari saglanmadan FAZ 3 PASS ilan edilmesin",
    b: "Bu ortamda API anahtari bulunmadigi icin saglik cagrisi DOGRULANAMADI kaldi. Anahtar ortam degiskeni olarak verildiginde router_config.json icindeki base_url + model ile canli bir /v1/models sorgusu eklenmeli.",
  },
  {
    p: "ORTA",
    t: "Gamer heartbeat zaman asimi -> otomatik OPENCODE ticket",
    b: "V-TEST-07'de ariza elle canlandi. Heartbeat 3 tur kesilirse ticket otomatik acilsin, sentinel alerts altina dusursun; boylece ariza gorunurlugu insana bagli kalmaz.",
  },
  {
    p: "ORTA",
    t: "Audit zincirini gunluk olarak dis diske/imzali manifest'e bagla",
    b: "anchors.txt gunluk hash'i backups_sys/manifests altina yazilsin; yerel disk degistiginde kanit zinciri kopmasin.",
  },
  {
    p: "ORTA",
    t: "Haftalik defter sablonlarini HERMES otomatik uretsin",
    b: "2026-W50 gibi hafta klasoru ve BIRIM-01..06 sablon dosyalari pazartesi otomatik olusturulsun; birimlerin [VAULT_ADAY] yazmasi boylece standartlasir.",
  },
  {
    p: "ORTA",
    t: "V-TEST-08 olarak gizli-veri rota testi eklensin",
    b: "router_config.json'da 'gizli / kvkk / musteri_verisi' kelimeleri local_gpu'ya zorluyor; bu kural henuz test edilmedi. Bulut kanalina bilerek gonderilmeye calisilan bir girdiyle engellendigi kanitlanmali.",
  },
  {
    p: "DUSUK",
    t: "Dashboard'a KPI ozeti (BIRIM-06) eklensin",
    b: "Haftalik onay sureci, red orani, karantina sayisi ve GPU kuyruk bekleme suresi tek bantta ozetlensin; Cuma degerlendirmesi boylece veriyle acilsin.",
  },
];

export default async function Report() {
  const last = await db
    .select()
    .from(testRuns)
    .orderBy(desc(testRuns.id))
    .limit(100);

  const runId = last[0]?.runId ?? null;
  const tests = runId ? last.filter((t) => t.runId === runId).slice().reverse() : [];
  const passed = tests.filter((t) => t.status === "PASS").length;
  const failed = tests.length - passed;

  return (
    <section id="rapor" className="scroll-mt-24">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3">
        <div>
          <span className="kicker text-signal-deep">EKIP B - SANAL DOGRULAMA RAPORU</span>
          <h2 className="display mt-2 text-[34px] md:text-[46px]">Yorum, Sonuc, Oneri</h2>
        </div>
        <p className="max-w-md font-mono text-[11px] leading-relaxed text-ink-soft">
          ADIM 0.3 karar kapisi: tek bir hata ciksa canli kuruluma GECILMEZ,
          sorun OZKAN'a kok nedeniyle raporlanir ve tum sanal testler bastan
          calistirilir.
        </p>
      </div>

      {/* SONUC BANDI */}
      <div className="mb-8 grid gap-px border border-ink bg-rule md:grid-cols-4">
        <div className="bg-paper p-5">
          <div className="kicker text-ink-soft">Son kosu</div>
          <div className="mt-2 font-mono text-[13px]">{runId ?? "KOSULMADI"}</div>
        </div>
        <div className="bg-paper p-5">
          <div className="kicker text-ink-soft">PASS</div>
          <div className="display mt-1 text-[40px] text-pass">{passed}</div>
        </div>
        <div className="bg-paper p-5">
          <div className="kicker text-ink-soft">FAIL</div>
          <div className="display mt-1 text-[40px] text-stop">{failed}</div>
        </div>
        <div className="bg-paper p-5">
          <div className="kicker text-ink-soft">Hukum</div>
          <div className="mt-2 font-display text-[15px] font-800 uppercase leading-tight">
            {tests.length === 0
              ? "Test kosulmadi"
              : failed === 0
                ? "Sanal gecis - canliya gecis icin OZKAN onayi bekleniyor"
                : "GECIS YOK - duzeltilip yeniden kosulmali"}
          </div>
        </div>
      </div>

      {/* TEST TABLOSU */}
      <div className="rule-box mb-10 overflow-x-auto">
        <table className="ledger min-w-[720px]">
          <thead>
            <tr>
              <th>Kod</th>
              <th>Senaryo</th>
              <th>Sonuc</th>
              <th>Sure</th>
              <th>SHA-256 (cikti)</th>
            </tr>
          </thead>
          <tbody>
            {tests.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-ink-soft">
                  Henuz sanal test kosulmadi. Konsolun [4] Log/Kanit ekranindan
                  "Sanal Test Paketini Calistir" ile ADIM 0.2 dongusunu baslatin.
                </td>
              </tr>
            )}
            {tests.map((t) => (
              <tr key={t.id}>
                <td className="font-600">{t.code}</td>
                <td className="max-w-[380px] text-[11px] leading-snug">{t.name}</td>
                <td>
                  <span
                    className={`chip ${t.status === "PASS" ? "border-pass text-pass" : "border-stop text-stop"}`}
                  >
                    {t.status}
                  </span>
                </td>
                <td>{t.durationMs} ms</td>
                <td className="hash">{t.sha ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* YORUMLAR + GORSEL */}
      <div className="mb-10 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div>
          <h3 className="kicker mb-4 text-signal-deep">1 - Yorumlar (mimari denetim)</h3>
          <ol className="space-y-5">
            {COMMENTS.map((c, i) => (
              <li key={c.t} className="grid grid-cols-[38px_minmax(0,1fr)] gap-3">
                <span className="font-mono text-[13px] font-600 text-signal-deep">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-display text-[15px] font-800 uppercase tracking-[-0.01em]">
                    {c.t}
                  </p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ink/85">
                    {c.b}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <figure className="self-start">
          <div className="relative overflow-hidden border border-ink">
            <img
              src="images/dossier.jpg"
              alt="Basilmis devreye alma dosyasi, imza ve kaşe bloklari"
              className="w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#17150f]/45 via-transparent to-transparent" />
          </div>
          <figcaption className="mt-2 font-mono text-[10px] leading-relaxed text-ink-soft">
            Kanit standardi: her faz dosyasi tarih/saat, cihaz adi, islem, cikti
            ozeti ve SHA-256 icerir. Imza bloklari OZKAN'a aittir.
          </figcaption>
        </figure>
      </div>

      {/* ONERILER */}
      <div className="mb-10">
        <h3 className="kicker mb-4 text-signal-deep">2 - Oneriler (oncelik sirasi)</h3>
        <ul className="border-t-2 border-ink">
          {RECOMMENDATIONS.map((r) => (
            <li
              key={r.t}
              className="grid gap-2 border-b border-rule py-4 md:grid-cols-[110px_minmax(0,1fr)] md:gap-6"
            >
              <span
                className={`chip h-fit ${
                  r.p === "YUKSEK"
                    ? "border-stop text-stop"
                    : r.p === "ORTA"
                      ? "border-signal-deep text-signal-deep"
                      : "border-ink-soft text-ink-soft"
                }`}
              >
                {r.p}
              </span>
              <div>
                <p className="font-display text-[15px] font-800 uppercase tracking-[-0.01em]">
                  {r.t}
                </p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink/85">{r.b}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* DOGRULANAMADI */}
      <div className="mb-10 border-2 border-stop bg-[#f7e9e5] p-5 md:p-7">
        <h3 className="kicker mb-4 text-stop">
          3 - DOGRULANAMADI / EKSIK BILGI (uydurma yok)
        </h3>
        <ul className="grid gap-2.5 font-mono text-[12px] leading-relaxed md:grid-cols-2">
          {[
            "C:\\HYPEORBIT_System, D:\\HYPEORBIT_Doc, E:\\LOCAL canli klasor agaci - bu ortamda Windows koku yok, YAZMA YAPILMADI (izole sandbox kullanildi).",
            "MONSTER <-> TOZ-GAMER ag/hostname/ping, sabit IP, disk alani - DOGRULANAMADI (ayni LAN erisimi yok).",
            "NVIDIA NIM / Nemotron API anahtari saglanmadi - saglik cagrisi DOGRULANAMADI.",
            "ComfyUI (TOZ-GAMER:8188) ve Ollama (:11434) uclari - DOGRULANAMADI, uretim worker simulasyonu ile dogrulandi.",
            "Windows servis kaydi (sc create), Windows Firewall port acilimi - DOGRULANAMADI.",
            "Obsidian / Graphify gercek kurulumu - iliski haritasi sanal ortamda modellendi.",
            "Hermes Agent Desktop gercek kurulumu - yazma siniri ACL dosyasi ile modellendi.",
            "Yedekleme (backups_sys) gercek snapshot alimi - klasor hazir, islev DOGRULANAMADI.",
          ].map((x) => (
            <li key={x} className="flex gap-2">
              <span className="text-stop">x</span>
              <span>{x}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* KARAR */}
      <div className="rule-box grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_240px] md:p-7">
        <div>
          <h3 className="kicker mb-3 text-signal-deep">4 - Karar talebi</h3>
          <p className="serif-note text-[22px] leading-snug md:text-[26px]">
            Sanal dogrulama dongusu tamamlandiginda sistem OZKAN'a sunulur; canli
            FAZ 1 kurulumuna yalnizca acik onaydan sonra gecilir.
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-ink/85">
            Bu sayfadaki tum kanitlar bu ortamda uretildi ve SHA-256 ile
            imzalandi. Dis yayin, harcama, kritik dosya silme, guvenlik/port/kok
            degisikligi, yeni skill/MCP/model canliya alimi, Cuma Vault/Skill
            onaylari ve taslaktan yuksek cozunurluge gecis karari OZKAN'a aittir.
          </p>
        </div>
        <div className="flex flex-col justify-between gap-4 border-t border-rule pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div>
            <div className="kicker text-ink-soft">Onay makami</div>
            <div className="display mt-1 text-[34px]">OZKAN</div>
            <div className="font-mono text-[11px] text-ink-soft">
              Nihai insan karar ve onay
            </div>
          </div>
          <div className="border border-dashed border-ink px-3 py-4 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
            Imza / tarih
          </div>
        </div>
      </div>
    </section>
  );
}
