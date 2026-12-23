# BİRİMLER — GÜNCEL POZİSYON · GÖREV & SORUMLULUK · ÇAPRAZ ÇALIŞMA
**Tarih: 2026-12-23 · Kaynaklar:** `config_master.json` (units/queue/friday) · `PROTOKOL_AGENTLAR_V1` · `SISTEM_YAPISI_TAM` · A+ yaşam döngüsü (PR #46–#56) · `ORTAM_ENVANTERI`

---

## 0. Genel akış (güncel hâli — A+ sonrası)

```
HARİCİ GİRDİ ──► 02_MAILBOX_IN
                     │
              classify()  (config_master keywords → birim; düşük güven → elle)
                     │
                  EMİR ── eksik-kontrol (başlık≥3 / metin≥10) ── yoksa BLOCKED (DB'ye yazılmaz)
                     │
        ┌────────────┼─────────────────────────────┐
        ▼            ▼                             ▼
   METİN İŞ      MEDYA/GPU                     GENEL KOD
   NIM taslak    DRAFT_LOWRES ──param_lock──►   OpenCode ticket
   (canlı ✓)     HIGHRES_PROMOTION onayı        (izole sandbox_work)
        │        FINAL_HIGHRES                       │
        └────────────┬───────────────────────────────┘
                     ▼
        OTOMATİK TICK (5 sn · GAMER canlılığı yalnız gerçek worker heartbeat'i · T16)
                     │
        uygunluk kontrolü ──► ÇIKTILAR UI ──► 08_ARSIV_KANIT (sha256 + audit)
```

**Karar kapıları (hiçbiri atlanamaz):**
- Üretim terfisi ×3: `APPROVE_HIGHRES` · `REVISE_DRAFT` (not v2 taslağa) · `REJECT_CANCEL`
- Cuma kapısı ×5: `ONAY_VAULT` · `ONAY_SKILL` · `ONAY_ORTAK` · `RED` · `OPENCODE_CAGIR`
- **HERMES `can_approve_for_owner = false`** → OZKAN onayı her zaman ayrı alınır (toplu onay geçersiz)

**Ortak kanallar:** `02_MAILBOX_IN` (harici girdi) · `03_OUTBOX_AJAN` (ajan taslakları) · `04_INBOX_ONAY` (onay kartları) · `01_VAULT/00_Haftalik_Not_Defterleri` (birim defterleri) · `99_PROJE_DISI/{HERMES,OPENCODE}` (dış test) · skill kasası `skills_shared` (tek gerçek kaynak, junction köprüleri)

---

## 1. Birim kartları (6) — güncel

### BIRIM-01 · İçerik / Medya / Marka
- **Pozisyon:** İçerik üretim merkezi — senaryo, storyboard, marka kimliği.
- **Görev & sorumluluk:** senaryo/storyboard · marka dili · sosyal medya içerik planı · sunum/katalog metni · animasyon brief'i.
- **Anahtar kelimeler (classify):** senaryo, storyboard, marka, sosyal, sunum, icerik, animasyon.
- **Çıktı kanalı:** NIM taslak → `03_OUTBOX_AJAN` → OZKAN onayı → teslim.
- **Çapraz çalışma:** 04'ten trend/analiz girdisi alır → 05'e görsel/video brief'i gönderir → 02 ile landing metnini paylaşır → 06'ya kanıt üretir.

### BIRIM-02 · Web / SEO / GEO / SaaS
- **Pozisyon:** Dijital varlık ve görünürlük — site, arama, yapay zekâ araması (GEO).
- **Görev & sorumluluk:** web sitesi/landing · SEO · GEO (AI özetlerinde görünürlük) · SaaS/API sayfaları · teknik sayfa kurulumu (kod = OpenCode'a devir).
- **Anahtar kelimeler:** web, seo, geo, saas, landing, sayfa, api.
- **Çapraz çalışma:** 01'den metin + 05'ten görsel alır → 03'ten dönüşüm/pazar girdisi alır → kod işleri OpenCode ticket'ı (sandbox_work) → 06 kanıt zinciri.

### BIRIM-03 · Pazar / B2B / E-Ticaret / POD
- **Pozisyon:** Büyüme ve satış alanı.
- **Görev & sorumluluk:** rakip analizi · lead/teklif · e-ticaret akışı · POD ürünleri · fiyatlandırma.
- **Anahtar kelimeler:** pazar, rakip, b2b, lead, teklif, eticaret, pod, fiyat.
- **Çapraz çalışma:** 04'ten pazar istihbaratı → 02'ye ürün sayfası talebi → 01'e kampanya içeriği → 05'e ürün görseli (POD mockup) → KPI'ları 06'ya.

### BIRIM-04 · İstihbarat / Medya Analizi / Ot-Güncelleme
- **Pozisyon:** Sistemin gözü-kulağı — sürekli tarama ve güncelleme.
- **Görev & sorumluluk:** trend takibi · haber/tarama · transkript analizi · medya analizi · kendi kendini güncelleme.
- **Anahtar kelimeler:** trend, haber, istihbarat, transkript, analiz, tarama, guncelleme.
- **Çapraz çalışma:** çıkanları **01 ve03'e** veri olarak enjekte eder ·02'ye SEO/trend sinyali · **05'e** trend görsel konsepti · 06'ya anomali uyarısı. *(K1 planı: Araştırma/YouTube ajanları bu birimin web kolu olacak — web var, shell yok.)*

### BIRIM-05 · Yerel GPU / Medya Üssü (TOZ-GAMER)
- **Pozisyon:** Tek gerçek üretim kaynağı — GAMER'daki ComfyUI (Z-Image PNG · LTX-2.5 video).
- **Görev & sorumluluk:** render üretimi · DRAFT→FINAL iki kademe · param_lock doğrulama · 12 GB VRAM bütçesi · video hattı (DUMA2 → ltx_i2v PR sonrası MP4).
- **Anahtar kelimeler:** gpu, render, comfyui, video, gorsel, image, taslak, uretim.
- **Çapraz çalışma:** 01/02/03 brief'lerini alır → üretim → `06_MEDYA_VE_VERI/{altKod}/` + `08_ARSIV_KANIT` → Çıktılar UI (download=1). **GAMER kapalı:** iş kuyrukta (`GAMER_OFFLINE`), açıldığında gerçek heartbeat (15 sn) + autotick devralır — rozet kırmızı iken kimse "canlı" sanmaz (T16 ✓).

### BIRIM-06 · Güvenlik / Sentinel / Broker / KPI
- **Pozisyon:** Bağımsız denetim katmanı — hiçbir birimin üstünde değil, hepsinin yanında.
- **Görev & sorumluluk:** `audit.jsonl` hash zinciri · karantina (prompt injection) · kill-switch · broker yazma onayı (`brokerWrite`+approval) · KPI/rapor · sentinel health (PT1H) · skill sapması denetimi (HO-Skill-Denetim 03:30).
- **Anahtar kelimeler:** guvenlik, sentinel, kpi, broker, audit, sir.
- **Çapraz çalışma:** tüm birimlerin dosya yazımı `guardedWrite` whitelist'inden geçer; korunan bölgeler (`01_VAULT, skills_shared, mcp, core, broker, sentinel, models_router, logs, config`) statik X-01 ile denetlenir; her sapma `sentinel\alerts.log` → OZKAN.

---

## 2. Çapraz çalışma matrisi (Gönderen → Alan)

| G ↓ / A → | 01 İçerik | 02 Web | 03 Pazar | 04 İstihbarat | 05 GPU | 06 Güvenlik |
|---|---|---|---|---|---|---|
| **01 İçerik** | — | metin + meta veri | kampanya içeriği | talep: analiz | **görsel/video brief** | kanıt üretir |
| **02 Web** | geri besleme (dönüşüm) | — | dönüşüm sinyali | talep: trend | görsel isteği | kanıt üretir |
| **03 Pazar** | kampanya talebi | ürün sayfası talebi | — | **rakip verisi** | ürün/POD görseli | KPI besler |
| **04 İstihbarat** | **trend verisi** | SEO/trend sinyali | pazar istihbaratı | — | trend konsept | anomali uyarısı |
| **05 GPU** | teslim | teslim | teslim | — | — | **render kanıtı** |
| **06 Güvenlik** | denetim | denetim | denetim | denetim | denetim | — |

**Taşıma kanalları:** girdi `02_MAILBOX_IN` · taslak `03_OUTBOX_AJAN` · onay `04_INBOX_ONAY` · brief/emir panel üzerinden (classify → birim) · kod işi OpenCode ticket · her geçiş `audit`'e yazılır.

---

## 3. Haftalık ritim (birimler arası)

1. **Hafta boyu:** birimler kendi `00_Haftalik_Not_Defterleri/BIRIM-0X_*.md` dosyasına yazar (kuyruk: `01_VAULT/00_Haftalik_Not_Defterleri`).
2. **Cuma:** `fridaySummary(week)` → değerlendirme özeti → **5 karar kapısı** (ONAY_VAULT / ONAY_SKILL / ONAY_ORTAK / RED / OPENCODE_CAGIR) — yalnız OZKAN.
3. **OPENCODE_CAGIR** → `openTicket(NEW_MODULE)` → izole `sandbox_work` → proof → onay → `core/hermes_orchestrator/` (brokerWrite).
4. **archiveWeek** → `ARSIV/` taşıma (tek dosya entegrasyonu A6 BEKLET ile bekliyor).

---

## 4. Bu hafta güncellemeler (ne değişti)

| Güncelleme | Etki | Durum |
|---|---|---|
| **A+ yaşam döngüsü** | eksik-kontrol + tek üretim-öncesi onay + otomatik tick + revizyon notu | ✓ PR #46–#50 |
| **Tick butonu kaldırıldı** | SIM sahte tamamlama kapandı | ✓ PR #54 MERGED |
| **T16 heartbeat fix** | GAMER rozeti gerçeği gösterir; `GAMER_OFFLINE` kuyruğu korur | ✓ PR #56 CANLI (3018be7) |
| **protected_zones + `config`** | yapılandırma bölgesi de korumalı | ✓ PR #56 |
| **NIM (Prompt Geliştir) probe** | API + key + model sağlıklı, **CHAT-OK 200** | ✓ T4 — canlı panel teyidi kaldı |
| **V-TEST suite** | 11/11 PASS (birim akışlarının tamamı sim'de doğrulandı | ✓ T6 |
| **PLAN — K1 ajan mimarisi** | Araştırma/YouTube ajanı (web+no shell) = 04'ün web kolu; Hermes CEO web yok; OpenCode geçici konteyner; Squid allowlist egress | ⏳ K1 onayı bekliyor |
| **PLAN — video hattı** | 05'in video kolu: DUMA2 → ltx_i2v API PR → MP4 → Çıktılar | ⏳ sabah A3 (DUMA2) |

---

## 5. Anlık durum tablosu (2026-12-23 gece)

| Birim | Panel/Altyapı | Üretim yolu | Durum |
|---|---|---|---|
| 01 İçerik | Panel CANLI (`3018be7`+PR57) | NIM taslak (200 ✓) → outbox | ✓ üretmeye hazır |
| 02 Web | Panel + OpenCode | ticket → sandbox_work | ✓ (A3 config tamam) |
| 03 Pazar | Panel | taslak +05 görsel | ✓ |
| 04 İstihbarat | Panel | manuel/plan K1 | ⏳ K1 |
| 05 GPU | **GAMER KAPALI** (rozet OFFLINE ✓) | kuyrukta bekliyor | ⏳ sabah açılış A1–A7 |
| 06 Güvenlik | sentinel PT1H ✓ · audit zincir ✓ · kill-switch ✓ | — | ✓ |
