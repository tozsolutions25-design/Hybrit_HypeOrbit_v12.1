# AI GÖREV PAKETİ — VAULT DOSYA DÜZENLEME (v1 · 2026-12-21)

> **Bu dosya nedir?** Tek bir yapay zekâya (tek oturumda) verilecek, kendi kendine
> yeten görev paketidir. İçeriği: görev sırası, emniyet kuralları, hedef yerleşim,
> güncel ek kurallar (v1.5), canlı envanter, rapor formatı, Salon.md tam metni (EK-A)
> ve tür şablonları (EK-B).
>
> **Kaynak ilişkisi:** Salon.md (v1.4, OZKAN onayı A2 · 2026-12-19) **kilitlidir ve bu
> paketle DEĞİŞTİRİLMEZ** — EK-A'da aynen kopyalanmıştır. Şablonların kaynağı
> `kurulum/vault_sablonlari/` dizinidir (OZKAN onaylı NET KARAR · 2026-12-20);
> EK-B'deki kopyalar görev içindir. Çelişiklik durumunda: **§4 ek kuralları + Salon.md
> birlikte okunur; vault kilitli çekirdeğine (Salon, 00_Ortak, 99_SABLONLAR) dokunulmaz.**
>
> **Dil:** Türkçe. **Firma:** TozEcoSolutions · **Marka:** HypeOrbit.

---

## §1 GÖREV (sıralı ve bağlayıcı)

1. Bu paketin tamamını oku. Kuralları (§2, §4, EK-A) görev boyunca uygula.
2. Sana verilen dosyaları (tek dosya entegrasyonu veya gelen kutusu) — **txt, md,
   html, docx** uzantılı dosyalar dâhil — **sınıflandır**: türü ne, konusu hangi
   bölüm, hedef yolu ne → **ÖNCE RAPOR VER** (§6 formatı).
3. **ONAY BEKLE.** OZKAN onaylamadan **hiçbir dosyayı taşıma, yeniden adlandırma,
   silme, içeriği değiştirme.** Onay = "evet/uygun" net cevabı.
4. Onay sonrası uygula: **önce yedek al** (taşıma öncesi kopya) → **geçerli
   txt/md/html/docx içeriğini şablona çevir + ilgili klasöre yerleştir** → taşı /
   yeniden adlandır → **doğrula** (hedefte var mı, kaynakta kalmadı mı) → raporla.
   **Yerleştirilmeyen — geriye kalan** txt/md/html/docx artıkları ve diğer artıklar
   §2 Silinecekler kuralına girer.
5. Yeni dosya oluşturman gerekiyorsa **EK-B tür şablonunu** kullan; her dosya
   **Tür şablonu + Bölüm şablonu** kontrolünden geçer (§3).
6. Gelen yeni dosyalar önce **`D:\HYPEORBIT_Doc\02_MAILBOX_IN\`** altına
   `SABLON_Posta_Kutusu` kaydı olarak girer; ONAY-1 sonrası işlenir, ONAY-2 ile
   yerine konur.
7. Kilitli alanlara (§2) dokunma. Kural dışı/çelişkili durum görürsen **düzeltme,
   raporla** (kilitli çekirdek: "fark görürsen üzerine yazma; farkı raporla").

## §2 EMNİYET KURALLARI (kesin)

- **Kilitli alanlar (onaysız değişmez):** `Salon.md` · `00_Ortak` (varsa) ·
  `99_SABLONLAR/` · kilitli şablon dosyaları · `.obsidian/`.
- **Tek kaynak:** kopyalama yok; bilgi iki yerde tutulmaz. Taşıma = tek gerçek korur.
- **Silme yasak** (onaysız). İkiz/gerçekleşmemiş dosya görürsen raporla; silme
  kararı OZKAN'ındır.
- **Şifre, token, API anahtarı yazılmaz** — yalnız değişken adı geçer.
- **Kişisel bilgi çıkar:** kişi, iletişim, kartvizit, sosyal hesap, site, e-posta,
  telefon, logo, slogan, fiyat, satış çağrısı.
- **İsimlendirme:** ASCII Türkçe; boşluk yerine alt çizgi; çift alt çizgi yok;
  80 karakterden uzun ad yok; yeni/son/final/sürüm/tarih eki yok; dosya adı
  sistemde benzersiz.
- **Silinecekler (v2):** önce **txt/md/html/docx** dosyaları şablona uygun çevrilip
  ilgili klasörlere yerleştirilir; **geriye kalan her şey** silinmez, çalışma
  kökündeki `Silinecekler/` klasörüne taşınır (rapor → tek onay → taşı → doğrula):
  şablona uymayan gereksiz/ikiz/yarım/kırık/eksik dosyalar (**txt/md/html/docx**
  dahil), eski projelere yol gösteren dosyalar, eski proje kurulum/sistem dosyaları,
  mp3/mp4/jpg medya, içi boş klasörler, projede Obsidian'a ait olmayan ve sadece
  şu anki çalışma klasöründe bulunan her şey.
- **Geri alınabilirlik:** her taşımadan önce yedek; işlem raporda yazılır.
- **Dil:** rapor ve dosya içeriği Türkçe.

## §3 HEDEF YERLEŞİM (canlı sistem — kanıt: folder_tree.json + SABLON NET KARAR)

```
D:\HYPEORBIT_Doc\
  01_VAULT\                       ← vault kökü (Obsidian açılan klasör)
    00_Haftalik_Not_Defterleri\   (+ ARSIV\)
    01_Icerik_Medya_Marka\        ┐
    02_Web_SEO_GEO_SaaS\          │
    03_Pazar_B2B_Eticaret_POD\    │ 8 KONU BÖLÜMÜ
    04_Istihbarat_Trend_Analiz\   │ (dosyalar buraya:01_VAULT\<Bolum>\<dosya>)
    05_Yerel_GPU_Medya_Uretimi\  │
    06_Guvenlik_KPI_Sistem\       │
    90_EGITIM\                   ┘
    99_SABLONLAR\                 ← TEK şablon kökü (Tur/ Bolum/ Sistem/)
    ARSIV\
  02_MAILBOX_IN\  03_OUTBOX_AJAN\  04_INBOX_ONAY\  05_GRAPH\
  06_MEDYA_VE_VERI\  07_PROJELER\  08_ARSIV_KANIT\  99_PROJE_DISI\
```

- **Dosya yerleştirme kuralı:** dosya ÖNCE **tür şablonuna** (EK-B) uyar,
  sonra **konu bölümüne** (`01_VAULT/<Bolum>/`) konur. Her bölüm şablonunun
  `alan:` alanı hedefini söyler (örn. `01_VAULT/01_Icerik_Medya_Marka`).
- **Tür kararı dosya adına veya geldiği klasöre göre değil, içeriğin ana
  fiiline göre** ve şu sırayla verilir: **Akıt → Çalıştır → Kopyala → Öğret**.
- Frontmatter sözleşmesi (sabit): `firma, marka, tur/alan, hazirlayan, tarih, durum`.
- Kök yolu ve bölüm listesi **görev başında `folder_tree.json` ile bir kez
  doğrulanır**; farklılık rapora yazılır.
- Not: Salon.md'nin birim katmanı (`01_Vault/`, `02_Skill/`, `03_Prompt/`,
  `04_n8n/`) **canlıda yoktur ve bu paketle kurulmaz** — dosyalar mevcut
  8 bölüme yerleşir. Birim katmanı kararı (Rev-8) ayrıdır; o gün taşınır.

## §4 GÜNCEL EK KURALLAR (v1.5 · OZKAN'ın 2026-12-21 talebiyle bu pakete eklendi)

> Bu dört madde bu görev paketi için **geçerlidir**. Salon.md dosyası değişmemiştir;
> maddeler Salon'a **ek** niteliğindedir.

1. **Tablo düzeltmesi:** Salon'un birimler tablosunda "Dizin standardı ve 6 şablon"
   yazan hücre, detay bölümüyle uyumlu olarak **"Dizin standardı + 5 şablon
   (6 sabit dosya)"** olarak okunur (1 dizin standardı + 5 şablon = 6 dosya).
2. **Kök listesi güncellemesi:** Salon'daki gerçek kök listesi 2026-12-19
   tarihlidir; canlıya göre **`00_Haftalik_Not_Defterleri` ve `99_SABLONLAR`**
   da kökler arasındadır. Kök listesi **görev başında `folder_tree.json` ile
   doğrulanır**, fark raporlanır.
3. **Taşıma kuralı (UYUM):** V3/şemada karşılığı olan gerçek kök veya klasör,
   içerik kararına göre **şemadaki hedefe taşınır**; karşılığı olmayan gerçek
   kök **olduğu gibi korunur**, yeniden numaralanmaz.
4. **Düzenleme sırası:** Toplu düzenlemede sıra şudur: **envanter → sınıflandırma
   raporu → OZKAN onayı → yedek → taşıma → doğrulama raporu.** Onaysız toplu
   işlem başlamaz.

## §5 CANLI ENVANTER (kanıt: 2026-12-21 18:46 A6-PROBE)

- `01_VAULT` üst düzey (12 öğe): `.obsidian, 00_Haftalik_Not_Defterleri,
  00_Ortak_Vault, 01_Icerik_Medya_Marka, 02_Web_SEO_GEO_SaaS,
  03_Pazar_B2B_Eticaret_POD, 04_Istihbarat_Trend_Analiz,
  05_Yerel_GPU_Medya_Uretimi, 06_Guvenlik_KPI_Sistem, 90_EGITIM,
  99_SABLONLAR, ARSIV`
- **YOK:** `Salon.md` (kökte), `00_Ortak/`, `01_Vault/`, `02_Skill/`,
  `03_Prompt/`, `04_n8n/` — V3 birim katmanı kurulu değil.
- `00_Ortak_Vault` kökte duruyor (içerik: insan ortak bilgisi; alana belli ders
  konmaz).
- Görev notu: `99_SABLONLAR` kökte var; altındaki `Tur/Bolum/Sistem` içeriği
  teslim anında doğrulanır.

## §6 RAPOR FORMATI (sınıflandırma raporu — onay öncesi)

```
# SINIFLANDIRMA RAPORU — [tarih]
| # | Dosya | Tür (karar) | Hedef yol | Gerekçe (1 cümle) | Risk |
|---|-------|-------------|-----------|-------------------|------|
| 1 | ...   | Vault dersi | 01_VAULT/02_Web_SEO_GEO_SaaS/... | ... | yok/ikiz/şüpheli |

ÖZET: N dosya · N tür · N hedef bölüm · ikiz/şüpheli: N · Silinecekler: N
ONAY BEKLİYOR: evet/hayır — OZKAN onaylayınca uygulanacak.
```

Uygulama raporu da aynı tabloyla + "yedek yolu / taşınan / doğrulama" sütunlarıyla verilir.

---

## EK-A — Salon.md v1.4 (KAYNAK METİN, DEĞİŞTİRİLMEDİ · OZKAN onayı 2026-12-19)

```
Firma: TozEcoSolutions
Dijital marka: HypeOrbit
Tür: Salon Rehberi
Hazırlayan: Agent Luna @tozecosolutions
Sürüm: 1.4 · 2026-12-19 · Onay: A2 (OZKAN, 2026-12-19)
Bağlantı yönü: Salon → 00_Ortak şablonları tek yön; şablon/Ortak'a geri yazılmaz.

# Salon

Bu dosya, Obsidian_Vault_Graphify_ozkan vault'unun kural belgesidir. Hangi dosyanın hangi birime girdiğini, ana yapıya alınma şartlarını ve hangi şablonla düzenleneceğini belirler. Ders listesi, dosya listesi ve iskelet 00_Ortak ile alan rehberlerindedir; Salon'da liste yoktur.

## Ana standart

Ana klasör: `Obsidian_Vault_Graphify_ozkan` (kilitli). Birimler: `00_Ortak`, `01_Vault`, `02_Skill`, `03_Prompt`, `04_n8n`; karşılık olmayan gerçek kökler `03_N8n_Workflow`, `04_HYPEORBIT_Agentler`, `05_HYPEORBIT_DuyguKod`, `06_Visuals`, `07_HYPEORBIT_Araclar`, `08_Technical_SaaS`, `09_Proje_Fikirleri`, `99_Proje_Dışı` olarak korunur.

## Genel kalite kapısı

- Eğitim testi: dosya, konusunu ilk okuyana yeni bir işi baştan sona yapmayı öğretiyor mu?
- Benzerlik: %90 ve üzeri içerik benzerliği ikiz sayılır; uzun ve güncel sürüm esastır.
- Kısa kart, taslak ve kopuk dosya ana yapıya alınmaz.
- Dosya adı tüm sistemde benzersizdir; çift alt çizgi, gereksiz ek, sürüm/tarih eki ve 80 karakterden uzun ad yoktur.
- Gerçek bağlantı zorunludur; uydurma/ölü link yoktur.

## Ortak dönüşüm kuralları

- Başlık bloğu: Firma, Dijital marka, ALAN, Tür, Hazırlayan. Salon'da ALAN yoktur; tek Hazırlayan satırı vardır.
- Kişi, iletişim, kartvizit, sosyal hesap, site, e-posta, telefon, logo, slogan, fiyat ve satış çağrısı çıkar.
- Claude → HermesAgent; Claude Code → OpenCode. Marketplace/plugin komutları GitHub üzerinden doğrudan kurulur.
- Ücretli araç yerine ücretsiz açık kaynak alternatif yazar; karşılık yoksa Eksikler'e yazılır, ana akışa uydurma girmez.
- İsim: kısa, açıklayıcı, Türkçe, ASCII Türkçe; boşluk yerine alt çizgi; çift alt çizgi ve 80 karakterden uzun ad yoktur; yeni/son/final/sürüm/tarih eki yoktur.
- Şifre, token ve API anahtarı yazılmaz; yalnız değişken adı geçer.
- Tür kararı dosya adına veya geldiği klasöre göre değil, içeriğin ana fiiline göre ve Akıt, Çalıştır, Kopyala, Öğret sırasıyla verilir.
- Kopyalama yapılmaz, tek kaynak ve tek kopya esastır. Silme onaysız yapılmaz. Liste onayı taşıma onayı değildir.

## Birimler

| Birim | Giren | Amaç | Sayılma | Şablon | Ad | Marka |
|---|---|---|---|---|---|---|
| 00_Ortak | Dizin standardı ve 6 şablon | Tek iskelet kaynağı | Altı sabit dosya; alt klasör/lista yok | 00_Ana_Klasor_Sablonu | Sabit adlar | Başlıkta |
| 01_Vault | Uzun, tek konulu dersler | Yeni işi öğretme | Konu, amaç, adım, örnek, kontrol, kaynak | Sablon_Vault | Konu_Eylem_veya_Sonuc.md | Başlık/kapanışta |
| 02_Skill | Tekrar eden iş tanımı | Tetikleyici, girdi, akış, onay | Tetikleyici, durum, girdi, akış, araç, çıktı, hata, test | Sablon_Skill | <Konu>_SKILL/skill.md | Başlık/kapanışta |
| Alan Rehberi | Birim/grup haritası | Kullanım sırası ve bağlantı | Amaç, kapsam, gerçek link, ön koşul, eksik, bağlı alan | Sablon_AlanRehberi | 00_AlanRehberi_Birim[_Grup].md | Başlık/kapanışta |
| 03_Prompt | Kopyalanacak prompt metni | Değişkenle hemen kullanım | Amaç, araç, değişken, metin, örnek, hata | Sablon_Prompt | Konu_Cikti_Prompt.md | Başlık/kapanışta |
| 04_n8n | Çalışan akış + açıklama | Tetikleyici, node, güvenli içe aktarım | Tetikleyici, node, girdi/çıktı, credential tipi, hata, test | Sablon_n8n | Tetikleyici_Is.md + .json | Başlıkta; gizli değer yok |

## Birim Detayları

### 00_Ortak
- Giren dosyalar: Dizin standardı ve beş şablon dosyası. Ders, skill, prompt ve akış girmez.
- Amaç: Bütün birimlerde geçerli iskeletin tek yerden okunmasıdır.
- Sayılma kriterleri: Sabit altı dosya dışında dosya kabul etmez, alt klasör açılmaz, liste ve indeks tutulmaz.
- Şablon: `[[00_Ana_Klasor_Sablonu]]`
- Dosya adı: Sabit adlar kullanılır, yeni ad uydurulmaz.
- Marka adı: Başlık satırında yazılır, gövdede tekrarlanmaz.

### 01_Vault
- Giren dosyalar: Bir konuyu öğreten, tek konu ve tek amaç taşıyan uzun dersler.
- Amaç: Okuyanın yeni bir işi baştan sona yapabilmesidir.
- Sayılma kriterleri: Ne öğrettiği, ne zaman kullanılacağı, adım adım uygulama, karar kuralları, tam örnek, şablon veya prompt, hatalar ve çıktı kontrol listesi bulunur.
- Şablon: `[[Sablon_Vault]]`
- Dosya adı: `Konu_Eylem_veya_Sonuc.md` biçiminde olur, tür eki almaz.
- Marka adı: Başlık ve kapanış satırında yazılır, kaynak sahipliği iddiası yazılmaz.

### 02_Skill
- Giren dosyalar: Agentın tekrar tekrar çalıştıracağı iş tanımları.
- Amaç: Hangi işin hangi tetikleyici, girdi, iş akışı ve onay kapısıyla yapılacağını tek yerden okumaktır.
- Sayılma kriterleri: Tetikleyici, kullanılacağı ve kullanılmayacağı durum, girdi, iş akışı, araçlar, onay kapısı, çıktı, hata durumu ve test bulunur.
- Şablon: `[[Sablon_Skill]]`
- Dosya adı: `Konu_Eylem_SKILL` klasörü içinde `skill.md` olur.
- Marka adı: Başlık ve kapanış satırında yazılır, gövdede tekrarlanmaz.

### Alan Rehberi
- Giren dosyalar: Bir birimin veya grubun haritasını çıkaran rehberler.
- Amaç: Hangi dosyanın hangi iş için ve hangi sırayla kullanılacağını göstermektir.
- Sayılma kriterleri: Alanın amacı, kapsam içi ve dışı, gerçek bağlantıyla dosya listesi ve kullanım yeri, ön koşullar, eksikler ve bağlı alanlar bulunur.
- Şablon: `[[Sablon_AlanRehberi]]`
- Dosya adı: Ana rehberde `00_AlanRehberi_Birim.md`, grup rehberinde `00_AlanRehberi_Birim_GrupKisa.md` biçiminde olur.
- Marka adı: Başlık ve kapanış satırında yazılır, gövvede tekrarlanmaz.

### 03_Prompt
- Giren dosyalar: Kopyalanıp modelde veya araçta kullanılacak metnin kendisi.
- Amaç: Denenmiş promptun değişkenleri değiştirilerek hemen kullanılmasıdır.
- Sayılma kriterleri: Amaç, araç ve model, değişken, kopyalanabilir prompt metni, varsa negatif prompt ve parametreler, örnek girdi ve çıktı, hatalar ve düzeltme bulunur.
- Şablon: `[[Sablon_Prompt]]`
- Dosya adı: `Konu_Cikti_Prompt.md` biçiminde olur, tek dosya durur, prompt başına klasör açılmaz.
- Marka adı: Başlık ve kapanış satırında yazılır, gövvede tekrarlanmaz.

### 04_n8n
- Giren dosyalar: n8n içinde çalışan akışın kendisi ve aynı adlı açıklama dosyası.
- Amaç: Akışın ne yaptığını, hangi tetikleyiciyle çalıştığını ve güvenli içe aktarım şartlarını göstermektir.
- Sayılma kriterleri: Amaç, tetikleyici, node akışı, girdi ve çıktı şeması, credential tipleri, hata ve onay kapısı, test ve içe aktarım öncesi güvenlik bulunur.
- Şablon: `[[Sablon_n8n]]`
- Dosya adı: `Tetikleyici_Is.md` ve aynı adlı `.json` biçiminde olur, ikisi grup klasöründe yan yana durur, akış başına klasör açılmaz.
- Marka adı: Başlıkta yazılır, gizli değer yazılmaz, sadece credential tipi yazılır.

## Kapanış

Ana klasör adı `Obsidian_Vault_Graphify_ozkan` olarak kilitlidir. `00_Ortak` sabit kalır; yeni dosya Ortak'a uyar, Ortak yeni dosyaya uymaz. Ayrıntı `00_Ortak/00_Ana_Klasor_Sablonu.md` içindedir. Kilitli çekirdekte fark görürsen üzerine yazma; farkı raporla. Eski `HypeOrbit_Obsidian_Vault` adı Rev-4 ile `Obsidian_Vault_Graphify_ozkan` olarak sabitlendi; kural belgesinde eski adı kullanma.

Hazırlayan: Agent Luna @tozecosolutions
```

---

## EK-B — TÜR ŞABLONLARI (kaynak: `kurulum/vault_sablonlari/Tur/` · görev kopyası)

> Bölüm şablonları **EK-C'de**, sistem şablonları **EK-D'dedir** (bu dosya
> kendine yeterlidir); Bölüm şablonunun `alan:` alanı hedef yolu söyler.
> Tüm paket ASCII Türkçedir (özel harfler düz harfle: s/o/c/i/u/g) — v2 · 2026-12-21.

### B.1 SABLON_Vault.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: Vault dersi
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** Vault dersi · **Hazirlayan:** Agent Luna @tozecosolutions

# [Ders adi]

## Amac
[Ilk goruste anlasilsin]

## Kazanimlar
- [ ]

## Icerik
[Govde — koseli parantezli yer tutucular silinir]

## Uygulama / Odev
[ ]

## Kaynak
- Kaynak: [pdf/txt/docx] → islenmis: [yeni .md] · 0 hata kaniti: [ ]

## Kullanim Yeri (tek cumle)
[ ]

## Ilgili Dosyalar
- [[]]
## Dosya adi kurali (v2)
- Hedef ad: `Konu_Eylem_veya_Sonuc.md` (tur eki almaz)
- Genel: ASCII Turkce (s/o/c/i/u/g harfleri), bosluk yerine alt cizgi, cift alt cizgi yok,
  80 karakterden uzun ad yok, yeni/son/final/surm/tarih eki yok, sistemde benzersiz.
```

### B.2 SABLON_Skill.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: Skill
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** Skill · **Hazirlayan:** Agent Luna @tozecosolutions

# [Skill adi]

## Tetik
[Ne gelince bu skill cagrilir]

## Girdi
[ ]

## Adimlar
1. [ ]

## Cikti
[ ]

## Sinirlar / Yasaklar
[ ]

## Ilgili Dosyalar
- [[]]
## Dosya adi kurali (v2)
- Hedef ad: `Konu_Eylem_SKILL/` klasoru + icinde `skill.md`
- Genel: ASCII Turkce (s/o/c/i/u/g harfleri), bosluk yerine alt cizgi, cift alt cizgi yok,
  80 karakterden uzun ad yok, yeni/son/final/surm/tarih eki yok, sistemde benzersiz.
```

### B.3 SABLON_Prompt.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: Prompt
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** Prompt · **Hazirlayan:** Agent Luna @tozecosolutions

# [Prompt adi]

## Rol
[ ]

## Amac
[ ]

## Baglam
[ ]

## Gorev
[ ]

## Kisitlar
[ ]

## Cikti Formati
[ ]

## Ucretsiz Arac Notu
[Ucretli arac gecerse docs/obsidian.txt Bolum 18 kara listesinden ucretsiz karsiligi]

## Ilgili Dosyalar
- [[]]
## Dosya adi kurali (v2)
- Hedef ad: `Konu_Cikti_Prompt.md` (prompt basina klasor acilmaz)
- Genel: ASCII Turkce (s/o/c/i/u/g harfleri), bosluk yerine alt cizgi, cift alt cizgi yok,
  80 karakterden uzun ad yok, yeni/son/final/surm/tarih eki yok, sistemde benzersiz.
```

### B.4 SABLON_n8n.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: n8n sablonu
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** n8n sablonu · **Hazirlayan:** Agent Luna @tozecosolutions

# [Workflow adi]

## Tetik
[Webhook / schedule / Manuel]

## Dugumler
1. [ ]

## Girdi / Cikti
[ ]

## Guvenlik
[Sifre/token YAZILMAZ — yalniz degisken adi]

## Test
[ ]

## Ilgili Dosyalar
- [[]]
## Dosya adi kurali (v2)
- Hedef ad: `Tetikleyici_Is.md` + ayni adli `.json` (akisa basina klasor acilmaz)
- Genel: ASCII Turkce (s/o/c/i/u/g harfleri), bosluk yerine alt cizgi, cift alt cizgi yok,
  80 karakterden uzun ad yok, yeni/son/final/surm/tarih eki yok, sistemde benzersiz.
```

### B.5 SABLON_AlanRehberi.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: Alan rehberi
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** Alan rehberi · **Hazirlayan:** Agent Luna @tozecosolutions

# [Alan / Grup adi]

## Kapsam
[ ]

## Dosyalar (gercek baglanti)
- [[]] — [tek cumle kullanim yeri]

## Guncelleme
- Son: {{date}} · Hazirlayan: Agent Luna @tozecosolutions
## Dosya adi kurali (v2)
- Hedef ad: `00_AlanRehberi_Birim.md` / grup `00_AlanRehberi_Birim_GrupKisa.md`
- Genel: ASCII Turkce (s/o/c/i/u/g harfleri), bosluk yerine alt cizgi, cift alt cizgi yok,
  80 karakterden uzun ad yok, yeni/son/final/surm/tarih eki yok, sistemde benzersiz.
```


## EK-C — BÖLÜM ŞABLONLARI (kaynak: `kurulum/vault_sablonlari/Bolum/` · görev kopyası)

> Her Bolum sablonu 8 bolumun birine aittir; `alan:` alanı hedef yolu verir.

### C.1 SABLON_Bolum_00_Haftalik_Not_Defterleri.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
alan: 01_VAULT/00_Haftalik_Not_Defterleri
tur: Vault dersi | Skill | Prompt | n8n | Alan rehberi | Not
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

# 00_Haftalik_Not_Defterleri — [KISA ACIKLAYICI AD — Bolum 6]

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit
> **ALAN:** 01_VAULT/00_Haftalik_Not_Defterleri · **Tur:** [tur sec] · **Hazirlayan:** Agent Luna @tozecosolutions

## Amac
[Bu dosya ne ise yarar — ilk goruste anlasilsin]

## Icerik
[Gercek icerik buraya — koseli parantezli yer tutucular silinir (Bolum 7)]

## Bolum Alanlari
| Alan | Deger |
|---|---|
| Hafta | [YYYY-Www] |
| One cikanlar | [3-5 madde] |
| Kararlar | [alinan kararlar] |
| Bekleyenler | [acik isler] |

## Kaynak (Bolum 2 — DONUSTURULMUS KAYNAK)
- Kaynak: [pdf/txt/docx adi] → islenmis: [yeni .md adi] · 0 hata kaniti: [evet/hayir]
- (Kaynak Ikiz_Gereksiz_Bos_'a tasindiysa yazin; istisna: "kaynak dosyayi koru")

## Kullanim Yeri (tek cumle)
[Bu dosya nerede / ne zaman kullanilir]

## Ilgili Dosyalar (gercek baglanti)
- [[]]

## Durum & Onay
- [ ] Tur sablonu kontrolu (99_SABLONLAR/Tur)
- [ ] Bolum sablonu kontrolu (bu dosya)
- [ ] Yerlestirme onayi (ONAY-2 / V3 Bolum 15)
- [ ] Alan rehberine eklendi (Bolum 8 ADIM B)
```

### C.2 SABLON_Bolum_01_Icerik_Medya_Marka.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
alan: 01_VAULT/01_Icerik_Medya_Marka
tur: Vault dersi | Skill | Prompt | n8n | Alan rehberi | Not
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

# 01_Icerik_Medya_Marka — [KISA ACIKLAYICI AD — Bolum 6]

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit
> **ALAN:** 01_VAULT/01_Icerik_Medya_Marka · **Tur:** [tur sec] · **Hazirlayan:** Agent Luna @tozecosolutions

## Amac
[Bu dosya ne ise yarar — ilk goruste anlasilsin]

## Icerik
[Gercek icerik buraya — koseli parantezli yer tutucular silinir (Bolum 7)]

## Bolum Alanlari
| Alan | Deger |
|---|---|
| Icerik turu | [post/video/gorsel/blog] |
| Kanal/Platform | [Instagram/YouTube/web...] |
| Marka sesi | [HypeOrbit tonu] |
| CTA | [eylem cagrisi] |

## Kaynak (Bolum 2 — DONUSTURULMUS KAYNAK)
- Kaynak: [pdf/txt/docx adi] → islenmis: [yeni .md adi] · 0 hata kaniti: [evet/hayir]
- (Kaynak Ikiz_Gereksiz_Bos_'a tasindiysa yazin; istisna: "kaynak dosyayi koru")

## Kullanim Yeri (tek cumle)
[Bu dosya nerede / ne zaman kullanilir]

## Ilgili Dosyalar (gercek baglanti)
- [[]]

## Durum & Onay
- [ ] Tur sablonu kontrolu (99_SABLONLAR/Tur)
- [ ] Bolum sablonu kontrolu (bu dosya)
- [ ] Yerlestirme onayi (ONAY-2 / V3 Bolum 15)
- [ ] Alan rehberine eklendi (Bolum 8 ADIM B)
```

### C.3 SABLON_Bolum_02_Web_SEO_GEO_SaaS.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
alan: 01_VAULT/02_Web_SEO_GEO_SaaS
tur: Vault dersi | Skill | Prompt | n8n | Alan rehberi | Not
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

# 02_Web_SEO_GEO_SaaS — [KISA ACIKLAYICI AD — Bolum 6]

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit
> **ALAN:** 01_VAULT/02_Web_SEO_GEO_SaaS · **Tur:** [tur sec] · **Hazirlayan:** Agent Luna @tozecosolutions

## Amac
[Bu dosya ne ise yarar — ilk goruste anlasilsin]

## Icerik
[Gercek icerik buraya — koseli parantezli yer tutucular silinir (Bolum 7)]

## Bolum Alanlari
| Alan | Deger |
|---|---|
| URL | [https://...] |
| Hedef anahtar kelimeler | [kelime listesi] |
| SEO/GEO notu | [meta/sema/ai-ozet] |
| SaaS arac | [ucretsiz eslesen arac] |

## Kaynak (Bolum 2 — DONUSTURULMUS KAYNAK)
- Kaynak: [pdf/txt/docx adi] → islenmis: [yeni .md adi] · 0 hata kaniti: [evet/hayir]
- (Kaynak Ikiz_Gereksiz_Bos_'a tasindiysa yazin; istisna: "kaynak dosyayi koru")

## Kullanim Yeri (tek cumle)
[Bu dosya nerede / ne zaman kullanilir]

## Ilgili Dosyalar (gercek baglanti)
- [[]]

## Durum & Onay
- [ ] Tur sablonu kontrolu (99_SABLONLAR/Tur)
- [ ] Bolum sablonu kontrolu (bu dosya)
- [ ] Yerlestirme onayi (ONAY-2 / V3 Bolum 15)
- [ ] Alan rehberine eklendi (Bolum 8 ADIM B)
```

### C.4 SABLON_Bolum_03_Pazar_B2B_Eticaret_POD.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
alan: 01_VAULT/03_Pazar_B2B_Eticaret_POD
tur: Vault dersi | Skill | Prompt | n8n | Alan rehberi | Not
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

# 03_Pazar_B2B_Eticaret_POD — [KISA ACIKLAYICI AD — Bolum 6]

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit
> **ALAN:** 01_VAULT/03_Pazar_B2B_Eticaret_POD · **Tur:** [tur sec] · **Hazirlayan:** Agent Luna @tozecosolutions

## Amac
[Bu dosya ne ise yarar — ilk goruste anlasilsin]

## Icerik
[Gercek icerik buraya — koseli parantezli yer tutucular silinir (Bolum 7)]

## Bolum Alanlari
| Alan | Deger |
|---|---|
| Urun/Nis | [urun veya nis] |
| Hedef kitle | [kim] |
| Fiyat/not | [fiyat araligi / POD notu] |
| Rakip | [rakip 1-2] |

## Kaynak (Bolum 2 — DONUSTURULMUS KAYNAK)
- Kaynak: [pdf/txt/docx adi] → islenmis: [yeni .md adi] · 0 hata kaniti: [evet/hayir]
- (Kaynak Ikiz_Gereksiz_Bos_'a tasindiysa yazin; istisna: "kaynak dosyayi koru")

## Kullanim Yeri (tek cumle)
[Bu dosya nerede / ne zaman kullanilir]

## Ilgili Dosyalar (gercek baglanti)
- [[]]

## Durum & Onay
- [ ] Tur sablonu kontrolu (99_SABLONLAR/Tur)
- [ ] Bolum sablonu kontrolu (bu dosya)
- [ ] Yerlestirme onayi (ONAY-2 / V3 Bolum 15)
- [ ] Alan rehberine eklendi (Bolum 8 ADIM B)
```

### C.5 SABLON_Bolum_04_Istihbarat_Trend_Analiz.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
alan: 01_VAULT/04_Istihbarat_Trend_Analiz
tur: Vault dersi | Skill | Prompt | n8n | Alan rehberi | Not
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

# 04_Istihbarat_Trend_Analiz — [KISA ACIKLAYICI AD — Bolum 6]

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit
> **ALAN:** 01_VAULT/04_Istihbarat_Trend_Analiz · **Tur:** [tur sec] · **Hazirlayan:** Agent Luna @tozecosolutions

## Amac
[Bu dosya ne ise yarar — ilk goruste anlasilsin]

## Icerik
[Gercek icerik buraya — koseli parantezli yer tutucular silinir (Bolum 7)]

## Bolum Alanlari
| Alan | Deger |
|---|---|
| Kaynak | [site/rapor] |
| Tarih | [YYYY-MM-DD] |
| Trend ozeti | [1-2 cumle] |
| Guven skoru | [yuksek/orta/dusuk + gerekce] |

## Kaynak (Bolum 2 — DONUSTURULMUS KAYNAK)
- Kaynak: [pdf/txt/docx adi] → islenmis: [yeni .md adi] · 0 hata kaniti: [evet/hayir]
- (Kaynak Ikiz_Gereksiz_Bos_'a tasindiysa yazin; istisna: "kaynak dosyayi koru")

## Kullanim Yeri (tek cumle)
[Bu dosya nerede / ne zaman kullanilir]

## Ilgili Dosyalar (gercek baglanti)
- [[]]

## Durum & Onay
- [ ] Tur sablonu kontrolu (99_SABLONLAR/Tur)
- [ ] Bolum sablonu kontrolu (bu dosya)
- [ ] Yerlestirme onayi (ONAY-2 / V3 Bolum 15)
- [ ] Alan rehberine eklendi (Bolum 8 ADIM B)
```

### C.6 SABLON_Bolum_05_Yerel_GPU_Medya_Uretimi.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
alan: 01_VAULT/05_Yerel_GPU_Medya_Uretimi
tur: Vault dersi | Skill | Prompt | n8n | Alan rehberi | Not
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

# 05_Yerel_GPU_Medya_Uretimi — [KISA ACIKLAYICI AD — Bolum 6]

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit
> **ALAN:** 01_VAULT/05_Yerel_GPU_Medya_Uretimi · **Tur:** [tur sec] · **Hazirlayan:** Agent Luna @tozecosolutions

## Amac
[Bu dosya ne ise yarar — ilk goruste anlasilsin]

## Icerik
[Gercek icerik buraya — koseli parantezli yer tutucular silinir (Bolum 7)]

## Bolum Alanlari
| Alan | Deger |
|---|---|
| Model/Preset | [model adi + preset] |
| Parametreler | [adim/cozunurluk/seed - param_lock] |
| Cikti yolu | [06_MEDYA_VE_VERI/...] |
| Donanim | [GPU] |

## Kaynak (Bolum 2 — DONUSTURULMUS KAYNAK)
- Kaynak: [pdf/txt/docx adi] → islenmis: [yeni .md adi] · 0 hata kaniti: [evet/hayir]
- (Kaynak Ikiz_Gereksiz_Bos_'a tasindiysa yazin; istisna: "kaynak dosyayi koru")

## Kullanim Yeri (tek cumle)
[Bu dosya nerede / ne zaman kullanilir]

## Ilgili Dosyalar (gercek baglanti)
- [[]]

## Durum & Onay
- [ ] Tur sablonu kontrolu (99_SABLONLAR/Tur)
- [ ] Bolum sablonu kontrolu (bu dosya)
- [ ] Yerlestirme onayi (ONAY-2 / V3 Bolum 15)
- [ ] Alan rehberine eklendi (Bolum 8 ADIM B)
```

### C.7 SABLON_Bolum_06_Guvenlik_KPI_Sistem.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
alan: 01_VAULT/06_Guvenlik_KPI_Sistem
tur: Vault dersi | Skill | Prompt | n8n | Alan rehberi | Not
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

# 06_Guvenlik_KPI_Sistem — [KISA ACIKLAYICI AD — Bolum 6]

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit
> **ALAN:** 01_VAULT/06_Guvenlik_KPI_Sistem · **Tur:** [tur sec] · **Hazirlayan:** Agent Luna @tozecosolutions

## Amac
[Bu dosya ne ise yarar — ilk goruste anlasilsin]

## Icerik
[Gercek icerik buraya — koseli parantezli yer tutucular silinir (Bolum 7)]

## Bolum Alanlari
| Alan | Deger |
|---|---|
| KPI/Metrik | [olculen deger] |
| Esik | [hedef/sinir] |
| Kaynak veri | [nereden] |
| Alarm | [asilirsa ne olur] |

## Kaynak (Bolum 2 — DONUSTURULMUS KAYNAK)
- Kaynak: [pdf/txt/docx adi] → islenmis: [yeni .md adi] · 0 hata kaniti: [evet/hayir]
- (Kaynak Ikiz_Gereksiz_Bos_'a tasindiysa yazin; istisna: "kaynak dosyayi koru")

## Kullanim Yeri (tek cumle)
[Bu dosya nerede / ne zaman kullanilir]

## Ilgili Dosyalar (gercek baglanti)
- [[]]

## Durum & Onay
- [ ] Tur sablonu kontrolu (99_SABLONLAR/Tur)
- [ ] Bolum sablonu kontrolu (bu dosya)
- [ ] Yerlestirme onayi (ONAY-2 / V3 Bolum 15)
- [ ] Alan rehberine eklendi (Bolum 8 ADIM B)
```

### C.8 SABLON_Bolum_90_EGITIM.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
alan: 01_VAULT/90_EGITIM
tur: Vault dersi | Skill | Prompt | n8n | Alan rehberi | Not
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

# 90_EGITIM — [KISA ACIKLAYICI AD — Bolum 6]

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit
> **ALAN:** 01_VAULT/90_EGITIM · **Tur:** [tur sec] · **Hazirlayan:** Agent Luna @tozecosolutions

## Amac
[Bu dosya ne ise yarar — ilk goruste anlasilsin]

## Icerik
[Gercek icerik buraya — koseli parantezli yer tutucular silinir (Bolum 7)]

## Bolum Alanlari
| Alan | Deger |
|---|---|
| Ders seviyesi | [baslangic/orta/ileri] |
| Hedef kazanim | [ne ogrenilecek] |
| Sure | [dakika] |
| Odev | [uygulama] |

## Kaynak (Bolum 2 — DONUSTURULMUS KAYNAK)
- Kaynak: [pdf/txt/docx adi] → islenmis: [yeni .md adi] · 0 hata kaniti: [evet/hayir]
- (Kaynak Ikiz_Gereksiz_Bos_'a tasindiysa yazin; istisna: "kaynak dosyayi koru")

## Kullanim Yeri (tek cumle)
[Bu dosya nerede / ne zaman kullanilir]

## Ilgili Dosyalar (gercek baglanti)
- [[]]

## Durum & Onay
- [ ] Tur sablonu kontrolu (99_SABLONLAR/Tur)
- [ ] Bolum sablonu kontrolu (bu dosya)
- [ ] Yerlestirme onayi (ONAY-2 / V3 Bolum 15)
- [ ] Alan rehberine eklendi (Bolum 8 ADIM B)
```

---

## EK-D — SİSTEM ŞABLONLARI (kaynak: `kurulum/vault_sablonlari/Sistem/` · görev kopyası)

> 02/03/04/00 akışları bu şablonlarla kayıt tutar; **Silinecekler** tasıma raporudur (silme yok).

### D.1 SABLON_Posta_Kutusu.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: Posta Kutusu kaydi (02_MAILBOX_IN)
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** Posta Kutusu kaydi (02_MAILBOX_IN) · **Hazirlayan:** Agent Luna @tozecosolutions

# [Gelen dosya adi]

| Alan | Deger |
|---|---|
| Dosya | [ad + uzanti] |
| Tur | [pdf/docx/transkript/gorsel/...] |
| Kaynak | [nereden geldi] |
| Tek cumlelik ozet | [ ] |
| Hedef bolum tahmini | [01_.. 06_.. / 90_..] |
| Durum | Yeni → Isleniyor → Bitti |
| ONAY-1 (Hermes) | [ ] |

## Notlar
[ ]
```

### D.2 SABLON_Outbox_Ajan.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: Ajan Cikisi (03_OUTBOX_AJAN)
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** Ajan Cikisi (03_OUTBOX_AJAN) · **Hazirlayan:** Agent Luna @tozecosolutions

# [Gorev adi]

| Alan | Deger |
|---|---|
| Gorev | [ ] |
| Ajan | [opencode / diger] |
| Cikti dosyasi | [[]] |
| Durum | Taslak → Teslim |
| Teslim tarihi | {{date}} |

## Sonuc
[ ]
```

### D.3 SABLON_Onay.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: Onay Kaydi (04_INBOX_ONAY)
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** Onay Kaydi (04_INBOX_ONAY) · **Hazirlayan:** Agent Luna @tozecosolutions

# [Onay konusu]

| Alan | Deger |
|---|---|
| Isteyen | [broker/ajan] |
| Onay veren | Hermes / OZKAN |
| Onay turu | ONAY-1 (gecis) / ONAY-2 (yerlestirme) |
| Karar | Onaylandi / Reddedildi / Revizyon |
| Tarih | {{date}} |

## Gerekce
[ ]
```

### D.4 SABLON_Haftalik_Not_Defteri.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: Haftalik Not (00_Haftalik_Not_Defterleri)
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** Haftalik Not (00_Haftalik_Not_Defterleri) · **Hazirlayan:** Agent Luna @tozecosolutions

# Hafta {{date:GGGG-[W]WW}}

## One Cikanlar
- [ ]

## Kararlar
- [ ]

## Bekleyenler
- [ ]

## Ilgili Dosyalar
- [[]]
```

### D.5 SABLON_Silinecekler.md

```markdown
---
firma: TozEcoSolutions
marka: HypeOrbit
tur: Silinecekler kaydi
hazirlayan: Agent Luna @tozecosolutions
tarih: {{date}}
durum: Taslak
---

> **Firma:** TozEcoSolutions · **Marka:** HypeOrbit · **Tur:** Silinecekler kaydi · **Hazirlayan:** Agent Luna @tozecosolutions

# Silinecekler — tasinan dosyalar [tarih]

## Kural (v2)

Once **txt / md / html / docx** dosyalari incelenir; icerik gecerli **vault / skill /
prompt / n8n sablonuna uygun cevrilir** ve **ilgili klaseflere yerlestirilir**
(Tur + Bolum sablonlariyla). **Geriye kalan** her sey **silinmez**; calisma
klasefinin kokundeki **`Silinecekler/`** klasefine **TASINIR** (geri alinabilir).
Kapsam (geriye kalanlar): sablona uymayan gereksiz / ikiz / yarim / kirik / eksik
dosyalar (**txt / md / html / docx** dahil), eski projelere yol gosteren dosyalar,
eski proje kurulum/sistem dosyalari, mp3 benzeri ses, mp4 ve benzeri video, jpg ve
benzeri gorsel, isimize yaramayan tum dosyalar, ici bos klasefler, projede Obsidian'a
ait olmayan ve sadece su anki calisma klasefinda bulunan her sey.

Sira: **cevir-yerlestir → envanter → bu rapor → OZKAN tek onay → tasi → dogrula.**
Silme yok. Hedef yoksa olusturulur.

## Tasinanlar

| # | Dosya | Tur | Gerekce | Kaynak yol | Hedef (Silinecekler/) | Onay |
|---|-------|-----|---------|------------|----------------------|------|
| 1 |  |  |  |  |  |  |

## Ozet

- Toplam tasinan: N
- Ici bos klasor: N
- Medya (mp3/mp4/jpg): N
- Onay: [ ] OZKAN · tarih: [ ]
```

---

*Hazırlayan: Arena AI (OZKAN görevi) · 2026-12-21 · Kaynaklar: Salon.md v1.4 ·
`kurulum/vault_sablonlari/` (PR #34; **v2 ASCII + Silinecekler · 2026-12-21**) ·
folder_tree.json (panel) · A6-PROBE 18:46. · v1.1: Silinecekler kuralı (§2/§6) + EK-B ASCII kaynakla eşitlendi. · v1.2: EK-C (8 Bölüm) + EK-D (5 Sistem) gömüldü — **tek dosya kendine yeter.***
