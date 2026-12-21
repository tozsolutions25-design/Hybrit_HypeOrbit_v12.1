# DEVİR BELGESİ — Yeni Sohbet Açılışı (2026-12-21)

> **Neden bu dosya:** Yeni sohbet (new chat) açıldığında ajan bunu okuyacak ve
> eksiksiz, hatasız devam edecek. Bu dosya tek doğruluk kaynağıdır; eski sohbet
> belleğine güvenilmez.

---

## §0 YENİ SOHBETTE İLK ADIMLAR

1. Bu dosyayı oku → sonra `docs/ORTAM_ENVANTERI.md` → **"Adli Kontrol II (A1..A11 + kuyruk)"** bölümü.
2. Kuyruktaki **#1'den başla**: A9-2 probe komutunu OZKAN'a ver (aşağıda §3).
3. Kural: her adımda OZKAN onayı / OZKAN çalıştırması; sen hazırla → o çalıştır → sen analiz+kapat → envantere PR.

---

## §1 KİMLİK & DURUM (2026-12-21 sonu)

- **Repo (PRIVATE):** `tozsolutions25-design/Hybrit_HypeOrbit_v12.1`
- **Branch:** `arena/5cf2531f-hybrit-hypeorbit-v12-1` → **main'e PR ile** (asla push main'e).
- **Son PR:** #42–#44 **merged** (A11 · devir · A9-2) · **#45 AÇIK** (A9-FIX kapanışı — merge onayı OZKAN'da). Working tree temiz (untracked `docs/AGONS_TMP` = **DOKUNMA**).
- **PR geçmişi bugün:** #38 (AI paketi + Adli Kontrol II) · #39 (şablon v2 ASCII) · #40 (docx + iki adımlı akış) · #41 (AI paketi tek dosya: EK-C+EK-D gömülü) · #42 (A11 envanter).
- **Tarih:** bugün 2026-12-21.

## §2 TAMAMLANAN (özet — tekrar iş yapma)

- **A1 KAPANDI:** hermes skills 603 junction/0 kopya · skills_shared 3094 dosya · opencode 599/599 SKILL.md = havuz (hermes 603/0). Log `_KOPRU_20261221.log`.
- **A3 KAPANDI:** `opencode.json` 1371 bayt, filesystem silindi, playwright+desktop-commander disabled, FAZ2 geçerli.
- **A4 KAPANDI:** folder_tree.json 3 kopya = 7848CC02, 3102 bayt; kökler C:\HYPEORBIT_System / D:\HYPEORBIT_Doc / E:\LOCAL; dirs=72.
- **A5 KAPANDI:** `tools\.venv` (markitdown + faster-whisper, IMPORT OK).
- **A6-probe:** canlı `01_VAULT` 12 üst = 8 bölüm + 00_Haftalik + 00_Ortak_Vault + 99_SABLONLAR + ARSIV + .obsidian; **V3 birim katmanı YOK**; Salon.md kökte YOK → **Beklet (tek dosya entegrasyonu).**
- **A8 (kök neden KANITLI, karar bekliyor):** HO-Broker Disabled → action `C:\HypeOrbit\tools\config\starter.ps1` (C:\HypeOrbit silindi; LastRun 11.12; LastResult 267014) · HO-InitKey Disabled → `D:\HypeOrbit\ops\initkey.ps1` (17.12 taşındı; LastResult 2) · broker CANLI (broker_gate.py, approval_6 21.12 00:34, BROKER_WRITE) → **görevler eski mimari artığı.**
- **A9 KAPANDI (A9-2, 21.12 22:46):** kök neden kanıtlı — action `-File "D:\HypeOrbit\ops\sentinel.ps1"`, **D:\HypeOrbit = YOK**; PT1H saatlik tetik dönüyor ama betik yok → LastResult 4294770688 (0xFFFD0000 = −196608, -File dosya yok imzası); state 15.12 + alerts 18.12 donuk; **kill_switch\toggle_stop.ps1 7 gündür ölü (canlı tehdit, STOP/RECOVER çalışmıyor)**; python pid 14128 = deduplicate_vault-v2.py. **A9-FIX UYGULANDI (21.12 23:37, OZKAN onaylı):** A9-3 (23:02) = betik hiçbir yerde yok (0 eşleşme) → yeni betik `C:\HYPEORBIT_System\sentinel\sentinel.ps1` (2973 B) + action yeni yola (SYSTEM/PT1H korundu) → **LastTaskResult=0**, state 20:37:27Z taze, 3/3 OK; yedek+log `_TASIMA_YEDEK\20261221_A9FIX`. **A9 tam kapandı (22.12 01:00:01 görev koşusu Result=0 + state 22:00:01Z taze = saatlik doğrulama ✓).** Loglar: `A9_2_PROBE_v2_20261221.log` · `A9_3_ARAMA_20261221.log`.
- **A10 (fix hazır, onay bekliyor):** panel `HypeOrbitPanel.bat` içinde `192.168.1.13` + .vbs + görev HypeOrbitDashboard (Ready) + dinleyici 192.168.1.13:8710 pid 14368. FIX = bat'ta `-H 0.0.0.0` + restart.
- **Şablon paketi v2 KAPANDI (PR #39/#40):** `kurulum/vault_sablonlari/` — 18/18 dosya **ASCII Türkçe** (ş→s ö→o ç→c ı→i ü→u ğ→g; grep temiz) · Bolum 8 dosya `Sablon_`→`SABLON_` öneki · Tur×5 "Dosya adı kuralı (v2)" (Salon v1.4 adları) · yeni `Sistem/SABLON_Silinecekler.md` · **iki adımlı akış:** önce txt/md/html/docx şablona çevrilip ilgili klasörlere yerleştirilir → **geriye kalan** her şey `Silinecekler/`'e taşınır (rapor→tek onay→taşı; **silme yok**) · README v2 (isim kriterleri + tür belirleme: **Akit→Çalıştır→Kopyala→Öğret** + Silinecekler akışı + 00_Ortak ilişkisi).
- **AI paketi v1.2 KAPANDI (PR #41):** `docs/AI_PAKET_VAULT_DUZENLEME_V1.md` = **1018 satır TEK dosya, kendine yeter**: §1 görev (7 adım) · §2 emniyet (Silinecekler dâhil) · §3 hedef 8 bölüm · §4 v1.5 ek kural (4 madde) · §5 envanter 18:46 · §6 rapor formatı (ÖZET + Silinecekler: N) · EK-A Salon.md v1.4 (değiştirilmez) · EK-B Tur×5 · EK-C Bolum×8 · EK-D Sistem×5. **18/18 kaynakla birebir doğrulandı (hata 0).**
- **A11 KAPANDI (PR #42):** yukarıların tamamı envantere işlendi.

## §3 SIRADAKİ İŞLER (KUYRUK — sahipleriyle)

| # | İş | Ne bekliyor | Senin (yeni ajan) çıkaran işin |
|---|---|---|---|
| **1** | **A9 TAMAM (21.12 23:37)** — A9-2 kök neden + A9-3 (betik yok) + **fix uygulandı** (LastResult=0, state taze, 3/3 OK) | — | Kapanış PR'ı (açıldı) → sıradaki: **#2 A8** |
| **2** | **A8 uygulaması** — ölü görevleri kalıcı kapat + belgele | OZKAN **"evet"** kararı | Kapatma talimatı hazırla (log'lu, geri alınabilir) → o çalıştır → sen kaydet |
| **3** | **A10 fix** — bat'ta `-H 0.0.0.0` + panel restart | OZKAN **onayı** | Düzeltme + restart talimatı → kanıt → kapanış |
| **4** | **A6-B** — OZKAN'ın yarınki paketi gelince | Paket + 2 onay | AI paketi (§6) ile sınıflandırma raporu → ONAY → çevir-yerleştir + Silinecekler → doğrulama raporu |
| **5** | **SABLON KUR v2** — şablonların canlı `99_SABLONLAR`'a kurulumu (tek blok) | A6 ile aynı gün | Kurulum bloğu + doğrulama |
| **6** | **B1+B2** — panel açılınca otomatik proje modu + görevli ajanlar + sentinel/broker + OpenCode | A fazı kapanınca | Kod/plan → OZKAN onayıyla uygulama |
| **7** | **B4 → B13** — "2+2" testi → … → **"SİSTEM CANLI"** → C fazı | B1+B2 | Her adımda rapor + envanter PR |

**OZKAN'ın işi (yarın):** Obsidian'e konulacak, Graphify'ın yol gösterdiği ortak düzen — **eğitim vaultları + skill/prompt/n8n şablonları** → bu A6 tek dosya entegrasyonu olarak gelecek. **Beklet:** V3 birim katmanı bu paketle KURULMAZ (Salon §4.3 notu), dosyalar mevcut 8 bölüme yerleşir.

## §4 STANDING KURALLAR (kesin — ihlalde dur+bildir)

1. **Dil: Türkçe.** Çıktılarım komut değildir; uygulama her adımda **OZKAN** tarafından çalıştırılır. Tek admin PS bloğu, **ASCII + PS5.1**, log + `_TASIMA_YEDEK`, geri alınabilir.
2. **PR ile:** bulgu anında `docs/ORTAM_ENVANTERI.md` PR (unutma önlemi). Push yalnız kendi branch'e; main'e merge = `gh pr merge --merge`.
3. **%100 kanıt, tahmin yok;** bilinmeyen açıkça söylenir. Her iddia yol + sayı. ÖZ-BÜÇÜM yasak; basit anlatım; sahte/simülasyon itirafı.
4. **ASCII TÜRKÇE (şablon paketi):** içerik ve adlarda ö/ç/ı/ü/ğ/ş YOK → o/c/i/u/g/s. **EK-A Salon.md alıntıları DEĞİŞTİRİLMEZ** (Türkçe orijinal).
5. **Silinecekler akışı:** önce txt/md/html/docx **çevir-yerleştir** → geriye kalan (ikiz/yarım/kırık/eksik, eski proje yol/kurulum/sistem, mp3/mp4/jpg, boş klasör, Obsidian dışı her şey) → `Silinecekler/`'e **taşınır; silinmez** (rapor→tek onay→taşı→doğrula).
6. **Mutlak sınır (PR #32 §7.1 + OZKAN 21.12 kesinleştirme):** çalışma alanı **yalnız** `C:\HYPEORBIT_System` / `D:\HYPEORBIT_Doc` ve ALTlari. Bu ikisi dışında dosya/klasör/konumla ilgili ajanın **hiçbir işi, taraması, sorusu, raporu YOK** (masaüstü dahil — ör. masaüstü Obsidian vault'u kesin kapsam dışı, konusu bile açılmaz). Dışarı çıkmak = dur + bildir; dışarıdaki her şey OZKAN'ın kendi alanıdir.
7. **Kilitli alanlar:** Salon.md · 00_Ortak (varsa) · 99_SABLONLAR/ · .obsidian/ · kilitli şablonlar → fark görürsen **üzerine yazma, raporla**.
8. **A6/İsim:** `00_ortak` adında dosya AÇILMAZ (çakışma); yeni isim öner, karar OZKAN'da; `00_Ortak_Skills` adı kalır, yeri `02_Skill/` altı.
9. **B1 modeli ONAYLI ("kabulümdür"):** panel açılınca otomatik proje-modu + görevli ajanlar + sentinel/broker + OpenCode; kişisel mod = sınırsız internet OZKAN açınca. **B13 öncesi A+B tamamla.**
10. **Hermes:** MSIX `NousResearch.HermesBundled`. **Tailscale KALIYOR.** 4 varyasyon: CEO Hermes · proje OpenCode · kişisel Hermes · kişisel OpenCode.
11. **Tek kaynak:** `C:\HYPEORBIT_System` çalıştırılabilir, `D:\HYPEORBIT_Doc` doküman; skill runtime = `skills_shared`; iki gerçek kopya olmayacak (603+599 köprü 0 kopya).
12. **Mod zamanlaması:** proje modu otomatik = B1+B2'den sonra; kişisel mod asla otomatik; "2+2" testi = B4.

## §5 KİLİT DOSYALAR (yol → ne)

- `docs/AI_PAKET_VAULT_DUZENLEME_V1.md` → **AI'a verilecek tek dosya** (v1.2, 1018 satır) — A6-B'de AI bu dosyayı kullanır.
- `kurulum/vault_sablonlari/` → şablon kaynağı (Tur 5 · Bolum 8 · Sistem 6 · README v2); AI paketi = bunun aynası.
- `docs/ORTAM_ENVANTERI.md` → "Adli Kontrol II (A1..A11 + kuyruk)" = iş durumu kaydı.
- `docs/SISTEM_YAPISI_TAM.md` · `docs/DEVIR DOSYASI 2026-12-21…` → eski devirler (geçmiş).
- Salon.md v1.4 → AI paketi **EK-A**'da tam metin (kaynak: OZKAN uploads kopyası; canlı vault kökünde YOK).
- Log: `_KOPRU_20261221.log`. Canlı kanıt: `folder_tree.json` (7848CC02) · `opencode.json` (1371 bayt) · panel `tools\hypeorbit\HypeOrbitPanel.bat`.
- `C:\HYPEORBIT_System\core\MOD_KILIT_20261222.md` → **mod kilit kaydı (22.12, OZKAN onaylı, +R):** proje-içi = panel + CEO Hermes (tek orkestrator) + sınırlı internet; kişisel/proje-dışı = **okuma serbest** (skills_shared, 01_VAULT, mcp, tools, n8n şablonları, Obsidian Graphify), **bu kaynaklara yazma = onaysız YOK**, kendi alanı 99_PROJE_DISI serbest; `opencode.json` `model=opencode/hy4-flash-free` +R.

## §6 HATALAR/DERSLER (tekrarlanmasın)

- `"$f:"` ParserError → PowerShell sanal değişken sınırı → `${f}` yaz.
- Hassas anahtar değeri/loga maske: mask sızıntısı yaşandı (service.json) — tekrarlama.
- **Gömülü kopya senkronu:** EK-B'de "- - Hedef ad" hatası yaşadık → **her gömmeden sonra kaynakla birebir eşitlik doğrulaması yap.**
- A1g eşitlik satırı = ekleme SONRASI taze tarama.
- A9 probe'unu eksik yazdık → A9-2 gerekli; bu sefer betiği **tam** oku.
- A9-2 v1'de `.exe` adayı binary dökümü yapıp ekranı taşıdı → **probe adayları yalnız metin uzantısı; büyük çıktıyı loga yaz, konsola sınırlı özet; kopyalanabilir çıktı = kısa konsol.**
- Chat'ten uzun PS satırları kopyalanınca satır ortasından bölünüyor (else/parser hatası → **sahte FARK**) → **PS bloklarında satır kısa tut (~90 kr); çıktıyı logdan doğrula.**
- Metin dosyası md5'si satır sonuna göre değişir: aynı `folder_tree.json` Linux klonu **41d045c4** = Windows klonu **7848CC02** (LF vs CRLF) → **md5 karşılaştırmasında satır sonunu normalize et.**
- **Pano (clipboard) yanlış içerik getirebilir** (başka pencere/eski kopya; 21.12: dizin listesi parçaları yapıştı, blok hiç çalışmadı) → **yapıştırınca ilk satır kontrolü:** bloğun kendi baş işareti görünmeli (ör. `=== KOMUT ... BASLADI ===`); farklı satır gelirse `Ctrl+C` + bloktan **taze kopya**. Sağ tık yapıştırma PS konsolunda en güvenlisi.
- **Konsol bloklarında `}` ile `else`/`elseif` ASLA ayrı satır olmamalı → `}else{` satır içi** (`.ps1` dosyasında serbest, konsol yapıştırmada "else tanınmadı" — 22.12, 2 hata, zararsız: hata yollarıydı) · **panel health testi = LAN IP** (`192.168.1.13:8710`; `127.0.0.1` değil — bat `-H` bind, A10).
- Engelli ağlar: gyan.dev/apt/huggingface YOK; izinli: github(codeload/api), registry.npmjs, pypi, files.pythonhosted, python.org.

## §7 KABUL KRİTERLERİ

%100 kanıt (yol+sayı) · PS5.1 ASCII · Türkçe · PR ile · önce rapor → onay → sonra taşıma · her bulgu envantere PR · silme yok, taşıma var.

---

*Hazırlayan: Arena AI · 2026-12-21 · Son PR #42 (main). Yeni sohbet bu dosyadan devam eder.*
