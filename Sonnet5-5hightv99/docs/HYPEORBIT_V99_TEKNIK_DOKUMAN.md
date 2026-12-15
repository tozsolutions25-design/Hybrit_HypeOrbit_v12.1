# HypeOrbit_V99 Teknik Doküman

Bu doküman, verilen **HypeOrbit V99 Bölüm 02-06 mimari belgesine** dayanır. Depodaki uygulama (Next.js + PostgreSQL) bu mimarinin çalışan bir **yönetim paneli + API çekirdeğidir**. Dokümanda "uygulandı" yazan her şey kodda vardır; "TODO" yazan şey henüz yazılmamıştır ve çalışıyormuş gibi sunulmaz.

## 1. Genel Değerlendirme

### Mimarinin özeti

- **OZKAN** nihai insan otoritesidir (A2). **HERMES** tek CEO/orkestratördür (A1). **BIRIM-01..05** uzman birimlerdir (A0).
- **OPENCODE** sistem dışı bağımsız araçtır: haritada düğüm değildir, haftalık akışta/Cuma'da/Vault yazımında/sıfırlamada görevi yoktur, yalnızca OZKAN çağırır.
- Bilgi katmanı: **Vault** (01_Vault + 02_SKILL) + Obsidian + Graphify. Destekleyici katmanlar: STATE, LOGS, AUDIT (karar vermez, onay yerine geçmez).
- Haftalık döngü: Pazartesi plan → Perşembe 1. Kapı (HERMES ön onay) → Cuma 2. Kapı (OZKAN) → 3. Kontrol (BIRIM-05) → Vault → Cuma akşamı arşiv + sıfırlama (silme yok).

### Sistemin temel amacı

OZKAN'ın hedeflerini izlenebilir görevlere çevirmek, beş uzman birimi tek merkezden koordine etmek, insan onayı gerektiren işleri (A2) kapıda tutmak ve tüm kararı/kanıtı denetlenebilir saklamak.

### Kritik bileşenler

| Bileşen | Sorumluluk | Depodaki karşılığı |
|---|---|---|
| Orkestratör (HERMES) | Görev oluştur/ata/yeniden ata, inceleme, defter toplama | `src/lib/services/tasks.ts` |
| A2 Onay kapısı | OZKAN dışında kimse onaylayamaz | `decideApproval`, `/v99/approvals/a2/*` |
| Sentinel / Broker (BIRIM-05) | DUR, izolasyon kaydı, 3 deneme kuralı, .bak | `src/lib/services/ops.ts` |
| Defter + Cuma çift kapı | 5 defter, süzme, arşiv, doğrulama | `src/lib/services/notebooks.ts` |
| Vault / Skill / Graf | Teknik kontrol + şablon + graf indeksi | `notebooks.ts` (`buildGraph`) |
| Denetim | Maskelenmiş, kalıcı olay kaydı | `audit_events`, `src/lib/audit.ts` |
| Panel | 13 sayfa, rol simülasyonu | `src/app/**` |

### Riskler, eksikler, dikkat noktaları

- **Gerçek kimlik doğrulama yok** (yalnızca rol çerezi simülasyonu). Ağa açılmamalı. TODO: Auth.js + parola/passkey + sunucu tarafı rol claim.
- **LLM ajanları henüz bağlı değil.** Birimler şu an API üzerinden (insan veya ileride bir ajan) çalışır. TODO: Ollama (TOZ-GAMER, LAN) adaptörü ve birim başına ajan worker'ı.
- **TOZ-GAMER worker yok.** `gpu_jobs` kuyruğu ve durum bildirim ucu vardır; kuyruğu tüketen süreç yazılmadı.
- **Telemetri yerel makineyi ölçer** (os modülü, `nvidia-smi` varsa). Uzak makine için ajan gerekir.
- **Vault dosya yazımı isteğe bağlıdır:** `HYPEORBIT_ROOT` tanımlıysa `.md` dosyaları diske de yazılır; aksi halde yalnızca veritabanında tutulur. Obsidian'ı DB ile otomatik senkron tutan bir izleyici (watcher) yoktur (TODO).
- **Belgedeki "Claude → HermesAgent/opencode", "ücretli araç → ücretsiz alternatif" metin dönüşüm kuralları** Vault yazımında otomatik uygulanmıyor (TODO: `techCheck` içine uyarı kuralı).
- Rutin arızada 3 deneme kuralı kayıt düzeyinde zorlanır; onarımı fiilen yapan bir otomasyon yoktur.
- Mimari belgesindeki "7/24 Sentinel gözcü" sürekli çalışan bir izleme süreci gerektirir; bu depoda yalnızca DUR/izolasyon **kaydı** ve kapı kontrolleri vardır (TODO: zamanlanmış probe işi).

## 2. Varsayımlar ve Netleştirilmesi Gerekenler

### Belirsiz / çelişkili noktalar

1. Belgede "Hazirlayan: Agent Luna" (Vault üst satırı) geçer ama organizasyon şemasında Luna yoktur. **Varsayım:** Luna, Vault şablonundaki sabit yazar etiketidir, bir ajan/birim değildir.
2. Birim 05 defter şablonunda `Durum` listesinde `HERMES_ONAYI_BEKLIYOR` yoktur. **Varsayım:** tüm defterler aynı durum listesini paylaşır.
3. Teslim durumu enum'unda "çalışıyor/atandı" yoktur. **Varsayım:** iki eksen: `lifecycle` (ATANDI → CALISIYOR → INCELEMEDE → TAMAMLANDI…) ve `status` (6 değerli teslim durumu, teslimden önce boş).
4. "A2 gerektiren iş tamamlanmış kabul edilmez" ifadesi **tamamlanma anındaki** kapı olarak yorumlandı: hazırlık işi sürebilir, HERMES PASS veremez.
5. Endpoint listesi `/v99/...` ön ekini kullanır. **Varsayım:** `/v99/*` istekleri `next.config.ts` rewrite ile `/api/v99/*` yoluna gider.
6. "Mobil / uzak tetikleme katmanı" için protokol verilmedi. Kapsam dışı bırakıldı (TODO).

### Yapılan varsayımlar

- Tek kullanıcılı yerel kullanım (OZKAN), Windows 11 Pro, Monster = komuta merkezi.
- PostgreSQL tek doğruluk kaynağıdır; Vault `.md` dosyaları ihracat/Obsidian görünümüdür.
- Panel dili Türkçe; **dosya/klasör adları Türkçe-ASCII**, ≤80 karakter, çift `_` yok, baş/son `-`/`_` temizlenir.
- Demo kayıtları `[DEMO]` etiketlidir (`HO_SEED_DEMO=0` ile kapatılır). Hiçbir performans/müşteri verisi uydurulmamıştır.

### Devam etmeden önce OZKAN'a sorulması gereken kritik sorular

(Belirtildiği üzere varsayılan öneri ile ilerlenmiştir; değişirse etkisi yazılıdır.)

| # | Soru | Önerim (uygulanan) | Etki |
|---|---|---|---|
| 1 | Panel yalnızca Monster'dan mı, LAN'dan da mı erişilecek? | Yalnızca 127.0.0.1 | LAN ise auth zorunlu |
| 2 | Ajanlar hangi LLM ile çalışacak (yerel Ollama / harici)? | Yerel Ollama, harici sağlayıcı A2 | Adaptör katmanı |
| 3 | Vault gerçek kaynağı DB mi, Obsidian klasörü mü? | DB + dosya ihracı | Watcher gerekir |
| 4 | Telegram/mobil tetikleme kanalı? | Sonraya | Webhook uçları |
| 5 | n8n/MCP durumları hangi adreslerden okunacak? | Yapılandırmaya bağlı | BIRIM-05 probe |

## 3. Önerilen Teknoloji Stack'i

Mimari belgede teknoloji dayatılmamıştır (yalnızca Ollama, ComfyUI, Obsidian, Graphify, n8n, MCP anılır). Seçimler Windows 11'de kurulumu kolay olacak şekilde yapıldı.

| Katman | Seçim | Gerekçe |
|---|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind 4, özel CSS token'ları | Tek repoda UI + API; sunucu bileşenleri doğrudan DB okur |
| Backend | Next.js Route Handlers + servis katmanı (`src/lib/services`) | Ek süreç/port yok; Windows'ta tek `npm run dev` |
| API yapısı | Tek catch-all `/v99/*` rota tablosu (`src/lib/routes.ts`) | Uçlar tek tabloda; dokümantasyon ve yetki matrisi aynı kaynaktan üretilir |
| Doğrulama | zod | İstek şemaları, tutarlı 422 hata formatı |
| Veritabanı | PostgreSQL 16 + Drizzle ORM | İlişkisel bütünlük, `drizzle-kit push` ile şema |
| Ajan orkestrasyonu | HERMES = deterministik durum makinesi (kod) + ajan adaptörleri (TODO) | Yetki/onay kuralları LLM'e bırakılmaz; LLM yalnızca birim içi üretimde |
| Queue/job | Postgres tablosu (`gpu_jobs`) + `FOR UPDATE SKIP LOCKED` tüketici (TODO) | Redis kurulumu gerekmez; ölçek gerekirse pg-boss/BullMQ |
| Kimlik / yetki | Şu an rol çerezi + sunucu rol kontrolü; hedef Auth.js | Bkz. güvenlik bölümü |
| Loglama | Yapısal JSON stdout (`logLine`) + `audit_events` tablosu | Gizli alanlar yazılmadan maskelenir; hedef: pino + dosya dönüşümü |
| Test | Önerilen: Vitest (servis), Playwright (UI), `tsc` + `next build` (mevcut kapı) | Bkz. Bölüm 7 test senaryoları; testler henüz yazılmadı |
| Lokal geliştirme | Windows 11, Node 22 LTS, PostgreSQL 16 (winget) veya Docker Desktop | Bölüm 6 |

## 4. Sistem Mimarisi

### Genel mimari

Panel ve API aynı Next.js sürecinde çalışır. Her yazma işlemi servis katmanından geçer; servis rolü doğrular, iş kuralını uygular, tek veritabanı işleminde (transaction) durumu ve `audit_events` kaydını birlikte yazar.

```mermaid
flowchart TB
  OZKAN["OZKAN (A2)"] --> UI["Panel (Next.js)"]
  UI --> API["/v99/* rota tablosu"]
  API --> SVC["Servis katmani: tasks / notebooks / ops"]
  SVC --> DB[("PostgreSQL")]
  SVC --> AUD["audit_events (maskeli)"]
  SVC -. opsiyonel .-> FS["HYPEORBIT_ROOT: 01_Vault, 02_SKILL, 06_BACKUPS_BAK"]
  HERMES["HERMES (A1)"] --> API
  B01["BIRIM-01"] --> API
  B02["BIRIM-02"] --> API
  B03["BIRIM-03"] --> API
  B04["BIRIM-04"] --> API
  B05["BIRIM-05 Sentinel/Broker"] --> API
  B04 -. LAN, TODO worker .-> GPU["TOZ-GAMER: Ollama, ComfyUI"]
  OC["OPENCODE (sistem disi)"] -. yalniz OZKAN cagirir, bagimlilik yok .- OZKAN
```

### Modüller ve sorumlulukları

| Modül | Dosya | Sorumluluk |
|---|---|---|
| Alan sabitleri | `src/lib/v99.ts` | Enum, birim meta, A2 kategorileri, ASCII isim kuralı, gizli bilgi tespiti/maskeleme |
| API altyapısı | `src/lib/api.ts` | `ApiError`, `requireRole`, zod `parse` |
| Rota tablosu | `src/lib/routes.ts` | Method + yol + rol + handler |
| Görev/Onay | `services/tasks.ts` | Durum makinesi, retry, A2, Broker kapı durumu |
| Defter/Vault/Graf | `services/notebooks.ts` | Defter, 1./2. kapı, teknik kontrol, arşiv, graf |
| Operasyon | `services/ops.ts` | Müşteri/iş, GPU kuyruğu, telemetri, Sentinel, .bak, arıza |
| Seed | `src/lib/seed.ts` | Ajan kayıtları + `[DEMO]` veri |

### Ajan yönetimi mimarisi

- `agents` tablosu 7 kayıt tutar (OZKAN, HERMES, BIRIM-01..05). **OPENCODE kaydı yoktur**; `buildGraph` çıktıdan "opencode" içeren düğümü ayrıca süzer.
- Ajan durumu saklanmaz, **türetilir**: aktif DUR → `HALTED`; `CALISIYOR` görev → `BUSY`; `ATANDI` → `QUEUED`; yoksa `IDLE`.
- Birim, kendi gorev kimliği olmadan iş yapamaz: tüm yazma uçları bir `task_id` veya defter/aday bağlamı ister.
- Bir birim başka birimin görevini değiştiremez: `taskEvent` içinde yalnızca görev sahibi birim veya HERMES işlem yapabilir.

### Görev atama ve onay akışı

```mermaid
stateDiagram-v2
  [*] --> ATANDI: HERMES olusturur (kabul kriteri zorunlu)
  ATANDI --> CALISIYOR: START (bagimlilik tamam, DUR yok)
  CALISIYOR --> INCELEMEDE: HANDOVER (12 madde, kanit zorunlu)
  CALISIYOR --> ENGELLENDI: birim BLOCKED / Sentinel DUR
  INCELEMEDE --> TAMAMLANDI: HERMES PASS (A2 onayi varsa)
  INCELEMEDE --> REVIZYON: REVISION_REQUIRED
  REVIZYON --> CALISIYOR: START
  INCELEMEDE --> ATANDI: FAIL (deneme < 3, otomatik retry)
  CALISIYOR --> ATANDI: FAIL (deneme < 3)
  INCELEMEDE --> HATA: FAIL (3. deneme) + ariza kaydi
  ENGELLENDI --> ATANDI: HERMES DUR kaldirir
  ATANDI --> IPTAL: yalniz OZKAN
  TAMAMLANDI --> [*]
```

```mermaid
sequenceDiagram
  participant O as OZKAN
  participant H as HERMES
  participant U as BIRIM-0x
  participant S as BIRIM-05
  O->>H: Hedef / talimat
  H->>H: Gorev + kabul kriterleri (A2 kategorisi varsa approval acilir)
  H->>U: Atama
  U->>U: START, calisma, kanitli not
  U->>H: HANDOVER (12 madde)
  S->>H: Teknik / duzen / guvenlik kontrolu (Broker)
  H->>H: REVIEW (A2 onayli degilse PASS reddedilir)
  H->>O: A2 talebi
  O-->>H: ONAY veya RED
  H->>H: PASS -> TAMAMLANDI -> Vault adayi
```

### Dashboard veri akışı

Sunucu bileşenleri servis/sorgu fonksiyonlarını doğrudan çağırır (`loadOverview`, `loadAgents`). Mutasyonlar tarayıcıdan `/v99/*` ile yapılır, başarıdan sonra `router.refresh()` sunucu verisini yeniler. Gerçek zamanlı push (SSE) yoktur; TODO: `/v99/events/stream`.

### Veritabanı ilişkileri

```mermaid
erDiagram
  agents ||--o{ tasks : "unit_code"
  tasks ||--o{ approvals : "task_id"
  tasks ||--o{ sentinel_halts : "task_id"
  tasks ||--o{ incidents : "task_id"
  tasks ||--o{ deliverables : "task_id"
  customers ||--o{ intake_requests : "customer_id"
  intake_requests ||--o{ deliverables : "intake_id"
  notebooks ||--o{ vault_candidates : "notebook_id"
  vault_candidates ||--o| vault_items : "candidate_id"
  tasks { int id string code string unit_code string lifecycle string status jsonb handover int attempts }
  approvals { int id string code string category string state string decided_by }
  vault_candidates { int id bool hermes_pre_approved string decision string state jsonb tech_check }
  audit_events { int id string actor string action string entity_type string level jsonb detail }
```

Not: `tasks.unit_code → agents.code` ve diğer ilişkiler uygulama düzeyinde zorlanır; veritabanı foreign key'leri henüz tanımlı değildir (TODO: FK + indeksler).

### Hata yönetimi

- Tüm hatalar tek formatta döner (Bölüm 7). Doğrulama 422, yetki 403, durum çakışması 409, bulunamadı 404.
- Çok adımlı işlemler transaction içindedir (örn. `reset-archive` ön doğrulama başarısız olursa hiçbir şey taşınmaz).
- Görev başarısızlığı: 3 deneme → otomatik `INC-xxxx` arıza kaydı → HERMES `reassign` ile başka birime fallback.

### Güvenlik yaklaşımı

- İstek gövdesinde anahtar/token/`.env` kalıbı varsa istek **reddedilir ve kaydedilmez** (`SECRET_IN_PAYLOAD`).
- `audit_events.detail` ve loglar `redact()` ile maskelenir; ortam değişkeni değerleri hiçbir ekranda gösterilmez.
- `.bak`: yol kökten dışarı çıkamaz, `.env/secret/token/.pem/.key` hedefleri reddedilir, SHA-256 ile doğrulanır.
- Vault teknik kontrolü: isim kuralı, küme, gizli bilgi, mail/telefon/web sitesi (GitHub hariç), `[[...]]` bağlantı çözümü.
- **Açık risk:** kimlik doğrulama yok (Bölüm 1).

### Genişletilebilirlik stratejisi

- Yeni uç = `routes.ts`'e bir satır + servis fonksiyonu; API dokümanı ve yetki matrisi sayfaları otomatik güncellenir.
- Yeni A2 kategorisi = `A2_CATEGORIES`'e anahtar eklemek.
- Yeni birim eklemek **kapsam değişikliğidir** (OZKAN onayı + doküman + audit); kod tarafında `UNIT_CODES`/`UNIT_META` tek noktadadır. İkinci CEO/orkestratör kavramı kodda yoktur.

## 5. Dosya ve Klasör Yapısı

### 5.1 Veri/bilgi klasörü (HypeOrbit_V99)

```text
================================================================================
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
|   +-- 01_KUME_ICERIK_MEDYA_MARKA/
|   |   +-- _Sablon_Vault_Birim_01_V99.md
|   +-- 02_KUME_WEB_SEO_SAAS/
|   |   +-- _Sablon_Vault_Birim_02_V99.md
|   +-- 03_KUME_TICARET_PAZARLAMA_BUYUME/
|   |   +-- Gelen_Is_Ve_Talep_Kayitlari/_Sablon_Gelen_Is_Kaydi_V99.md
|   |   +-- Musteri_Ve_Hesap_Kayitlari/_Sablon_Musteri_Hesap_Kaydi_V99.md
|   |   +-- Proje_Ve_Teslim_Kanitlari/_Sablon_Proje_Teslim_Kaniti_V99.md
|   +-- 04_KUME_YEREL_AI_GPU/
|   |   +-- _Sablon_Vault_Birim_04_V99.md
|   +-- 05_KUME_GUVENLIK_TEKNIK_SENTINEL/
|   |   +-- _Sablon_Vault_Birim_05_V99.md
|   +-- ARSIV/
|       +-- V99_Hafta_01/
|
+-- 02_SKILL/
|   +-- <Skill_Adi>_SKILL/ (skill.md + README.md) x 5 baslangic skill'i
|
+-- 03_STATE/   gorev_durumlari.json, onay_kapilari_a2.json, hafta_sayaci_v99.json
+-- 04_LOGS/    hermes_koordinasyon.log, birim_05_sentinel.log, broker_karar.log
+-- 05_AUDIT/   hafta_kapanis_dogrulamalari.log, a2_onay_gecmisi.log, ariza_kok_neden_kayitlari.log
+-- 06_BACKUPS_BAK/ README_BAK_KURALI.md
```

Klasörü oluşturmak için: `scripts/scaffold-v99.ps1` (Bölüm 6). Betik var olan dosyaların üzerine yazmaz.

#### Klasör görevleri, sınırlar ve yasaklar

| Klasör | Görev | Kim yazar | Yasak / sınır |
|---|---|---|---|
| `01_Vault/00_Haftalik_Not_Defterleri` | 5 birim defteri + `00_Cuma_Toplanti_V99.md` | İlgili birim kendi defterine; HERMES Cuma dosyasına | HERMES'in defteri yoktur; OPENCODE bu klasörde işlem yapmaz; silme yok, yalnızca arşive taşıma |
| `01_Vault/01..05_KUME_*` | Onaylı bilgi (kümeye göre) | Yalnızca BIRIM-05 çift kapı sonrası | Onaysız/kanıtsız/DUR'lu kayıt girmez; `_SKILL` ile bitmez; gizli bilgi, mail, telefon, web sitesi (GitHub hariç) yok |
| `03_KUME_.../Gelen_Is_Ve_Talep_Kayitlari` | Gelen iş/brief/durum | BIRIM-03 | Onaysız dış iletişim kaydı "gönderildi" yazılamaz |
| `03_KUME_.../Musteri_Ve_Hesap_Kayitlari` | Müşteri profili, teklif geçmişi | BIRIM-03 | Yetkisiz kişisel veri toplanamaz |
| `03_KUME_.../Proje_Ve_Teslim_Kanitlari` | PASS almış iş kanıtları | HERMES + OZKAN + BIRIM-05 kontrolüyle | PASS olmayan iş kanıtı girmez |
| `01_Vault/ARSIV` | Hafta kapanış arşivi | HERMES + BIRIM-05 (`Move-Item`) | İçerik silinmez/değiştirilmez; OPENCODE adı yalnızca not olarak geçebilir |
| `02_SKILL/<Ad>_SKILL` | Onaylı beceri (`skill.md` içinde `name:`) | BIRIM-05 (OZKAN onayı sonrası) | Klasör adı `_SKILL` ile biter; skill tek başına yetki vermez |
| `03_STATE` | Görev/onay/hafta durumu (JSON) | Servis katmanı | Karar vermez; elle düzenlenmez |
| `04_LOGS` | Teknik olay logları | Sistem | `.env`/token/anahtar yazılmaz |
| `05_AUDIT` | Denetlenebilir geçmiş | Sistem | Değiştirilemez kabul edilir; silme/düzeltme yok, yeni kayıt eklenir |
| `06_BACKUPS_BAK` | Kritik değişiklik öncesi `.bak` | BIRIM-05 | `.env` ve gizli dosyalar yedeklenmez |

Önemli `.md` dosyalarının sorumlulukları:

| Dosya | Sorumluluk | Yasak |
|---|---|---|
| `0X_*_Haftalik_Not.md` | Birimin kanıtlı haftalık defteri, Vault adayları, Cuma soruları | Kanıtsız madde; başka birimin defterine yazma; BIRIM-05 defteri üretim değil koruma yazar |
| `00_Cuma_Toplanti_V99.md` | 1./2. kapı kararları, 3. kontrol listesi, sıfırlama doğrulaması | OPENCODE'u gündeme "görev" olarak ekleme (yalnızca OZKAN kararı kaydı) |
| `_Sablon_*_V99.md` | Zorunlu üst satırlar ve 6 bölüm şablonu | Şablonu bozmak; gizli bilgi |
| `skill.md` / `README.md` | Beceri tanımı (`name:`) ve kullanım | Yetki genişletme; `_SKILL` ile bitmeyen klasör |
| `README_BAK_KURALI.md` | `.bak` adlandırma/doğrulama kuralı | `.env` yedeği |

### 5.2 Uygulama deposu

```text
/
+-- docs/HYPEORBIT_V99_TEKNIK_DOKUMAN.md
+-- scripts/scaffold-v99.ps1            # V99 klasor iskeleti (PowerShell)
+-- drizzle.config.json
+-- next.config.ts                      # /v99/* -> /api/v99/* rewrite
+-- src/
    +-- db/        schema.ts, index.ts
    +-- lib/       v99.ts, api.ts, audit.ts, routes.ts, seed.ts, queries.ts
    |   +-- services/  tasks.ts, notebooks.ts, ops.ts
    +-- components/ client.tsx, ui.tsx, orbit.tsx
    +-- app/
        +-- api/health/route.ts, api/v99/[...path]/route.ts
        +-- page.tsx (Komuta), gorevler/, ajanlar/, onaylar/, defterler/,
            vault/, musteri/, gpu/, sentinel/, aktivite/, saglik/,
            ayarlar/, dokuman/
```

## 6. Kurulum Planı — Windows 11

### 6.1 Gerekli yazılımlar

PowerShell'i **yönetici olmadan** açın (winget kullanıcı bazlı da çalışır).

```powershell
winget install --id Git.Git -e
winget install --id OpenJS.NodeJS.LTS -e
winget install --id PostgreSQL.PostgreSQL.16 -e
# Opsiyonel (Docker ile Postgres tercih ederseniz):
winget install --id Docker.DockerDesktop -e
# Opsiyonel (BIRIM-04, TOZ-GAMER makinesinde): Ollama
winget install --id Ollama.Ollama -e
```

Yeni bir PowerShell penceresi açıp doğrulayın:

```powershell
node -v; npm -v; git --version; psql --version
```

> Python bu uygulama için **gerekli değildir**. Python enum örneği ileride yazılacak ajan worker'ları içindir.

### 6.2 Veritabanı (iki yoldan biri)

**A) Yerel PostgreSQL** (kurulumda `postgres` kullanıcısı için belirlediğiniz parolayı kullanın):

```powershell
$env:PGPASSWORD = "<kurulumda-belirlediginiz-parola>"
psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE app_db;"
```

**B) Docker:**

```powershell
docker run --name hypeorbit-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=app_db -p 127.0.0.1:5432:5432 -d postgres:16
```

### 6.3 Ortam değişkenleri

Depo kökünde `.env` dosyası (git'e eklemeyin; **parolayı hiçbir rapora/nota yazmayın**):

```powershell
@"
DATABASE_URL=postgresql://postgres:<parola>@127.0.0.1:5432/app_db
# Opsiyonel: Vault .md dosyalari ve .bak yedekleri icin kok klasor
HYPEORBIT_ROOT=C:\HypeOrbit_V99
# Demo kayitlarini kapatmak icin: HO_SEED_DEMO=0
"@ | Set-Content -Encoding utf8 .env
```

Not: `drizzle.config.json` bu şablonda veritabanı adresini sabit içerir (`127.0.0.1:5432/app_db`). Parolanız farklıysa o dosyayı kendi yerel bağlantınıza göre düzenleyin ve **commit etmeyin** (TODO: `drizzle.config.ts` + `.env` okuma).

### 6.4 Backend + Frontend kurulumu

```powershell
git clone <depo-adresi> HypeOrbit
cd HypeOrbit
npm install
npx drizzle-kit push        # tablolari olusturur
powershell -ExecutionPolicy Bypass -File .\scripts\scaffold-v99.ps1 -Root C:\HypeOrbit_V99
```

### 6.5 Çalıştırma

```powershell
npm run dev                  # gelistirme: http://localhost:3000
# uretim benzeri:
npm run build; npm run start
```

Doğrulama: `Invoke-RestMethod http://localhost:3000/api/health` → `ok: True`.

### 6.6 İlk kullanıcı / admin

Bu sürümde parola/hesap **yoktur**. Panel açılışında aktif rol `OZKAN`'dır (üst çubuktaki "Aktif rol" ile değiştirilir). İlk açılışta `agents` kayıtları ve `[DEMO]` veriler otomatik oluşur. TODO: `users` tablosu, parola/passkey, "ilk admin = OZKAN" kurulum sihirbazı.

### 6.7 API deneme (PowerShell)

```powershell
$h = @{ "x-ho-actor" = "HERMES" }
$body = @{ title="Reels hook arastirmasi"; unitCode="BIRIM-01"; priority="YUKSEK"; acceptance=@("Kaynakli ozet") } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/v99/orchestrator/tasks -Headers $h -ContentType "application/json" -Body $body
```

### 6.8 Sık hatalar ve çözümler

| Belirti | Neden | Çözüm |
|---|---|---|
| `npm` / `.ps1 cannot be loaded` | Execution Policy | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` veya `-ExecutionPolicy Bypass` ile çağırın |
| `ECONNREFUSED 127.0.0.1:5432` | Postgres kapalı | `Get-Service postgresql*` → `Start-Service`; Docker için `docker start hypeorbit-pg` |
| `password authentication failed` | Yanlış parola | `.env` ve `drizzle.config.json` bağlantısını eşitleyin |
| `DATABASE_URL is required` | `.env` okunmuyor | Dosya adı `.env` (uzantısız), depo kökünde olmalı; `npm run dev`'i yeniden başlatın |
| Port 3000 dolu | Başka süreç | `netstat -ano | findstr :3000` → `Stop-Process -Id <PID>`; veya `npm run dev -- -p 3100` |
| `EPERM` / dosya kilidi (`Move-Item`, `node_modules`) | Antivirüs/Obsidian dosyayı açık tutuyor | Obsidian'ı kapatın, tekrar deneyin |
| GPU "algılanmadı" | `nvidia-smi` PATH'te değil / GPU yok | NVIDIA sürücüsünü kurun; TOZ-GAMER için uzak ajan gerekir (TODO) |
| 403 `FORBIDDEN_ROLE` | Yanlış aktif rol | Üst çubuktan doğru rolü seçin (örn. A2 karar → OZKAN) |
| 422 `SECRET_IN_PAYLOAD` | İstek gizli bilgi kalıbı içeriyor | Değeri kaldırın; sır yalnızca ortam değişkeninde durur |

## 7. Backend Tasarımı

### Ana modüller ve servis katmanı

Rota tablosu → servis fonksiyonu → (transaction: durum + audit). Router: JSON gövde okur, gizli bilgi taraması yapar, rolü belirler (`x-ho-actor` başlığı → `ho_actor` çerezi → varsayılan `OZKAN`), hata formatını üretir.

### Endpoint listesi

Dokümandaki 7 kategorinin tamamı uygulanmıştır. Ek uçlar `(ek)` ile işaretlidir ve panelin çalışması için gereklidir. Güncel liste: panelde **Doküman ve API** sayfası (rota tablosundan üretilir).

| Kategori | Uçlar |
|---|---|
| 1 Orkestrasyon | `POST /v99/orchestrator/tasks`, `GET .../tasks`, `GET .../tasks/{id}`, `POST .../tasks/{id}/reassign`, `POST .../tasks/{id}/events` (ek) |
| 2 A2 / Broker | `POST /v99/approvals/a2/requests`, `GET /v99/approvals/a2` (ek), `POST /v99/approvals/a2/{id}/decision`, `GET /v99/broker/gate-status` |
| 3 Defter / Cuma | `GET /v99/notebooks/weekly/{unit}`, `POST .../entries` (ek), `POST .../candidates` (ek), `POST /v99/friday/pre-approve`, `POST /v99/friday/decision` (ek), `POST /v99/friday/reset-archive` |
| 4 Vault / Graf | `POST /v99/vault/ingest`, `POST /v99/skills/register`, `POST /v99/graph/rebuild-index`, `GET /v99/graph/links/{node}` |
| 5 Müşteri | `POST /v99/intake/requests`, `POST .../{code}/state` (ek), `POST /v99/customers/accounts`, `POST /v99/deliverables/evidence` |
| 6 Üretim / GPU | `POST /v99/media/briefs`, `POST /v99/web-saas/releases/prepare`, `POST /v99/gpu/jobs/queue`, `POST .../{id}/status` (ek), `GET /v99/gpu/telemetry` |
| 7 Güvenlik | `POST /v99/sentinel/halt`, `POST .../halts/{id}/release` (ek), `POST /v99/backups/bak/create`, `POST /v99/incidents/root-cause`, `GET /v99/audit/events` |

### Yetkilendirme modeli

| Seviye | Rol | Yapabildikleri |
|---|---|---|
| A0 | BIRIM-01..05 | Kendi görevini başlat/teslim et, kendi defterine yaz |
| A1 | HERMES | Görev oluştur/ata/yeniden ata, 1. Kapı, inceleme (PASS/REVISION/FAIL), A2 talebi, DUR kaldırma |
| A2 | OZKAN | A2 kararı, 2. Kapı, görev iptali, "OPENCODE GEREKIYOR" |
| Özel | BIRIM-05 | DUR/izolasyon, `.bak`, Vault/Skill yazımı (3. Kontrol), arıza kaydı |

Kurallar kodda zorlanır: A2 kararı yalnızca OZKAN; 1. Kapı yalnızca HERMES; Vault yazımı yalnızca BIRIM-05 ve yalnızca (HERMES ön onayı + OZKAN onay kararı + teknik kontrol OK + DUR yok) iken; `PASS` A2 onayı olmadan verilemez; DUR varken START/PASS reddedilir.

### Veri modelleri (özet)

```ts
// src/db/schema.ts (kisaltilmis)
tasks: { code, title, unitCode, priority, lifecycle, status /* HypeOrbitTaskStatusV99 | null */,
         a2Category, dependsOn[], acceptance[], handover /* 12 madde */, attempts, maxAttempts }
approvals: { code, taskId, category, state /* BEKLIYOR|ONAY|RED */, requestedBy, decidedBy }
gpu_jobs: { kind, title, status /* KUYRUKTA|ONAY_BEKLIYOR|CALISIYOR|TAMAM|HATA */, params }
incidents: { code, attempts /* <=3 */, attemptLog[], rootCause, state }
```

### Hata formatı

```json
{
  "ok": false,
  "error": {
    "code": "FORBIDDEN_ROLE",
    "message": "A2 nihai karar için yetkisiz rol: HERMES. İzinli: OZKAN",
    "details": { "actor": "HERMES", "allowed": ["OZKAN"] },
    "requestId": "b3f1..."
  }
}
```

### Request / response örnekleri

Görev oluşturma (A2 gerektiren):

```http
POST /v99/orchestrator/tasks
x-ho-actor: HERMES
Content-Type: application/json

{ "title": "Shorts #1 yayini", "unitCode": "BIRIM-01", "priority": "YUKSEK",
  "a2Category": "DIS_YAYIN", "acceptance": ["Marka uyumu", "A2 onayi"] }
```

```json
{ "ok": true, "requestId": "...", "data": {
  "task": { "code": "T-V99-0009", "lifecycle": "ATANDI", "status": "PENDING_APPROVAL" },
  "approvalCode": "A2-0003" } }
```

OZKAN kararı:

```http
POST /v99/approvals/a2/A2-0003/decision
x-ho-actor: OZKAN

{ "decision": "ONAY", "note": "Yayin onaylandi" }
```

Teslim (12 madde; `taskId` ve `unitId` sunucuda eklenir):

```http
POST /v99/orchestrator/tasks/T-V99-0009/events
x-ho-actor: BIRIM-01

{ "type": "HANDOVER", "handover": {
  "deliveryStatus": "PASS", "description": "...", "workDone": "...",
  "filesProduced": ["shorts_01.md"], "sourcesUsed": [], "testResults": "marka kontrolu yapildi",
  "acceptanceStatus": "tamam", "knownIssues": "yok", "uncertainties": "yok",
  "requiredApprovals": ["A2 DIS_YAYIN"], "nextStep": "HERMES incelemesi" } }
```

Güvenlik riski (deneme yok, anında DUR):

```http
POST /v99/incidents/root-cause
x-ho-actor: BIRIM-05

{ "title": "Yetkisiz port acik", "security": true }
```

### Loglama yaklaşımı

- stdout: `{"ts","level","msg","requestId","method","path","actor","status","ms"}` tek satır JSON.
- Kalıcı iz: `audit_events` (aktör, eylem, varlık, seviye `INFO|WARN|ERROR|SECURITY`, maskeli detay).
- TODO: stdout'u `04_LOGS/*.log` dosyalarına yönlendiren pino transport'u ve günlük dönüşüm.

### Test senaryoları (yazılması gerekenler — henüz otomatik test yok)

1. HERMES A2 kararı verirse 403 döner.
2. A2 onaysız görevde `REVIEW PASS` 409 `A2_REQUIRED`.
3. Bağımlı görev bitmeden `START` 409.
4. FAIL 3 kez → `HATA` + `INC-xxxx` kaydı; 2. FAIL'de `ATANDI` (retry).
5. DUR varken `START`/`PASS` reddedilir; HERMES DUR kaldırınca görev `ATANDI`.
6. Kanıtsız aday için ön onay 422; ön onaysız aday için OZKAN kararı 409.
7. `.env` içeren aday → teknik kontrol 422, Vault'a yazılmaz.
8. İsim kuralı: `Reels İlk 3 Saniye` → `Reels_Ilk_3_Saniye`; 80+ karakter kırpılır; çift `_` tek.
9. `reset-archive`: onaylı-işlenmemiş aday varsa 409 ve **hiçbir defter taşınmaz**; başarıda 5 arşiv + 5 yeni defter + hafta sayacı +1.
10. 4. arıza denemesi 409 `INCIDENT_LOCKED`; kök neden olmadan 3. denemede kapanış 422.
11. İstek gövdesinde `api_key=...` → 422 `SECRET_IN_PAYLOAD`.
12. `.bak`: `../x`, `.env`, kök dışı yol reddedilir; geçerli dosyada SHA-256 eşleşir.
13. Graf: hiçbir düğüm "opencode" içermez; BIRIM-05 → 01..04 `GUARD` kenarı vardır.

Önerilen araçlar: Vitest (servis + ayrı test veritabanı), Playwright (panel akışları). TODO.

## 8. Frontend ve Dashboard Tasarımı

### Sayfa listesi

| Yol | Sayfa | Amaç |
|---|---|---|
| `/` | Komuta Merkezi | KPI, canlı orbit haritası, A2 kuyruğu, hafta durumu, aktivite |
| `/gorevler`, `/gorevler/[kod]` | Görev yönetimi | Filtreli liste, oluşturma, yaşam döngüsü, 12 madde teslim, Broker kapıları, aksiyonlar |
| `/ajanlar`, `/ajanlar/[kod]` | Ajan detay | Amaç, yasaklar, KPI tanımları, görevler, defter |
| `/onaylar` | Onay merkezi | OZKAN kararı, geçmiş, manuel talep |
| `/defterler` | Defter ve Cuma | 1./2. kapı, 3. kontrol, arşiv-sıfırlama |
| `/vault` | Vault ve Graf | Kümeler, ortak aday sinyali, indeks yenileme |
| `/musteri` | Müşteri/gelen iş | Intake, hesap, teslim kanıtı |
| `/gpu` | GPU üssü | Gerçek telemetri, kuyruk, brief, sürüm paketi |
| `/sentinel` | Sentinel | DUR, arıza (3 deneme), `.bak` |
| `/aktivite` | Log/aktivite akışı | Filtrelenebilir denetim |
| `/saglik` | Sistem sağlığı | Gerçek probe; izlenmeyen bileşen "izlenmiyor" |
| `/ayarlar` | Ayarlar | Rol, tema, A2 listesi, yetki matrisi |
| `/dokuman` | Doküman ve API | Bu dosya + canlı uç listesi |

### Kullanıcı akışları

1. **OZKAN günlük:** Komuta → "OZKAN kararı bekleyenler" → Onay Merkezi → ONAY/RED.
2. **Görev:** HERMES görev oluşturur → birim START → HANDOVER → HERMES PASS (A2 varsa önce OZKAN).
3. **Cuma:** Defterler → 1. Kapı → 2. Kapı → BIRIM-05 teknik kontrol/Vault → hafta kapat.
4. **Olay:** Sentinel DUR → Komuta üstünde kırmızı şerit → HERMES kaldırır.

### Tasarım karakteri

"Orbit" teması: ink-black zemin, ince ızgara ve iki yumuşak ışıma; tek sıcak vurgu (HERMES altını); 5 birim rengi yalnızca veri kodlaması içindir. Orta noktada canlı organizasyon haritası (OZKAN → HERMES → 5 birim, BIRIM-05 koruma çizgileri, OPENCODE yok).

| Token | Koyu | Açık |
|---|---|---|
| Zemin | `#07080d` | `#f3efe6` |
| Yüzey | `rgba(20,23,36,.72)` cam | `rgba(255,253,248,.82)` |
| Metin / soluk | `#f0f2f8` / `#98a0b6` | `#14151c` / `#4d5266` |
| Vurgu | `#ffcf5a` | `#14151c` (zıt metin `#fff6dc`) |
| Durum | ok `#4be3a0` · uyarı `#ffb02e` · hata `#ff6577` · bilgi `#5ab8ff` · bekleme `#c79bff` | koyu tonlar (AA) |
| Birimler | 01 `#ff5ea8` · 02 `#35d4ff` · 03 `#ffb02e` · 04 `#7dff7a` · 05 `#a98bff` | aynı |

- **Tipografi:** Başlık: Bahnschrift (Windows'ta yerleşik, sıkı grotesk) → Segoe UI Variable Display yedek. Gövde: Segoe UI Variable Text. Mono: Cascadia Mono. Harici font indirmesi yoktur.
- **Spacing:** 4 px tabanı (4/8/12/16/24/32); panel iç boşluğu 18 px; sayfa genişliği ≤1480 px.
- **Motion:** sayfa girişinde kademeli `rise` (70 ms aralık), orbit halkaları 90-140 sn yavaş dönüş, kenar akış animasyonu (stroke-dashoffset), canlı nokta nabzı. Tümü `prefers-reduced-motion` ile kapanır.
- **Tema stratejisi:** `data-theme` + CSS değişkenleri; tercih `localStorage`; ilk boyamada yanıp sönmeyi önleyen satır içi betik.
- **Responsive:** ≥900 px sol ray; <900 px alt gezinme çubuğu (yatay kaydırma); tablolar yatay kaydırılabilir; KPI ızgarası 2→3→6 sütun.
- **Erişilebilirlik:** "İçeriğe geç" bağlantısı, `aria-current`, odak halkası, durum yalnızca renkle değil metinle de verilir (chip etiketleri), `role="meter"`, `role="alert"/"status"` geri bildirimleri, SVG haritaya `aria-label`, hareket azaltma desteği. Tam WCAG denetimi (axe/Lighthouse) yapılmadı (TODO).

### Component listesi

`Nav`, `ActorSwitch`, `ThemeToggle`, `ApiButton`, `ApiForm` (alan tanımından form), `Panel`, `PageHeader`, `Chip/LifeChip/StatusChip/GenericChip`, `UnitTag`, `Orbit` (SVG harita), `Meter`, `Empty`, `Markdown` (mini).

## 9. Ajan Sistemi ve Görev Akışı

### Ajan türleri ve görevleri

| Ajan | Tür | Görev | Kısıtlar |
|---|---|---|---|
| OZKAN | İnsan, A2 | Nihai karar, politika, OPENCODE çağrısı | Günlük işe karışmaz |
| HERMES | CEO, A1 | Atama, öncelik, bağımlılık, inceleme, defter toplama, A2 talebi | A2'yi onaylayamaz, yetkisini genişletemez, ikinci CEO yok |
| BIRIM-01 | Uzman, A0 | İçerik, medya, marka, sosyal | Ağır render yok; dış yayın A2 |
| BIRIM-02 | Uzman, A0 | Web, SEO/GEO, mikro-SaaS, API/DB, sürüm | Üretim deploy A2 |
| BIRIM-03 | Uzman, A0 | Pazar/rakip, POD, lead, müşteri/gelen iş, teklif | İlk dış iletişim/ödeme A2 |
| BIRIM-04 | Uzman, A0 | Yerel LLM, görsel/ses, render, GPU takibi | Bağımsız dış yayın yok |
| BIRIM-05 | Uzman, A0+DUR | Güvenlik, bakım, düzen, tamir, Sentinel, Broker | Üretmez; OPENCODE çağıramaz |
| OPENCODE | Sistem dışı | Yalnızca OZKAN çağırırsa ayrı teknik görev | Kodda/haritada/akışta yok |

### Atanma süreci

HERMES görevi oluşturur (başlık, birim, öncelik, kabul kriteri ≥1, bağımlılıklar, varsa A2 kategorisi) → sistem `T-V99-NNNN` kodu üretir → A2 kategorisi varsa `A2-NNNN` talebi açılır ve `status=PENDING_APPROVAL` → birim START.

### Görev durumu yaşam döngüsü

`ATANDI → CALISIYOR → INCELEMEDE → TAMAMLANDI`; sapmalar: `REVIZYON`, `HATA`, `ENGELLENDI`, `IPTAL`. Teslim durumu (`status`) 6 değerli enum'dur.

### Kullanıcı (OZKAN) onayı gereken durumlar

Dış yayın, ilk müşteri iletişimi, ödeme/satın alma/finansal taahhüt, geri dönüşü zor veri silme, üretim deploy, yeni izin, güvenlik politikası, hassas model/sağlayıcı değişikliği, görev iptali, her Vault/Skill kararı, OPENCODE çağrısı.

### Çıktı doğrulama

1. Teslim şeması (zod): 12 madde + en az bir kanıt (dosya, kaynak veya test sonucu).
2. HERMES incelemesi (kabul kriterleri).
3. Broker kapıları: DUR yok, A2 onayı, kanıt, bağımlılıklar (`GET /v99/broker/gate-status?taskCode=`).
4. BIRIM-05 teknik kontrol (Vault için otomatik: isim, küme, gizli bilgi, iletişim bilgisi, link).

### Retry / fallback

Varsayılan 3 deneme: FAIL → `ATANDI` (yeniden dene) → 3. FAIL'de `HATA` + `INC` kaydı. Fallback: HERMES `reassign` ile başka birime devreder (otomatik fallback yok, TODO). Rutin teknik arızada BIRIM-05 en fazla 3 onarım denemesi; sonrasında kök neden zorunlu, işlem durur, HERMES kararı beklenir. Güvenlik riskinde deneme yoktur.

### Görev geçmişi ve denetlenebilirlik

Her geçiş `audit_events` içine aynı transaction'da yazılır; görev sayfasında `entityType=task` olayları sıralı gösterilir.

### Görev durumu enum'ları

```ts
// TypeScript
export enum HypeOrbitTaskStatusV99 {
  PASS = "PASS",
  FAIL = "FAIL",
  BLOCKED = "BLOCKED",
  REVISION_REQUIRED = "REVISION_REQUIRED",
  PENDING_APPROVAL = "PENDING_APPROVAL",
  NOT_APPLICABLE = "NOT_APPLICABLE",
}
```

```python
# Python (ileride yazilacak ajan worker'lari icin; bu depoda kullanilmiyor)
from enum import Enum


class HypeOrbitTaskStatusV99(str, Enum):
    PASS = "PASS"
    FAIL = "FAIL"
    BLOCKED = "BLOCKED"
    REVISION_REQUIRED = "REVISION_REQUIRED"
    PENDING_APPROVAL = "PENDING_APPROVAL"
    NOT_APPLICABLE = "NOT_APPLICABLE"
```

## 16. Kalite Değerlendirmesi

Kendi kendime verilen puanlar; kod derleme/tip denetiminden geçti ve uçlar elle denendi, **otomatik test ve gerçek kullanıcı denemesi yoktur**.

| Kriter | Puan | Gerekçe |
|---|---|---|
| Mimari tutarlılık | 9.0 | Belgedeki rol/kapı/OPENCODE kuralları kodda zorlanıyor; DB FK'leri eksik |
| Windows 11 kurulabilirliği | 8.6 | winget + PowerShell adımları; Docker'sız yol; `drizzle.config.json` sabit URL zayıflığı |
| Genişletilebilirlik | 8.8 | Tek rota tablosu, tek sabit dosyası; worker/queue arayüzü henüz yok |
| UI/UX kalitesi | 8.8 | Özgün orbit dili, 13 sayfa, tema/erişilebilirlik; axe denetimi ve gerçek cihaz testi yapılmadı |
| Ajan yönetimi yeterliliği | 8.3 | Durum makinesi, retry, A2, DUR tam; LLM ajan bağlantısı ve otomatik fallback yok |
| Test edilebilirlik | 7.5 | Servisler saf ve ayrık; ama hiç otomatik test yazılmadı |
| Güvenlik | 7.8 | Maskeleme, rol kontrolü, .bak kısıtları iyi; kimlik doğrulama/CSRF/rate limit yok |
| Uygulama netliği | 9.0 | Çalışan kod + bu doküman + TODO'lar açık |
| **Ortalama** | **8.48** | **Hedef 8.90'a ulaşılamadı** |

### 8.90'a ulaşmak için öncelikli iyileştirmeler

1. **Kimlik doğrulama** (Auth.js + parola/passkey, oturum, CSRF, rate limit) → Güvenlik +1.2.
2. **Otomatik testler** (Bölüm 7'deki 13 senaryo Vitest ile + 3 Playwright akışı) → Test +1.5.
3. **Veritabanı FK + indeks + migration dosyaları** → Mimari +0.3.
4. **BIRIM-04 worker** (LAN Ollama/ComfyUI tüketici, `SKIP LOCKED`) ve **ajan adaptörü** → Ajan yönetimi +0.7.
5. **Sentinel probe zamanlayıcı** (port/servis/n8n/MCP sağlık kontrolü) → Güvenlik/Ajan +0.3.
6. SSE ile canlı güncelleme, axe/Lighthouse erişilebilirlik denetimi → UI/UX +0.2.

Bu altı madde tamamlandığında tahmini ortalama ≈ 9.0'dır (tahmindir, ölçüm değildir).
