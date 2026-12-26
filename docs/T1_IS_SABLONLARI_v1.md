# T1 — 12 İŞ ŞABLONU + 18 ORTAK ALAN (v1 taslak)
> **Görev:** A2-K1 onaylı · **Tarih:** 2026-12-23 · **Durum:** taslak (canlıya transfer: K1 sonrası, OZKAN onayı)
> **Kullanım:** her yeni müşteri işi bu şablonlardan biriyle açılır; şablon = `01_VAULT\MUSTERILER\_SABLON\` altında çoğaltılır, alanlar 18'lik setle doldurulur.
> **K6 entegrasyonu:** iş klasörü = `02_İŞLER\IS-YYNN-NN_<ad>\` · çıktılar = `03_ÇIKTILAR\` (ağır medya = `06_MEDYA_VE_VERI\M_00X\`).

## §1 — 18 ORTAK ALAN (her şablonun gövdesi)
| # | Alan | Açıklama | Zorunlu |
|---|------|----------|---------|
| 1 | `musteri_kodu` | M_00X (ASCII) | ✓ |
| 2 | `is_kodu` | IS-YYNN-NN | ✓ |
| 3 | `sablon` | 12 şablondan biri (ad) | ✓ |
| 4 | `ad` | işin kısa adı (ASCII) | ✓ |
| 5 | `brief_yolu` | `02_İŞLER\<kod>\brief.md` | ✓ |
| 6 | `plan_yolu` | `02_İŞLER\<kod>\plan.md` | ✓ |
| 7 | `durum` | PLANLAMA→URETIM→KALITE→TESLIM | ✓ |
| 8 | `cikti_yolu` | `03_ÇIKTILAR\` altı (ağır → 06_MEDYA) | ✓ |
| 9 | `girdi_kaynaklari` | 01_GİRDİLER'den hangileri (marka-rehberi, görsel, brief…) | ✓ |
| 10 | `hedef_kanal` | web, instagram, mail, seo, sunum… | ✓ |
| 11 | `gorevli_ajan` | OpenCode / Hermes / panel görevi | ✓ |
| 12 | `model_notu` | LTX / Z-Image / LLM adı (varsa) | |
| 13 | `butce_sure` | tahmini süre + GPU saati | |
| 14 | `kalite_kriterleri` | şablonun §K kontrol listesi (kişiselleştirilebilir) | ✓ |
| 15 | `onay` | OZKAN onayı (tarih + not) | ✓ |
| 16 | `teslim_bicimi` | dosya / panel / mailbox / sunum | ✓ |
| 17 | `riskler` | veri kaybı, gecikme, lisans… | |
| 18 | `tarihce` | durum değişiklikleri (otomatik satır) | ✓ |

---

## §2 — 12 ŞABLON

### 1) KATALOG (B20) — ana teslim
- **Alanlar:** 1–18 tam · **girdi:** marka-rehberi, ürün listesi, görseller · **çıktı:** `03_ÇIKTILAR\<musteri>_katalog\` (PDF + kaynak)
- **Akış:** brief → ürün verisi → sayfa iskeleti → tasarım → LLM metin (TR) → QA → PDF → TESLIM.md
- **§K:** görseller 300dpi ✓ · fiyat/iletişim doğruluğu ✓ · marka renkleri ✓ · sayfa sırası plana uygun ✓ · PDF açılış testi ✓

### 2) SUNUM (B20 türev) — müşteriye sunum
- **Çıktı:** `03_ÇIKTILAR\<musteri>_sunum\` (PPTX/PDF, 10–15 slayt)
- **Akış:** Katalog verisinden özet → slayt iskeleti → görsel yerleştirme → CEO hariç notlar → QA → teslim
- **§K:** her slaytta tek mesaj ✓ · görsel netliği ✓ · logo/kimlik ✓ · içindekiler tutarlı ✓

### 3) REELS (B21) — kısa video
- **Model notu:** LTX (LTX-Video_2B veya 0.9.8) · **çıkıtı:** `06_MEDYA_VE_VERI\M_00X\02_URETIM\<is>_reels\` (mp4 + storyboards)
- **Akış:** brief → storyboard (EN prompt) → LTX üretim → montaj (müzik+altyazı) → TR altyazı → QA → teslim
- **§K:** prompt bloğu EN ✓ · süre 9–15sn ✓ · ses/altyazı senkron ✓ · platform oranı 9:16 ✓

### 4) WEB-SAAS (B19) — web sitesi / SaaS
- **Çıktı:** `03_ÇIKTILAR\<musteri>_web\` (repo/panel)
- **Akış:** brief → sayfa haritası → tasarım → kod → içerik (LLM) → responsive QA → canlıya çıkış (A6 onayı) → teslim
- **§K:** mobil görünüm ✓ · form çalışıyor ✓ · performans (<3s) ✓ · SEO temel etiketleri ✓

### 5) SEO (B18) — rapor/optimizasyon
- **Çıktı:** `03_ÇIKTILAR\<musteri>_seo\` (rapor md + uygulama notu)
- **Akış:** site analizi → anahtar kelime → içerik planı → sayfa içi öneriler → uygulama (onayla) → ölçüm
- **§K:** hedef kelime listesi ✓ · her öneri uygulanabilir ✓ · ölçüm öncesi/sonrası ✓

### 6) MAIL (B18) — kampanya/mail akışı
- **Çıktı:** `03_ÇIKTILAR\<musteri>_mail\` (şablon html + metin)
- **Akış:** hedef kitle → konu A/B → metin (LLM) → tasarım → test gönderimi → kuyruk
- **§K:** konu satırı ≤50k ✓ · spam testi ✓ · mobil görünüm ✓ · iptal linki ✓

### 7) SOSYAL (B18) — sosyal medya paketi
- **Çıktı:** `03_ÇIKTILAR\<musteri>_sosyal\` (2–4 haftalık içerik takvimi + görseller)
- **Akış:** temalar → takvim → görsel (Z-Image, EN prompt) → metin (TR) → onay kuyruğu → planlı paylaşım
- **§K:** marka sesi ✓ · görsel boyutları platforma uygun ✓ · onaylı takvim ✓

### 8) FOTO (B21) — ürün/görsel üretimi
- **Model notu:** Z-Image (Qwen-Image) · **Çıktı:** `06_MEDYA_VE_VERI\M_00X\02_URETIM\<is>_foto\` (png + promptlar)
- **Akış:** referans → prompt (EN) → üretim → elenme → retouch → seçki → teslim
- **§K:** prompt EN ✓ · logo/metin hataları temiz ✓ · çözünürlük ≥ hedef ✓ · seçki sayısı ✓

### 9) MONTAJ (B20/B21) — kurgu hizmeti
- **Çıktı:** `06_MEDYA_VE_VERI\M_00X\03_MONTAJ\<is>\` (mp4 + proje dosyası)
- **Akış:** ham materyal → kesim planı → kurgu → renk/ses → revizyon (2 tur) → teslim
- **§K:** ham korunur (yedek) ✓ · revizyon hakkı ✓ · format/kalite ✓

### 10) SES (B21) — seslendirme/müzik
- **Model notu:** metin→ses (panel/LLM) · **Çıktı:** `06_MEDYA_VE_VERI\M_00X\02_URETIM\<is>_ses\` (wav/mp3)
- **Akış:** metin → seslendirme → efekt/müzik → mix → teslim
- **§K:** telaffuz kontrolü ✓ · süre uyumu ✓ · lisans (müzik) ✓

### 11) ANALIZ (B21) — veri/performans raporu
- **Çıktı:** `03_ÇIKTILAR\<musteri>_analiz\<tarih>\` (md + grafikler)
- **Akış:** veri toplama → temizlik → metrik → grafik → yorum (LLM) → öneri listesi
- **§K:** veri kaynağı belgeli ✓ · grafik okunaklı ✓ · öneri ölçülebilir ✓

### 12) ARSIV (B21) — iş kapanışı/kalıcılık
- **Çıktı:** `03_ÇIKTILAR\<musteri>_arsiv\` + `00_MÜŞTERİ.md` güncelleme
- **Akış:** iş teslim → dosyalar toplama → sha256 → `TESLIM.md` imzası → müşteri kartı güncelle → arşiv notu
- **§K:** tüm çıktılar içeride ✓ · imza var ✓ · müşteri kartı güncel ✓ · ağır medya 06_MEDYA'da linkli ✓

---

## §3 — ŞABLON DOLDURMA KURALLARI
1. Şablon `_SABLON\`'dan kopyalanır; 18 alan doldurulmadan iş `durum: URETIM`'e geçmez.
2. `durum` geçişleri yalnız ileri: PLANLAMA → URETIM → KALITE → TESLIM (geri dönüş = yeni satır, tarihçe).
3. Ağır medya (mp4/png-seri) asla `01_VAULT`'a girmez (K6-3).
4. Teslim = `TESLIM.md` imzası + `kalite_kriterleri` hepsi ✓.
5. Bu dosya taslaktır; canlıya transfer OZKAN onayıyla (`skills_shared\IS-SABLON\` altına) yapılır.
