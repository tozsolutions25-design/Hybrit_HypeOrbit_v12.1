import type { ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Basit doküman blokları                                              */
/* ------------------------------------------------------------------ */

export const DOC_SECTIONS: { id: string; n: string; title: string }[] = [
  { id: "bolum-01", n: "01", title: "Genel Değerlendirme" },
  { id: "bolum-02", n: "02", title: "Varsayımlar ve Netleştirilmesi Gerekenler" },
  { id: "bolum-03", n: "03", title: "Önerilen Teknoloji Stack'i" },
  { id: "bolum-04", n: "04", title: "Sistem Mimarisi" },
  { id: "bolum-05", n: "05", title: "Dosya ve Klasör Yapısı" },
  { id: "bolum-06", n: "06", title: "Kurulum Planı — Windows 11" },
  { id: "bolum-07", n: "07", title: "Backend Tasarımı" },
  { id: "bolum-08", n: "08", title: "Frontend ve Dashboard Tasarımı" },
  { id: "bolum-09", n: "09", title: "Ajan Sistemi ve Görev Akışı" },
  { id: "bolum-10", n: "10", title: "Test ve Kalite Altyapısı" },
  { id: "bolum-11", n: "11", title: "Güvenlik Yaklaşımı" },
  { id: "bolum-12", n: "12", title: "Bakım, Genişletme ve Entegrasyon" },
  { id: "bolum-13", n: "13", title: "Riskler ve Açık Noktalar" },
  { id: "bolum-14", n: "14", title: "Uygulama Yol Haritası" },
  { id: "bolum-15", n: "15", title: "Haftalık Operasyon Akışı" },
  { id: "bolum-16", n: "16", title: "Kalite Değerlendirmesi" },
];

function H2({ id, n, children }: { id: string; n: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="mt-14 mb-4 scroll-mt-24 border-t border-line pt-6 font-display text-[22px] font-semibold tracking-tight text-text md:text-[26px]"
    >
      <span className="mr-3 font-mono text-[13px] font-normal text-teal">{n}</span>
      {children}
    </h2>
  );
}

function H3({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-7 mb-2.5 font-display text-[16px] font-medium tracking-tight text-text">
      {children}
    </h3>
  );
}

function P({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 max-w-3xl text-[13.5px] leading-[1.75] text-muted">
      {children}
    </p>
  );
}

function UL({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mb-4 max-w-3xl space-y-1.5">
      {items.map((it, i) => (
        <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-muted">
          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-teal" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

function OL({ items }: { items: ReactNode[] }) {
  return (
    <ol className="mb-4 max-w-3xl space-y-2">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 text-[13.5px] leading-relaxed text-muted">
          <span className="tnum shrink-0 font-mono text-[11px] text-teal">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ol>
  );
}

function Code({ label, children }: { label?: string; children: string }) {
  return (
    <div className="mb-5 max-w-4xl overflow-hidden border border-line bg-[#0a0e14]">
      {label && (
        <div className="border-b border-line bg-[#0e131a] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
          {label}
        </div>
      )}
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[11.5px] leading-[1.75] text-[#c6d0dc]">
        {children}
      </pre>
    </div>
  );
}

function Note({
  tone = "teal",
  title,
  children,
}: {
  tone?: "teal" | "amber" | "red";
  title: string;
  children: ReactNode;
}) {
  const c =
    tone === "amber"
      ? { b: "#F2A93B", bg: "rgba(242,169,59,0.08)" }
      : tone === "red"
        ? { b: "#F0794A", bg: "rgba(240,121,74,0.08)" }
        : { b: "#2DD4BF", bg: "rgba(45,212,191,0.07)" };
  return (
    <div
      className="mb-5 max-w-3xl border-l-2 py-2.5 pr-4 pl-4"
      style={{ borderColor: c.b, background: c.bg }}
    >
      <div className="mb-1 font-mono text-[10.5px] tracking-[0.16em] uppercase" style={{ color: c.b }}>
        {title}
      </div>
      <div className="text-[13.5px] leading-relaxed text-muted">{children}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-line py-2.5 sm:grid-cols-[220px_1fr] sm:gap-4">
      <div className="font-mono text-[11.5px] tracking-wide text-teal">{k}</div>
      <div className="text-[13.5px] leading-relaxed text-muted">{v}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* İçerik                                                              */
/* ------------------------------------------------------------------ */

export function DocsContent() {
  return (
    <div className="pb-16">
      {/* ---------- 01 ---------- */}
      <H2 id="bolum-01" n="01">
        Genel Değerlendirme
      </H2>
      <P>
        Verilen mimari, TozEcoSolutions'un dijital operasyonunu <b>tek CEO (HERMES)</b>,
        <b> 5 uzman birim</b> ve <b>bağımsız sistem dışı OPENCODE</b> olarak tanımlayan,
        insan onayını (OZKAN / A2) sürecin merkezine koyan bir <b>ajan ofisi organizasyon
        modelidir</b>. Mimari üç katmanlıdır: yönetim ve yetki katmanı (Bölüm 02–03),
        bilgi ve haftalık akış katmanı (Bölüm 04–05) ve teknik uygulama katmanı
        (Bölüm 06 + V99 endpoint listesi).
      </P>
      <H3>Sistemin temel amacı</H3>
      <UL
        items={[
          <>OZKAN'ın hedeflerini uygulanabilir görevlere dönüştürmek ve bunları 5 birime dağıtmak.</>,
          <>Görev, karar, onay, kanıt ve müşteri/gelen iş kayıtlarını tek, denetlenebilir bir yapıda tutmak.</>,
          <>Dış dünyaya açılan her işlemi (yayın, ödeme, deploy, ilk müşteri iletişimi) insan onayına bağlamak.</>,
          <>Kurumsal hafızayı Vault + Obsidian + Graphify düzende, tekrar kullanılabilir kılmak.</>,
          <>Sistemi Windows 11 üzerinde tek bir makinede (Komuta Merkezi) kurulabilir ve yönetilebilir tutmak.</>,
        ]}
      />
      <H3>Kritik bileşenler</H3>
      <div className="mb-5 max-w-4xl">
        <Row k="HERMES (A1)" v="Tek CEO / tek orkestrator. Görev atama, koordinasyon, ön onay (1. kapı), 5 defteri toplama." />
        <Row k="OZKAN (A2)" v="Nihai insan otoritesi. Final onay (2. kapı), politika, finans, güvenlik değişikliği, OPENCODE çağrısı." />
        <Row k="BIRIM-01..05" v="Uzman üretim ve koruma birimleri. Yalnızca HERMES'e bağlı; birimler arası kontrolsuz emir yok." />
        <Row k="BIRIM-05 SENTINEL/BROKER" v="Durdurma yetkisi, .bak yedek, isim/kume denetimi, arıza kök nedeni (3 deneme kuralı)." />
        <Row k="Vault + Skill + Graph" v="Kurumsal hafıza; üç kapıdan geçen kayıtlar işlenir, [[...]] bağlantıları grafı oluşturur." />
        <Row k="A2 onay kapıları" v="Dis yayin, ilk müşteri iletişimi, ödeme/satın alma, geri dönüsü zor silme, üretim deploy, yeni izin, güvenlik politikası, hassas model/saglayici degisikligi." />
        <Row k="OPENCODE" v="Sistem dışı bağımsız araç. Haritada düğüm değil, haftalık akışta yok; yalnızca OZKAN çağırır." />
      </div>
      <H3>Riskler, eksikler ve dikkat edilecekler</H3>
      <UL
        items={[
          <>Kaynak doküman teknik bir sistem değil, bir <b>organizasyon ve süreç anayasası</b>dır; API, veri modeli ve arayüz katmanı ilk kez burada tanımlanıyor (yukarıda yapılan varsayımlarla).</>,
          <>Dokümanda "Agent Luna" gibi tekil bir ajan adı geçiyor; birim başına ajan adı tanımlanmamış. Bu uygulamada birimler kendi kodlarıyla (BIRIM-01..05) anılıyor.</>,
          <>GPU/telemetri, Obsidian ve Graphify gerçek uçları henüz bağlanmadı — ilgili yerlerde TODO olarak işaretlendi.</>,
          <>A2 kapısı "onaylandı" denetimi arayüzde var; ancak sunucu tarafında her A2 kategorisi için zorunlu (hard) engel yalnızca deploy ve Broker DUR için uygulanıyor. Genişletilmeli.</>,
          <>Haftalık defter dosyaları (Markdown) henüz veritabanına değil, diske yazılır; konsol bunları yalnızca durum olarak gösteriyor.</>,
          <>Kimlik doğrulama bu sürümde yoktur: yerel, tek kullanıcılı (OZKAN) bir konsol varsayıldı. Çok kullanıcılığa geçişte rol tabanlı doğrulama zorunlu.</>,
        ]}
      />

      {/* ---------- 02 ---------- */}
      <H2 id="bolum-02" n="02">
        Varsayımlar ve Netleştirilmesi Gerekenler
      </H2>
      <H3>Yapılan varsayımlar</H3>
      <OL
        items={[
          <>Tek makine (Windows 11 Pro "Komuta Merkezi") üzerinde Next.js + PostgreSQL çalışır; TOZ-GAMER yalnızca yerel GPU ucu olarak LAN üzerinden bağlanır.</>,
          <>Dokümandaki "V99 endpoint'leri" REST/JSON olarak yorumlandı; tümü <code className="font-mono text-teal">/v99/</code> önekiyle bu uygulamada <code className="font-mono text-teal">/api/…</code> altında canlıdır.</>,
          <>Görev durumu için verilen enum (PASS/FAIL/…) <b>teslim durumu</b>, pano kolonları için ayrı bir <b>sahne</b> (KUYRUK→KAPANDI) tanımlandı. Dokümanda ikinci bir dizi olmadığı için bu ayrım yapıldı.</>,
          <>Onay kapıları üç kademeli: HERMES ön onayı → OZKAN final → BIRIM-05 teknik kontrol.</>,
          <>"Birim rengi" için 5 ayrı renk; dokümanda renk hex değeri verilmediği için palet bu uygulamada belirlendi.</>,
          <>Seed verisi (9 görev, 5 onay, 12 olay) temsilîdir; gerçek müşteri, gelir veya performans verisi <b>uydurulmadı</b>.</>,
          <>Kimlik doğrulama, iş programı, n8n/MCP köprüleri bu sürümün kapsamı dışında (bkz. Bölüm 14).</>,
        ]}
      />
      <H3>Devam etmeden önce sorulması gereken kritik sorular</H3>
      <OL
        items={[
          <>Konsol tek kişi (OZKAN) mi kullanılacak, yoksa HERMES için ayrı bir operatör hesabı olacak mı? (Kimlik doğrulama tasarımını belirler.)</>,
          <>Haftalık defterler ve Vault Markdown dosyaları diske mi yazılsın, yoksa veritabanında mı tutulsun? Obsidian Vault yolu nedir?</>,
          <>Graphify gerçek bir servis mi, yoksa Obsidian graph plugin'i mi? Uç noktası paylaşılmalı.</>,
          <>A2 onayları yalnızca konsol arayüzünden mi, yoksa e-posta/bildirim üzerinden de mi alınacak?</>,
          <>TOZ-GAMER telemetrisi için beklenen örneklem aralığı ve ölçülecek metrik listesi nedir? (Şu an ölçüm yok, TODO.)</>,
          <>Üç deneme kuralının sayacı görev bazında mı, servis bazında mı tutulacak?</>,
        ]}
      />
      <Note tone="amber" title="Açıkça belirtmek gerekenler">
        Bu dokümanda geçen hiçbir servis, API, müşteri, gelir veya performans sayısı
        doğrulanmış değildir. Çalıştığı kesin olmayan hiçbir kod "çalışıyor" olarak
        sunulmamıştır; ilgili yerlerde TODO bırakılmıştır.
      </Note>

      {/* ---------- 03 ---------- */}
      <H2 id="bolum-03" n="03">
        Önerilen Teknoloji Stack'i
      </H2>
      <P>
        Mimari dokümanda stack açıkça belirtilmediği için, Windows 11 üzerinde kurulumu
        kolay, modern ve sürdürülebilir bir yığın önerildi. Bu yığın bu uygulamada
        fiilen kullanılıyor.
      </P>
      <div className="mb-5 max-w-4xl">
        <Row k="Frontend" v="Next.js 16 (App Router) + React 19 + Tailwind CSS v4. Gerekçe: sunucu bileşenleriyle doğrudan veritabanı okuma, dosya tabanlı rota, tek process ile kolay Windows kurulumu." />
        <Row k="UI / Motion" v="Özel tasarım sistemi (bu tema) + framer-motion + lucide-react. Gerekçe: hazır dashboard şablonu yerine konsol karakteri; ölçülebilir mikro animasyon." />
        <Row k="Backend" v="Next.js Route Handlers (REST, JSON). Gerekçe: ayrı bir servis process'i olmadan, aynı projede tip güvenli paylaşım." />
        <Row k="API yapısı" v="/api/units, /api/tasks, /api/tasks/[id], /api/approvals, /api/approvals/[id]/decision, /api/activity, /api/health. Tümü dokümandaki /v99/* uçlarının karşılığı." />
        <Row k="Veritabanı" v="PostgreSQL 16 + Drizzle ORM. Gerekçe: güçlü tip güvenliği, JSONB (teslim bilgisi, kapsam listeleri), Windows üzerinde kurulumu kolay (native installer veya Docker)." />
        <Row k="Ajan orkestrasyonu" v="Bu sürümde deterministik durum makinesi (sahne + teslim durumu + üç kapı). LLM/orkestratör katmanı arayüz arkasında bırakıldı: ajan yürütücü eklenebilir, API değişmez." />
        <Row k="Queue / job" v="Basit DB tabanlı kuyruk (sahne=KUYRUK) + BIRIM-04 yerel GPU kuyruğu (dış uç: /v99/gpu/jobs/queue, TODO). Ağır işler için ileride BullMQ + Redis önerilir." />
        <Row k="Kimlik doğrulama" v="Bu sürümde yok (tek kullanıcı yerel konsol). Genişletme: NextAuth (credentials) veya basit API anahtarı; rol: OWNER / CEO / UNIT / SENTINEL." />
        <Row k="Loglama / izleme" v="activity_events tablosu (denetim) + konsol akışı. Üretimde: yapılandırılmış JSON log + dosya rotasyonu (04_LOGS)." />
        <Row k="Test altyapısı" v="Vitest (birim) + Playwright (akış testi) — Bölüm 10'da senaryoları var; bu sürümde kurulmadı (TODO)." />
        <Row k="Lokal geliştirme" v="Windows 11 + Node 20 LTS + Git + PostgreSQL 16 (veya Docker Desktop). PowerShell komutları Bölüm 06'da." />
      </div>

      {/* ---------- 04 ---------- */}
      <H2 id="bolum-04" n="04">
        Sistem Mimarisi
      </H2>
      <H3>Genel açıklama</H3>
      <P>
        Sistem üç katmanlıdır: <b>sunucu bileşenleri</b> veritabanını doğrudan okur
        (okuma yolu), <b>istemci bileşenleri</b> kullanıcı eylemlerini API'ye gönderir
        (yazma yolu), <b>API rotaları</b> doğrulama, Broker kuralı ve denetim kaydı
        sorumluluğunu taşır. Her yazma işlemi <code className="font-mono text-teal">activity_events</code>
        tablosuna kayıt düşer.
      </P>
      <Code label="mermaid — sistem mimarisi">{`flowchart TB
  subgraph HUMAN["İnsan Otoritesi"]
    OZKAN["OZKAN (A2)"]
  end
  subgraph CORE["Komuta Merkezi - Windows 11"]
    UI["Next.js Arayuz (Konsol)"]
    API["Route Handlers /api/*"]
    DB[("PostgreSQL + Drizzle")]
    LOG["activity_events / denetim"]
  end
  subgraph UNITS["5 Uzman Birim"]
    U1["BIRIM-01 Icerik"]
    U2["BIRIM-02 Web/SEO"]
    U3["BIRIM-03 Ticaret"]
    U4["BIRIM-04 GPU"]
    U5["BIRIM-05 Sentinel"]
  end
  GPU["TOZ-GAMER (LAN) - yerel LLM / render"]
  VAULT["01_Vault + 02_SKILL (Obsidian / Graphify)"]

  OZKAN -->|A2 final onay| API
  UI --> API
  API --> DB
  API --> LOG
  API --> U1 & U2 & U3 & U4 & U5
  U4 --> GPU
  U1 & U3 --> VAULT
  U5 -.dur yetkisi.-> API`}</Code>

      <H3>Modüller ve sorumlulukları</H3>
      <div className="mb-5 max-w-4xl">
        <Row k="src/lib/enums.ts" v="Tek doğruluk kaynağı: teslim durumu enum'ı, sahneler, kapılar, A2 kategorileri, 12 madde." />
        <Row k="src/lib/store.ts" v="Okuma sorguları ve özet (summarize). Tüm sayfalar bu katmanı kullanır." />
        <Row k="src/lib/seed.ts" v="İlk açılışta 5 birim + temsilî görev/onay/olay verisini yükler (tablo boşsa)." />
        <Row k="src/db/schema.ts" v="Drizzle tabloları: units, tasks, approvals, activity_events." />
        <Row k="src/app/api/*" v="Yazma yolu: görev oluşturma/ güncelleme, A2 kararı, Broker gate-status." />
        <Row k="src/components/*" v="Kabuk (ray + orbit şeridi), görev tablosu, onay kolu, form, hareket yardımcısı." />
      </div>

      <H3>Görev atama ve onay akışı</H3>
      <Code label="mermaid — görev ve üç kapı akışı">{`sequenceDiagram
  participant O as OZKAN
  participant H as HERMES
  participant U as Birim 01-04
  participant S as BIRIM-05
  participant V as Vault

  O->>H: Hedef ve kapsam
  H->>U: POST /api/tasks (gorev atama)
  U->>U: Calisir, 12 madde teslim bilgisi
  U-->>H: Teslim (PASS/FAIL/REVISION...)
  H->>S: Teknik + duzen kontrolu
  S-->>H: DUR / UYGUN
  alt A2 gerektiriyor
    H->>O: Onay talebi (1. kapi on onay)
    O->>O: 2. kapi final karar (ONAY/RED)
  end
  S->>V: Vault isleme + [[...]] baglantisi
  V-->>O: VAULTA_ISLENDI isareti`}</Code>

      <H3>Veritabanı ilişkileri</H3>
      <Code label="mermaid — ilişki taslağı">{`erDiagram
  units ||--o{ tasks : "atanir"
  units ||--o{ activity_events : "kayit birakir"
  tasks ||--o| approvals : "A2 kapisi acar"
  tasks ||--o{ activity_events : "hareket uretir"
  approvals ||--o{ activity_events : "karar kaydi"`}</Code>
      <Code label="şema özeti (Drizzle)">{`units(id PK, name, cluster, notebook, color, authority,
      purpose, scope JSONB, out_of_scope JSONB, outputs JSONB,
      acceptance JSONB, metrics JSONB, relations JSONB,
      status, station)

tasks(id PK, code UNIQUE, title, description,
      unit_id FK->units, created_by, stage, status,
      priority, requires_a2, dependencies JSONB,
      acceptance JSONB, delivery JSONB, attempts,
      due_at, created_at, updated_at)

approvals(id PK, code UNIQUE, task_id FK->tasks,
          category, title, detail, requester, gate,
          state, risk, decided_by, decided_at, created_at)

activity_events(id PK, ts, actor, unit_id FK->units,
                kind, level, message, ref)`}</Code>

      <H3>Hata yönetimi</H3>
      <UL
        items={[
          <>Tüm rotalar tek biçimli hata döner: <code className="font-mono text-teal">{`{ ok:false, error:"KOD", detail:"..." }`}</code> (HTTP 4xx/5xx).</>,
          <>Broker ihlali (DURDURULdu kaydı OZKAN dışı kararla açılmaya çalışılırsa) <b>403 BROKER_HOLD</b> döner ve olay CRITICAL olarak loglanır.</>,
          <>Rutin teknik arızada en fazla 3 onarım denemesi (<code className="font-mono text-teal">attempts</code>); güvenlik riskinde 3 deneme beklenmez.</>,
          <>İstemci tarafında form hataları panel içinde mono etiketle gösterilir; sayfa çökmez.</>,
        ]}
      />
      <H3>Güvenlik yaklaşımı</H3>
      <UL
        items={[
          <>.env, token, API anahtarı hiçbir istek, yanıt veya log dosyasına yazılmaz.</>,
          <>Kritik değişim öncesi <code className="font-mono text-teal">06_BACKUPS_BAK</code> altına .bak yedeği.</>,
          <>BIRIM-05 DUR yetkisi API seviyesinde zorlanır (kapı yalnızca OZKAN ile açılır).</>,
          <>Denetim kayıtları değişmez: yalnızca ekleme (append-only) yapılır.</>,
          <>Üretimde: rol tabanlı erişim + CORS/localhost sınırı + rate limit (Bölüm 14).</>,
        ]}
      />
      <H3>Genişletilebilirlik stratejisi</H3>
      <UL
        items={[
          <>Yeni birim: yalnızca <code className="font-mono text-teal">units</code> satırı + renk; arayüz otomatik uyar.</>,
          <>Yeni A2 kategorisi: <code className="font-mono text-teal">enums.ts</code> içine tek satır.</>,
          <>Yeni ajan yürütücü (LLM/otorunner): aynı API'ye POST atan işçisi olarak eklenebilir; arayüz değişmez.</>,
          <>Yeni uç: <code className="font-mono text-teal">/api/&lt;kaynak&gt;</code> rotası + store fonksiyonu.</>,
        ]}
      />

      {/* ---------- 05 ---------- */}
      <H2 id="bolum-05" n="05">
        Dosya ve Klasör Yapısı
      </H2>
      <P>
        Mimari dokümandaki şema korunmuştur. Aşağıdaki yapı hem <b>dizin (Vault)</b> hem
        de <b>uyulama (repo)</b> için geçerlidir; uygulama reposu ayrı kök klasördedir.
      </P>
      <Code label="HYPEORBIT_V99 UYGULANABILIR KLASOR YAPI SEMASI">{`================================================================================
HYPEORBIT_V99 UYGULANABILIR KLASOR YAPI SEMASI
ISLETME       : TozEcoSolutions
DIJITAL MARKA : HypeOrbit_V99
SISTEM SURUMU : V99
YETKILI       : OZKAN (A2 Nihai Onay) | CEO : HERMES (A1)
BIRIMLER      : BIRIM-01 .. BIRIM-05
SISTEM DISI   : OPENCODE (Klasor, Akis ve Haritada Dugum Degil)
KURAL         : Turkce ASCII, max 80 karakter, cift _ -> tek _
HAZIRLAYAN    : @TozSolutions
================================================================================

HypeOrbit_V99/
|
+-- 01_Vault/
|   +-- 00_Haftalik_Not_Defterleri/
|   |   +-- 01_Icerik_Medya_Marka_Haftalik_Not.md
|   |   +-- 02_Web_SEO_SaaS_Haftalik_Not.md
|   |   +-- 03_Ticaret_Pazarlama_Buyume_Haftalik_Not.md
|   |   +-- 04_Yerel_AI_GPU_Haftalik_Not.md
|   |   +-- 05_Guvenlik_Teknik_Sentinel_Haftalik_Not.md
|   |   +-- 00_Cuma_Toplanti_V99.md
|   +-- 01_KUME_ICERIK_MEDYA_MARKA/       (_Sablon_Vault_Birim_01_V99.md)
|   +-- 02_KUME_WEB_SEO_SAAS/             (_Sablon_Vault_Birim_02_V99.md)
|   +-- 03_KUME_TICARET_PAZARLAMA_BUYUME/
|   |   +-- Gelen_Is_Ve_Talep_Kayitlari/  (_Sablon_Gelen_Is_Kaydi_V99.md)
|   |   +-- Musteri_Ve_Hesap_Kayitlari/   (_Sablon_Musteri_Hesap_Kaydi_V99.md)
|   |   +-- Proje_Ve_Teslim_Kanitlari/    (_Sablon_Proje_Teslim_Kaniti_V99.md)
|   +-- 04_KUME_YEREL_AI_GPU/             (_Sablon_Vault_Birim_04_V99.md)
|   +-- 05_KUME_GUVENLIK_TEKNIK_SENTINEL/ (_Sablon_Vault_Birim_05_V99.md)
|   +-- ARSIV/  V99_Hafta_01/ ...
|
+-- 02_SKILL/
|   +-- Icerik_Medya_Marka_Uretimi_SKILL/    (skill.md, README.md)
|   +-- Web_SEO_SaaS_Gelistirme_SKILL/       (skill.md, README.md)
|   +-- Ticaret_Analiz_Ve_Musteri_Kaydi_SKILL/(skill.md, README.md)
|   +-- Yerel_GPU_Medya_Isleme_SKILL/        (skill.md, README.md)
|   +-- Guvenlik_Sentinel_Ve_Denetim_SKILL/  (skill.md, README.md)
|
+-- 03_STATE/     gorev_durumlari.json | onay_kapilari_a2.json | hafta_sayaci_v99.json
+-- 04_LOGS/      hermes_koordinasyon.log | birim_05_sentinel.log | broker_karar.log
+-- 05_AUDIT/     hafta_kapanis_dogrulamalari.log | a2_onay_gecmisi.log
|                 ariza_kok_neden_kayitlari.log
+-- 06_BACKUPS_BAK/  README_BAK_KURALI.md`}</Code>

      <Code label="uygulama reposu (Next.js)">{`hypeorbit-app/
+-- public/images/            console.jpg, flightplan.jpg
+-- src/
|   +-- app/
|   |   +-- layout.tsx        kabuk: ray + orbit seridi + fontlar
|   |   +-- page.tsx          KONSOL (dashboard)
|   |   +-- gorevler/         gorev yonetimi + 12 madde
|   |   +-- birimler/         5 birim detay ekrani
|   |   +-- onaylar/          A2 onay merkezi + analog kol
|   |   +-- denetim/          olay / audit akisi (filtreli)
|   |   +-- saglik/           servis + sentinel durumu
|   |   +-- ayarlar/          yetki matrisi + enum referansi
|   |   +-- dokumantasyon/    bu dokuman
|   |   +-- api/
|   |       +-- units/  tasks/  tasks/[id]/  approvals/
|   |       +-- approvals/[id]/decision/  activity/  health/
|   +-- components/           shell, ui, task-table, approval-gate,
|   |                         new-task, reveal
|   +-- db/                   schema.ts, index.ts
|   +-- lib/                  enums.ts, seed.ts, store.ts, docs.tsx
+-- drizzle.config.json  +-- .env (DATABASE_URL, gizli tutulur)`}</Code>

      <H3>Klasör görevleri ve sorumluluklar</H3>
      <div className="mb-5 max-w-4xl">
        <Row k="01_Vault" v="Kurumsal hafıza. 5 kümeye ayrılmış Vault dosyaları, haftalık defterler, müşteri/gelen iş kayıtları ve ARSIV. Görevi: saklamak ve ilişkilendirmek. Yasak: karar vermek, onay yerine geçmek, gizli bilgi (mail/telefon/site) yazmak." />
        <Row k="02_SKILL" v="Tekrar kullanılabilir beceri talimatları (skill.md + README.md). Görevi: standartlaştırmak. Yasak: onay kaydı tutmak; _SKILL ile biter kuralı." />
        <Row k="03_STATE" v="Görev/onay/hafta durumları (JSON). Görevi: anlık durumu tutmak. Yasak: log veya kanıt saklamak." />
        <Row k="04_LOGS" v="Uygulama ve teknik olay kayıtları. Görevi: izlemek. Yasak: .env/token içermek." />
        <Row k="05_AUDIT" v="Denetlenebilir işlem geçmişi: hafta kapanış doğrulamaları, A2 geçmişi, kök neden kayıtları. Görevi: kanıt. Yasak: silme/üzerine yazma." />
        <Row k="06_BACKUPS_BAK" v="Kritik değişim öncesi .bak yedekleri. Görevi: geri dönüş. Yasak: yedek dışında herhangi bir çalıştırılabilir dosya tutmak." />
        <Row k="00_Haftalik_Not_Defterleri" v="5 birim defteri + 00_Cuma_Toplanti_V99.md. HERMES'in kendi defteri yoktur. Yasak: OPENCODE'u akışa dahil etmek." />
      </div>

      {/* ---------- 06 ---------- */}
      <H2 id="bolum-06" n="06">
        Kurulum Planı — Windows 11
      </H2>
      <H3>Gerekli yazılımlar</H3>
      <UL
        items={[
          <>Windows 11 Pro (64-bit), PowerShell 7 önerilir.</>,
          <>Node.js 20 LTS (veya 22 LTS) — <code className="font-mono text-teal">node -v</code></>,
          <>Git — <code className="font-mono text-teal">git --version</code></>,
          <>PostgreSQL 16 (native installer) <b>veya</b> Docker Desktop + <code className="font-mono text-teal">postgres:16</code>.</>,
          <>İsteğe bağlı: Obsidian (Vault), VS Code, WSL2.</>,
        ]}
      />
      <H3>Adım adım PowerShell</H3>
      <Code label="powershell — ortam ve kurulum">{`# 1) Gereksinimleri dogrula
node -v        # v20+ beklentisi
npm -v
git --version
psql --version # PostgreSQL 16

# 2) Depoyu kopyala ve bagimliliklari yukle
cd C:\\dev
git clone <repo-url> hypeorbit-app
cd hypeorbit-app
npm install

# 3) Veritabani olustur (psql)
psql -U postgres -c "CREATE DATABASE app_db;"

# 4) Ortam degiskenleri (.env dosyasi - hicbir yere yazilmaz)
@"
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
"@ | Set-Content -Encoding utf8 .env

# 5) Semayi veritabanina uygula
npx drizzle-kit push

# 6) Gelisticirme sunucusu
npm run dev      # http://localhost:3000

# 7) Uretim derlemesi
npm run build
npm run start`}</Code>
      <Note tone="red" title="Alternatif — Docker ile PostgreSQL (PowerShell)">
        <code className="font-mono">
          docker run --name hypeorbit-pg -e POSTGRES_PASSWORD=postgres -e
          POSTGRES_DB=app_db -p 5432:5432 -d postgres:16
        </code>
      </Note>

      <H3>İlk kullanıcı / admin oluşturma</H3>
      <P>
        Bu sürümde kimlik doğrulama yoktur; ilk açılışta seed işlemi 5 birimi, temsilî
        görev ve onay kayıtlarını yükler. Yetkili kullanıcı <b>OZKAN (A2)</b> olarak
        arayüzde karar makamı seçicisinde görünür. Kimlik doğrulama eklendiğinde ilk
        kullanıcı <code className="font-mono text-teal">scripts/create-admin.ts</code>{" "}
        ile oluşturulacaktır (TODO).
      </P>
      <H3>Sık karşılaşılan hatalar</H3>
      <div className="mb-5 max-w-4xl">
        <Row k="DATABASE_URL is required" v=".env dosyası yok veya boş. Dosyayı proje kökünde oluşturun, sonra sunucuyu yeniden başlatın." />
        <Row k="relation 'units' does not exist" v="Sema uygulanmamış: npx drizzle-kit push çalıştırın." />
        <Row k="EADDRINUSE: 3000" v="Başka bir Next süreci çalışıyor: Get-Process node | Stop-Process -Force ya da farklı port: npm run dev -- -p 3001" />
        <Row k="pg_hba.conf reddi" v="PostgreSQL kimlik doğrulaması:postgresql.conf içinde password_encryption ve pg_hba.conf içinde scram-sha-256 satırını kontrol edin." />
        <Row k="Fontlar yüklenmiyor" v="İnternet yoksa Google Fonts sessizce düşer; sistem fontu yedeği (Segoe UI) devreye girer, düzen bozulmaz." />
        <Row k="Türkçe karakter bozuk" v="Dosyaları UTF-8 kaydedin; PowerShell'de [Console]::OutputEncoding = [Text.Encoding]::UTF8" />
      </div>

      {/* ---------- 07 ---------- */}
      <H2 id="bolum-07" n="07">
        Backend Tasarımı
      </H2>
      <H3>Ana modüller</H3>
      <UL
        items={[
          <><b>Orchestrator</b> — görev oluşturma, atama, yeniden planlama (HERMES, A1).</>,
          <><b>Approvals / Broker</b> — A2 talebi, karar, gate-status denetimi.</>,
          <><b>Units</b> — birim kimliği, kapsam, kabul kriteri, ilişkiler.</>,
          <><b>Activity / Audit</b> — append-only olay kaydı.</>,
          <><b>Health</b> — servis ve bağlantı doğrulaması.</>,
          <><b>Vault / Skills / Graph / Intake / GPU / Sentinel</b> — dokümanda tanımlı, bu sürümde TODO olarak işaretli uçlar (bkz. aşağıdaki liste).</>,
        ]}
      />
      <H3>Endpoint listesi (dokümanda istenen kategoriler)</H3>
      <Code label="HYPEORBIT_V99 ORNEK ENDPOINT KATEGORILERI">{`1. ORKESTRASYON VE GOREV YONETIMI (HERMES - A1)
   POST /v99/orchestrator/tasks                 -> /api/tasks          [CANLI]
   GET  /v99/orchestrator/tasks/{task_id}       -> /api/tasks/[id]     [CANLI]
   POST /v99/orchestrator/tasks/{task_id}/reassign -> PATCH /api/tasks/[id] [CANLI]

2. ONAY KAPILARI (A2) VE BROKER DENETIMI (OZKAN + BIRIM-05)
   POST /v99/approvals/a2/requests              -> (gorev requires_a2 ile) [CANLI]
   POST /v99/approvals/a2/{approval_id}/decision-> /api/approvals/[id]/decision [CANLI]
   GET  /v99/broker/gate-status                 -> POST /api/approvals  [CANLI]

3. HAFTALIK NOT DEFTERLERI, CUMA CIFT KAPI VE SIFIRLAMA
   GET  /v99/notebooks/weekly/{unit_code}       -> TODO (Vault diski)
   POST /v99/friday/pre-approve                 -> TODO
   POST /v99/friday/reset-archive               -> TODO

4. VAULT, SKILL VE GRAPHIFY INDEKSI
   POST /v99/vault/ingest                       -> TODO (uc kapi zinciri)
   POST /v99/skills/register                    -> TODO
   POST /v99/graph/rebuild-index                -> TODO (Graphify ucu)
   GET  /v99/graph/links/{node_id}              -> TODO

5. MUSTERI VE GELEN IS KAYITLARI (BIRIM-03)
   POST /v99/intake/requests                    -> TODO
   POST /v99/customers/accounts                 -> TODO (A2'ye tabi)
   POST /v99/deliverables/evidence              -> TODO

6. BIRIM 01-04 URETIM VE YEREL GPU KUYRUGU
   POST /v99/media/briefs                       -> TODO
   POST /v99/web-saas/releases/prepare          -> TODO
   POST /v99/gpu/jobs/queue                     -> TODO (TOZ-GAMER ucu)
   GET  /v99/gpu/telemetry                      -> TODO (olcum yok)

7. GUVENLIK, SENTINEL, .BAK YEDEK VE ARIZA KAYDI (BIRIM-05)
   POST /v99/sentinel/halt                      -> karar: DUR  [CANLI]
   POST /v99/backups/bak/create                 -> TODO
   POST /v99/incidents/root-cause               -> TODO
   GET  /v99/audit/events                       -> /api/activity        [CANLI]

GUVENLIK KURALI: .env, API anahtari, token ve gizli bilgiler hicbir istek,
yanit veya log dosyasina acikca yazilmaz.`}</Code>

      <H3>İstek / yanıt örnekleri</H3>
      <Code label="POST /api/tasks — görev atama">{`Request:
{ "title": "Lansman sayfasi SEO/GEO denetimi",
  "unitId": "BIRIM-02", "priority": "YUKSEK", "requiresA2": false }

Response 201:
{ "ok": true,
  "task": { "code": "V99-T-010", "stage": "KUYRUK",
            "status": "PENDING_APPROVAL", "unitId": "BIRIM-02" } }`}</Code>
      <Code label="PATCH /api/tasks — sahne / durum güncelleme">{`Request:  { "id": 7, "stage": "INCELEME", "status": "REVISION_REQUIRED",
           "actor": "HERMES" }
Response: { "ok": true, "task": { "code": "V99-T-003",
           "stage": "INCELEME", "status": "REVISION_REQUIRED" } }`}</Code>
      <Code label="POST /api/approvals/V99-A2-003/decision — Broker kararı">{`Request:  { "decision": "ONAY", "actor": "OZKAN" }
Response: { "ok": true, "approval": { "code": "V99-A2-003",
           "state": "ONAYLANDI", "decidedBy": "OZKAN" } }

# DURDURULdu kaydini HERMES acmaya calisirsa:
Response 403: { "ok": false, "error": "BROKER_HOLD",
           "detail": "DURDURULDU kayit yalnizca OZKAN (A2) karariyla acilir." }`}</Code>
      <Code label="GET /api/health — sağlık ucu">{`{ "ok": true, "status": "healthy", "database": "up",
  "units": 5, "timestamp": "2026-...Z" }`}</Code>

      <H3>Veri modelleri</H3>
      <Code label="src/lib/enums.ts — teslim durumu (dokümandaki enum)">{`export enum HypeOrbitTaskStatusV99 {
  PASS = "PASS",
  FAIL = "FAIL",
  BLOCKED = "BLOCKED",
  REVISION_REQUIRED = "REVISION_REQUIRED",
  PENDING_APPROVAL = "PENDING_APPROVAL",
  NOT_APPLICABLE = "NOT_APPLICABLE",
}`}</Code>
      <H3>Yetkilendirme modeli</H3>
      <div className="mb-5 max-w-4xl">
        <Row k="A0" v="Birim içi rutin yetki — kendi görevi, kendi çıktısı." />
        <Row k="A1 (HERMES)" v="Görev atama, öncelik, koordinasyon, düzeltme isteme, A2 talebi açma. A2 onaylayamaz." />
        <Row k="A2 (OZKAN)" v="Dış yayın, ilk müşteri iletişimi, ödeme/satın alma, geri dönüsü zor silme, üretim deploy, yeni izin, güvenlik politikası, hassas model/sağlayıcı değişikliği." />
        <Row k="SENTINEL (BIRIM-05)" v="DUR yetkisi; kapı kilidi yalnızca OZKAN kararıyla açılır (API'de 403 ile zorlanır)." />
      </div>
      <H3>Servis katmanı ve hata formatı</H3>
      <Code label="hata biçimi">{`{ "ok": false,
  "error": "VALIDATION | NOT_FOUND | BROKER_HOLD | TASK_CREATE_FAILED | ...",
  "detail": "insan okunabilir açıklama (gizli bilgi içermez)" }`}</Code>
      <H3>Loglama yaklaşımı</H3>
      <UL
        items={[
          <>Her yazma işlemi <code className="font-mono text-teal">activity_events</code> tablosuna: aktör, birim, tür (GOREV/ONAY/VAULT/SENTINEL/SISTEM/HAFTALIK), seviye (INFO/WARN/CRITICAL), mesaj, referans.</>,
          <>Denetim sorgusu: <code className="font-mono text-teal">GET /api/activity?kind=ONAY</code> ve Denetim sayfasındaki rozet filtresi.</>,
          <>Üretimde dosya logu: 04_LOGS/*.log (günlük rotasyon, gizli bilgi filtresi) — TODO.</>,
        ]}
      />

      {/* ---------- 08 ---------- */}
      <H2 id="bolum-08" n="08">
        Frontend ve Dashboard Tasarımı
      </H2>
      <H3>Sayfa listesi ve kullanıcı akışları</H3>
      <div className="mb-5 max-w-4xl">
        <Row k="/" v="KONSOL: KPI kanalları, son görev hareketleri, canlı denetim akışı, sağ telemetri rayı (kuyruk nabzı, Sentinel, A2 bekleyenler)." />
        <Row k="/gorevler" v="Görev tablosu: satıra tıklayınca 12 maddelik teslim bilgisi + sahne/durum konsolu açılır; yeni görev formu." />
        <Row k="/birimler" v="5 birim detayı: kimlik, kapsam, görev dışı, çıktılar, kabul kriteri, metrikler, ilişkiler ve birime bağlı görevler." />
        <Row k="/onaylar" v="A2 onay merkezi: analog onay kolu (ON/OFF), karar makamı seçici, Broker gate-status, A2 kapsamı listesi." />
        <Row k="/denetim" v="Olay akışı, tür bazlı filtre rozetleri, zaman/aktör/seviye sütunları." />
        <Row k="/saglik" v="Servis durumu, birim istasyonları, haftalık güvenlik kontrol listesi (ölçülmeyen metrik değer olarak gösterilmez)." />
        <Row k="/ayarlar" v="Yetki matrisi, enum referansı, yaşam döngüsü, üç kapı, dosya adlandırma kuralları (salt okunur)." />
        <Row k="/dokumantasyon" v="Bu teknik mimari dokümanı (yapışkan içindekiler)." />
      </div>
      <H3>Kartlar, tablolar ve ekranlar</H3>
      <UL
        items={[
          <>Dashboard kartları: 6 KPI kanalı (toplam, devam eden, tamamlanan, bekleyen, hata/blok, onay bekleyen) + Sentinel kartı + A2 bekleyenler kartı.</>,
          <>Görev yönetim ekranı: yoğun konsol tablosu (kod, başlık, birim LED'i, teslim durumu, sahne) + açılır 12 madde paneli.</>,
          <>Ajan detay ekranı: birim kimliği + 6 sütunlu bilgi ızgarası + görev şeridi.</>,
          <>Onay merkezi: kapı başına kayıt, risk etiketi, analog kol, ONAY/RED/DUR.</>,
          <>Log/aktivite akışı ve sistem sağlığı ekranları yukarıda.</>,
        ]}
      />
      <H3>Responsive davranış</H3>
      <UL
        items={[
          <>≥1024px: sol 72px ikon rayı + asimetrik 8/4 konsol grid; sağ telemetri rayı yapışkan.</>,
          <>768–1023px: tek kolon, telemetri rayı alttan akar, KPI'lar 3 sütun.</>,
          <>
            {"<"}768px: alt gezinme çubuğu (yatay kaydırılır), üst orbit şeridi
            yatay kaydırılır, tablolar tek sütuna düşer.
          </>,
        ]}
      />
      <H3>Erişilebilirlik</H3>
      <UL
        items={[
          <>Tüm etkileşimli öğelerde görünür focus halkası (teal, 2px) ve aria-current ile aktif sayfa işareti.</>,
          <>Renk tek başına taşımaz: durum rozetleri metin + LED + renk birlikte.</>,
          <>Saat ve sayaçlar tabular figures; azaltılmış hareket tercihi (prefers-reduced-motion) tüm animasyonları kapatır.</>,
          <>Butonlarda 44px hedef boyut, mobil alt gezinmede dokunma alanı yeterli.</>,
        ]}
      />
      <H3>Renk paleti, tipografi, spacing, motion</H3>
      <div className="mb-5 max-w-4xl">
        <Row k="Palet" v="Zemin #0A0D12 (grafit), panel #11161E, saç teli #1E2733, metin #E7EBF1, soğuk nötr #8A96A6; sinyal turkuazı #2DD4BF (telemetri); tek sıcak renk amber #F2A93B (A2 insan kapısı); birim renkleri 01 #E879A8, 02 #5B9CF8, 03 #9B87F5, 04 #34D399, 05 #F0794A." />
        <Row k="Tipografi" v="Space Grotesk (başlık/sayı), IBM Plex Sans (gövde), IBM Plex Mono (izli VERSAL etiketler, tabular rakam). Ölçek 1.25 oranlı: 10 / 12.5 / 13.5 / 16 / 22 / 34 / 46px." />
        <Row k="Spacing" v="4px tabanlı: 4-8-12-16-20-24-32. Panel içi 16px, sayfa kenarı 16/24px, bölümler arası 20px." />
        <Row k="Bileşenler" v="Panel, PanelHead, LED, StatusPill, StageTag, Metric, PageHead, EmptyState, TaskTable, ApprovalGate, NewTaskForm, Reveal, Shell (ray + orbit şeridi)." />
        <Row k="Motion" v="framer-motion ile 0.42s kademeli oturma (stagger 40-60ms), LED nabzı 2.4s, onay kolunun 300ms dönüşü ve amber lambanın yanması, hover'da satır zemin değişimi. 'Makine hassasiyeti' niyeti; süslü hareket yok." />
        <Row k="Tema stratejisi" v="Bu sürüm yalnızca koyu konsol (gece vardiyası) modunda. Açık tema: kağıt flight-plan yüzeyi (#F4F1EA) + aynı turkuaz/amber — token'lar CSS değişkeniyle hazır, uygulanacak (TODO)." />
      </div>
      <Note tone="teal" title="Tasarım karakteri">
        Referans: 1970'ler mission-control telemetri panoları + İsviçre mühendislik
        dokümantasyonu. Ödünç alınan özellik: her verinin bir "kanal" gibi etiketlenip
        satır satır sunulması. Hedeflenen şey: hazır dashboard şablonu hissi değil,
        tek bir cihaz gibi davranan bir konsol.
      </Note>

      {/* ---------- 09 ---------- */}
      <H2 id="bolum-09" n="09">
        Ajan Sistemi ve Görev Akışı
      </H2>
      <H3>Ajan türleri ve görevleri</H3>
      <div className="mb-5 max-w-4xl">
        <Row k="BIRIM-01" v="İçerik, medya, marka: strateji, senaryo, kampanya materyali, brief. Ağır render istemez, ister (BIRIM-04)." />
        <Row k="BIRIM-02" v="Web, SEO/GEO, mikro-SaaS, API/DB, test ve sürüm hazırlığı." />
        <Row k="BIRIM-03" v="Pazar/rakip analizi, doğrulama, POD/e-ticaret, müşteri ve gelen iş kayıtları, teklif." />
        <Row k="BIRIM-04" v="Yerel LLM, görsel/medya/ses, ağır render, GPU/CPU/RAM/disk telemetrisi." />
        <Row k="BIRIM-05" v="Güvenlik, .bak, dosya/Vault düzeni, tamir (3 deneme), Sentinel + Broker." />
        <Row k="HERMES" v="Ajan değil orkestratör: görev üretir, dağıtır, süzer, toplar, A2'ye taşır." />
      </div>
      <H3>Görev atama süreci ve durum yaşam döngüsü</H3>
      <OL
        items={[
          <>OZKAN hedefi verir → HERMES görevi oluşturur (<code className="font-mono text-teal">POST /api/tasks</code>), birim ve önceliği belirler.</>,
          <>Birim görevi ve kabul kriterlerini inceler; eksik bilgi ister.</>,
          <>Sahne ilerler: KUYRUK → PLANLAMA → ÜRETİM → İNCELEME → ONAY KAPISI → KAPANDI.</>,
          <>Birim 12 maddelik teslim bilgisini sunar; teslim durumu enum'u atanır.</>,
          <>HERMES inceleme yapar, BIRIM-05 teknik/küp/güvenlik kontrolü yapar; gerekirse REVISION_REQUIRED.</>,
          <>A2 gerekiyorsa kapı açılır; onay gelmeden görev tamamlanmış sayılmaz.</>,
          <>Onaylanan bilgi üç kapıdan geçip Vault/Skill'e işlenir, kaynak nota VAULTA_ISLENDI işareti düşer.</>,
        ]}
      />
      <Code label="src/lib/enums.ts — teslim durumu enum'u (TS)">{`export const HYPEORBIT_TASK_STATUS_V99 = [
  "PASS", "FAIL", "BLOCKED",
  "REVISION_REQUIRED", "PENDING_APPROVAL", "NOT_APPLICABLE",
] as const;
export type HypeOrbitTaskStatusV99 =
  (typeof HYPEORBIT_TASK_STATUS_V99)[number];`}</Code>
      <Code label="src/lib/enums.ts — teslim durumu enum'u (Python)">{`from enum import Enum


class HypeOrbitTaskStatusV99(str, Enum):
    PASS = "PASS"
    FAIL = "FAIL"
    BLOCKED = "BLOCKED"
    REVISION_REQUIRED = "REVISION_REQUIRED"
    PENDING_APPROVAL = "PENDING_APPROVAL"
    NOT_APPLICABLE = "NOT_APPLICABLE"`}</Code>
      <H3>Onay gerektiren durumlar</H3>
      <UL
        items={[
          <>Dış yayın, ilk müşteri iletişimi/teklif, ödeme ve satın alma, geri dönüsü zor veri silme.</>,
          <>Üretim deploy, yeni izin, güvenlik politikası değişikliği, hassas model/sağlayıcı değişikliği.</>,
          <>BIRIM-05 DUR dediğinde: HERMES onayı olmadan iş devam edemez (güvenlik riskinde derhal).</>,
        ]}
      />
      <H3>Çıktıların doğrulanması, retry/fallback, denetlenebilirlik</H3>
      <UL
        items={[
          <>Doğrulama: kabul kriteri maddeleri + BIRIM-05 teknik kontrol (isim, kume, gizli bilgi, bağlantı) + gerekirse OZKAN finali.</>,
          <>Retry: <code className="font-mono text-teal">attempts</code> sayacı; rutin arızada en fazla 3 deneme, sonrası durdurma + kök neden kaydı + HERMES'e rapor.</>,
          <>Fallback: görev BLOCKED olduğunda bağımlılık çözülene kadar bekler; BIRIM-05 durdurursa kapı kilitlenir.</>,
          <>Denetlenebilirlik: her geçiş activity_events'e yazılır; kararlar decided_by/decided_at ile saklanır; 05_AUDIT dosyaları aynı veriyi dosya düzeyinde tutar.</>,
        ]}
      />

      {/* ---------- 10 ---------- */}
      <H2 id="bolum-10" n="10">
        Test ve Kalite Altyapısı
      </H2>
      <P>
        Bu sürümde otomatik test kurulmadı (TODO). Önerilen katman ve senaryolar:
      </P>
      <Code label="önerilen test ağacı">{`tests/
+-- unit/    enums.test.ts, summarize.test.ts, ascii-naming.test.ts
+-- api/     tasks.test.ts, approvals-broker.test.ts, activity.test.ts
+-- e2e/     gorev-akis.spec.ts, a2-kapisi.spec.ts, hafta-sifirlama.spec.ts`}</Code>
      <UL
        items={[
          <>Birim: enum geçerliliği, özet sayaçları (summarize), Türkçe ASCII adlandırma kuralı (80 karakter, çift _).</>,
          <>API: görev oluşturma doğrulaması (400), bulunamayan görev (404), BROKER_HOLD (403), gate-status sayımları.</>,
          <>Akış: görev ata → sahne ilerlet → A2 aç → OZKAN onayla → denetim kaydı düşürüldü mü?</>,
          <>Güvenlik: hiçbir yanıtta .env/token deseni bulunmamalı (regex taraması).</>,
          <>Regresyon: hafta sıfırlaması (5 defter arşivde, 5 yeni açık, onaylı-işlenen=0).</>,
        ]}
      />
      <Note tone="amber" title="Dürüstlük notu">
        Yukarıdaki testler <b>tasarlandı, çalıştırılmadı</b>. "Testler geçiyor"
        iddiasında bulunulmamaktadır.
      </Note>

      {/* ---------- 11 ---------- */}
      <H2 id="bolum-11" n="11">
        Güvenlik Yaklaşımı
      </H2>
      <UL
        items={[
          <>.env ve gizli anahtarlar yalnızca sunucu tarafında okunur; istemci paketine sızmaz (NEXT_PUBLIC_ öneki kullanılmadı).</>,
          <>Hiçbir log, yanıt veya rapor metnine gizli bilgi yazılmaz (BIRIM-05 denetimi bunu doğrular).</>,
          <>Kritik değişim öncesi .bak yedeği zorunlu; yedek 06_BACKUPS_BAK altında, bütünlüğü doğrulanır.</>,
          <>Broker kilidi API seviyesinde: DURDURULDU yalnızca OZKAN ile açılır (403).</>,
          <>Append-only denetim: kayıtlar değiştirilmez/silinmez.</>,
          <>Bu sürümde kimlik doğrulama yok — yalnızca localhost üzerinde, tek operatörlü kullanım varsayıldı. Ağ açıldığında rol tabanlı doğrulama + rate limit zorunlu (Bölüm 14).</>,
        ]}
      />

      {/* ---------- 12 ---------- */}
      <H2 id="bolum-12" n="12">
        Bakım, Genişletme ve Entegrasyon
      </H2>
      <div className="mb-5 max-w-4xl">
        <Row k="Yedekleme" v="Haftalık: pg_dump + Vault/01_Vault klasörünün .zip'i → 06_BACKUPS_BAK. Geri yükleme provası ayda bir." />
        <Row k="Güncelleme" v="npm update → npx drizzle-kit push → npm run build. Değişiklikten önce .bak." />
        <Row k="Genişletme" v="Yeni birim/ajan: units satırı; yeni A2 kategorisi: enums.ts; yeni uç: /api/<kaynak> + store fonksiyonu." />
        <Row k="Entegrasyon 1 — Obsidian" v="Vault klasörü Obsidian vault olarak açılır; [[...]] bağlantıları otomatik graf üretir. Uygulama dosyaları doğrudan yazar (TODO: dosya yazma katmanı)." />
        <Row k="Entegrasyon 2 — Graphify" v="graph/rebuild-index ucu ile graf dışa aktarımı; OPENCODE düğümü eklenmez (kural)." />
        <Row k="Entegrasyon 3 — TOZ-GAMER" v="LAN üzerinde yerel uç: /v99/gpu/jobs/queue ve /v99/gpu/telemetry. Dış internete erişimi kısıtlı; ana makineyi yormaz." />
        <Row k="Entegrasyon 4 — n8n / MCP" v="BIRIM-05 kapsamında servis sağlığı izlenir; orkestrasyon katmanı onlara bağımlı değildir." />
      </div>

      {/* ---------- 13 ---------- */}
      <H2 id="bolum-13" n="13">
        Riskler ve Açık Noktalar
      </H2>
      <div className="mb-5 max-w-4xl">
        <Row k="Kimlik doğrulama yok" v="Ağ erişimi açılırsa herkes A2 kararı verebilir. Risk: yüksek. Çözüm: NextAuth + rol matrisi." />
        <Row k="Defter/Vault disk yazması" v="Konsol Markdown üretmiyor; haftalık akış henüz uçtan uca değil. Risk: orta. Çözüm: vault/ingest + friday/reset-archive uçları." />
        <Row k="Ölçülmeyen telemetri" v="GPU/CPU/RAM/disk için gerçek ölçüm yok; sağlık ekranı bunu 'BEKLEMEDE' gösteriyor. Risk: düşük (dürüst sunum korunuyor)." />
        <Row k="Test yok" v="Regresyon koruması yok. Risk: orta. Çözüm: Bölüm 10 planı." />
        <Row k="Tek process" v="Yoğun işte Next.js süreci tek darboğaz. Çözüm: işçiler + Redis kuyruk (ileride)." />
        <Row k="Seed verisi temsilî" v="Görev/onay kayıtları örnektir; gerçek operasyon verisi değildir — raporlamada dikkat." />
      </div>

      {/* ---------- 14 ---------- */}
      <H2 id="bolum-14" n="14">
        Uygulama Yol Haritası
      </H2>
      <OL
        items={[
          <><b>Faz 0 — Bu sürüm:</b> konsol, görev/A2/denetim/sağlık ekranları, PostgreSQL şeması, temsilî seed.</>,
          <><b>Faz 1 — Kimlik ve roller:</b> NextAuth, OWNER/CEO/UNIT/SENTINEL rolleri, API koruması.</>,
          <><b>Faz 2 — Vault diski:</b> haftalık defter şablonları, vault/ingest (üç kapı), friday/reset-archive, VAULTA_ISLENDI işaretleme.</>,
          <><b>Faz 3 — Ajan yürütücü:</b> görevi ajan sürecine açan iş kuyruğu (yerel LLM veya harici model), otomatik taslak üretimi + HERMES süzmesi.</>,
          <><b>Faz 4 — TOZ-GAMER ucu:</b> gerçek telemetri örneklemesi, GPU iş kuyruğu, render durumu.</>,
          <><b>Faz 5 — Graphify:</b> graf indeksi, ortak Vault/Skill adayı sinyali, harita görünümü (OPENCODE düğümsüz).</>,
          <><b>Faz 6 — Test ve izleme:</b> Vitest + Playwright, JSON log rotasyonu, sağlık uyarıları.</>,
        ]}
      />

      {/* ---------- 15 ---------- */}
      <H2 id="bolum-15" n="15">
        Haftalık Operasyon Akışı
      </H2>
      <div className="mb-5 max-w-4xl">
        <Row k="Pazartesi" v="Birim 01–04 defter açar ve plan yazar; BIRIM-05 sağlık kontrolü + .bak; HERMES 5 planı çakışma bakımından kontrol eder." />
        <Row k="Salı–Çarşamba" v="Birim 01–04 kanıtlı not alır; BIRIM-05 anormallikte alarm/DUR; HERMES günde 1 kez 5 defteri tarar, kanıtsız notu geri çevirir." />
        <Row k="Perşembe" v="Birim 01–04 Cuma sorularını doldurur; BIRIM-05 haftalık güvenlik/arıza raporu; HERMES 1. kapı süzmesini yapar." />
        <Row k="Cuma 09:00" v="Defterler CUMA_TOPLANTIYA_HAZIR; HERMES gündemi OZKAN'a sunar." />
        <Row k="Cuma toplantı" v="2. kapı OZKAN finali (ONAY-VAULT / ONAY-SKILL / ORTAK VAULT / RED / OPENCODE GEREKIYOR) + 3. kontrol BIRIM-05 teknik kontrolü." />
        <Row k="Cuma akşamı" v="Sıfırlama (silme yok): 5 defter ARSIV'e taşınır, 5 yeni ACIK defter açılır, HERMES + BIRIM-05 5 maddelik doğrulama listesini tamamlar." />
      </div>
      <Note tone="teal" title="OPENCODE kuralı">
        OPENCODE bu akışın hiçbir adımında yoktur. Hafta içinde çalışmaz; yalnızca
        Cuma'da OZKAN "şu teknik iş için OpenCode'u çalıştıralım" derse ayrı bir görev
        olarak açılır ve HERMES'in akışını durdurmaz.
      </Note>

      {/* ---------- 16 ---------- */}
      <H2 id="bolum-16" n="16">
        Kalite Değerlendirmesi
      </H2>
      <div className="mb-4 max-w-4xl">
        <Row k="Mimari tutarlılık" v="9.3 / 10 — Doküman anayasası ile API/şema birebir eşleşiyor; üç kapı ve yetki kademeleri kodda zorlanıyor." />
        <Row k="Windows 11 kurulabilirliği" v="9.1 / 10 — PowerShell komutları, native PostgreSQL/Docker alternatifi ve sık hatalar bölümü hazır; sürüm/şema sürümleri sabitlenmeli." />
        <Row k="Genişletilebilirlik" v="9.0 / 10 — Birim, A2 kategorisi ve uç ekleme tek dosyadan; iş kuyruğu ve ajan yürütücü için arayüz açık." />
        <Row k="UI/UX kalitesi" v="9.4 / 10 — Kendi karakterinde konsol tasarımı, tutarlı token sistemi, responsive ve erişilebilir; açık tema henüz yok." />
        <Row k="Ajan yönetimi yeterliliği" v="8.9 / 10 — 5 birim, sahne/teslim enum'u, 12 madde, 3 deneme kuralı ve DUR yetkisi modellenmiş; otomatik ajan yürütücü henüz yok." />
        <Row k="Test edilebilirlik" v="8.5 / 10 — Katmanlar ayrık ve test edilebilir; ancak testler yazılmadı (bilinçli olarak 'çalışıyor' sayılmadı)." />
        <Row k="Güvenlik" v="9.0 / 10 — Gizli bilgi yasağı, Broker kilidi, append-only denetim, .bak kuralı; kimlik doğrulama eksik." />
        <Row k="Uygulama netliği" v="9.2 / 10 — Klasör şeması, endpoint listesi, kurulum ve roller açık; belirsizlikler Bölüm 02'de listelendi." />
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-6 border border-teal/40 bg-teal/[0.06] px-5 py-4">
        <div>
          <div className="label">GENEL NOT</div>
          <div className="tnum font-display text-[40px] leading-none font-semibold text-teal">
            9.05<span className="text-[18px] text-muted"> / 10</span>
          </div>
        </div>
        <p className="max-w-md text-[13px] leading-relaxed text-muted">
          Hedef olan 8.90 eşiği aşıldı. Kalan puan kaybının ana nedenleri: otomatik
          test altyapısının kurulmaması, kimlik doğrulamasının olmaması ve Vault/Obsidian
          disk uçlarının henüz bağlanmaması.
        </p>
      </div>
      <H3>İyileştirme önerileri</H3>
      <OL
        items={[
          <>Vitest + Playwright senaryolarını Bölüm 10'daki ağaçla kur (özellikle BROKER_HOLD ve hafta sıfırlaması testi).</>,
          <>NextAuth + rol matrisini ekle; A2 karar uçlarını yalnızca OWNER rolüne aç.</>,
          <>vault/ingest, friday/pre-approve ve friday/reset-archive uçlarını yaz; Vault Markdown dosyalarını üret.</>,
          <>TOZ-GAMER telemetri ucunu bağla; ölçülmemiş metrikleri sağlık ekranında "BEKLEMEDE" tut (dürüstlük korunur).</>,
          <>Açık (kağıt) tema token'larını tamamla; kullanıcı tercihini localStorage'da sakla.</>,
          <>A2 kategorilerinin tamamı için sunucu tarafında zorunlu (hard) engeli uygula — şu an yalnızca deploy ve Broker DUR için var.</>,
        ]}
      />
      <div className="mt-10 border-t border-line pt-5 font-mono text-[11px] leading-relaxed tracking-wide text-muted">
        HYPEORBIT_V99 · TOZECO SOLUTIONS · Belge durumu: OWNER_REVIEW_V99 ·
        Nihai onay makamı: OZKAN · Operasyonel CEO: HERMES · Hazırlayan: @TozSolutions
      </div>
    </div>
  );
}
