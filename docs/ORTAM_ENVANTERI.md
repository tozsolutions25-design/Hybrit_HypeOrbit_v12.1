# ORTAM ENVANTERİ (Monster) — CANLI KAYIT

**Kural (2026-12-20, OZKAN):** Bu dosyaya HER önemli ortam bulgusu anında yazılır
(kurulum biçimi, yol, sürüm, kaynak). Unutma önlemidir; güncelleme daima PR ile.
Oturum hafızası sıkışsa bile bu dosya esastır.

## Uygulamalar — kurulum biçimleri
- **Hermes Desktop = MSIX paketi** (EXE kurulumu DEĞİL):
  `NousResearch.HermesBundled` → `C:\Program Files\WindowsApps\NousResearch.HermesBundled_2026.8478.2506.0_x64__e60prshbsznhj`
  (.msixbundle ile kuruldu · WindowsApps = OS yönetimi, taşınamaz → dokunma sınıfı)
  - App Execution Alias'ları: `hermes.exe`, `hermes-agent.exe`, `hermes-acp.exe` (WindowsApps)
  - Uygulama verisi: `C:\HYPEORBIT_System\hermes\` (desktop-user-data)
  - `HERMES_HOME = C:\HYPEORBIT_System\hermes-home` (User env · 2026-12-20 taşındı)
  - "Hermes Agent" prosesi MSIX içinden çalışır; masaüstü ↔ telefon bağlantısı Tailscale üzerindendir.
- **Tailscale = resmi Program Files kurulumu** `1.106.6` (dokunma sınıfı; giriş korunuyor).
  Eski `C:\HypeOrbit` kopyaları yedekte; `C:\HypeOrbit` 2026-12-20'de SİLİNDİ (VIOLATION=0).
- **Python = `C:\HYPEORBIT_System\tools\Python\python.exe` SÜRÜM 3.14.9** — kaynağı:
  Hermes'in gömülü python'u `hermes-home\tools\python-3.14.9+20261021-win32-x64\` (tam kurulum, venv+pip var).
  - venv: `tools\venv` → markitdown==0.1.10, faster-whisper==1.2.1 (IMPORT OK)
  - graphifyy==0.9.131 → `tools\Python\Scripts\graphify.exe` (PATH)
- **opencode** = `tools\npm-global\opencode.ps1`; `OPENCODE_CONFIG` + `XDG_*` → `C:\HYPEORBIT_System\config`
- **npm cache** = `C:\HYPEORBIT_System\cache\npm` (User npm config)
- **gh CLI** = KALDIRILDI (B2, 2026-12-20) — erişim `git` + web.
- **Araçlar (PATH OK):** Pandoc `tools\Pandoc` · Tesseract `tools\Tesseract-OCR` · FFmpeg `tools\FFmpeg\bin`

## Skills
- Dahili (opencode): `C:\HYPEORBIT_System\config\opencode\skills` → **546 dizin, alt klasörli yapı**
  (ör. `00_Ortak_Skills`, `hermes-imports` — SKILL.md'ler alt klasörlerde)
- Harici/shared: standartta geçen `skills_shared\vault-dosya-entegrasyonu\SKILL.md` (konumu kontrol edilecek)

## Obsidian / Vault
- ASIL VAULT = `D:\HYPEORBIT_Doc\01_VAULT` (geçici Desktop vault'u = arşiv, 2026-12-20 geri alındı)
- Şablon kökü = `99_SABLONLAR\` (Tur\ · Bolum\ · Sistem\) — NET KARAR 2026-12-20 (PR #34)
- Obsidian uygulaması = `AppData\Programs\Obsidian` (dokunma sınıfı)
- Core Templates ayarı: Settings → Templates → klasor = `99_SABLONLAR` (yapılacak)

## Panel / Servisler
- Monster panel: `next start -H 192.168.1.13 -p 8710` (2026-12-20 kontrolde kapalıydı)
- Politika: `VIOLATION=0` (2026-12-20) · Denetim: `tools\POLITIKA_TARAMA.ps1`
- Yedek: `C:\HYPEORBIT_System\_TASIMA_YEDEK\20261220_201759`

## Adli Kontrol (2026-12-21, A–I blokları — kanıtlı)
- **Panel AÇIK ve LAN-canlı**: `192.168.1.13:8710/api/health` → 200 `{"ok":true}`; `127.0.0.1` RED (sadece LAN bind) → A10.
- **skills_shared = 582 oge (dolu, saglikli)** · `config\opencode\skills` = **1640 junction → skills_shared (saglikli)** · `hermes-home\skills` = **559 GERCEK KOPYA (20.12 20:20 — A1 ile junction'a cevrilecek)** · `D:\...\HERMES\.agents\skills` = 601 gercek kopya (A2 `_shared` junction).
- **Eksik dosyalar**: `config\opencode\opencode.json` YOK (A3) · `folder_tree.json` YOK (A4) · `tools\.venv` YOK (A5) · vault `00_Ortak_Skills` YOK (A6 karar) · `99_SABLONLAR` Tur/Bolum/Sistem YOK (C1 SABLON KUR v2).
- **MCP 3 kayit saglikli**: ho-readonly-shared, ho-submit-mailbox, mcp-gsc (BEKLIYOR-ANAHTAR).
- **Hermes**: MSIX `NousResearch.HermesBundled 2026.8478.2506.0` · `HERMES_HOME=C:\HYPEORBIT_System\hermes-home` · surec KAPALI (B1: panel acilinca otomatik baslatilacak).
- **OpenCode**: PATH `tools\npm-global` OK · surec KAPALI · masaustu `OpenCode.lnk → powershell.exe`.
- **Izleme**: 17 zamanlanmis gorev (10 Ready; **HO-Broker + HO-InitKey Disabled → A8**) · `sentinel\alerts.log` son 18.12 (A9 tazelik) · `audit.jsonl` seq 268 zincir saglikli · `approval_6.json` 21.12 · **TOZ-GAMER 15 sn heartbeat**.
- **GAMER uretimi SIMULE**: `JOB-MXX5EAD1-HYW7.txt` = `SIMULATED_RENDER` (resim yok) → B12 gercek render baglantisi.
- **Zaman cizelgesi (kopma ani)**: 20.12 20:17–20:20 yedek/taşıma oturumuyla ayni dakikalarda `hermes-home\skills` olustu (kopya) + `skills_shared`'e 465 yazim → cift kopya burada dogdu.

## Adli Kontrol II (2026-12-21, 16:42–18:49 — A1..A10 kapanışları, kanıtlı)
- **A1 KAPANDI**: `hermes-home\skills` = **603 junction / 0 gerçek kopya** (yedek `_TASIMA_YEDEK\20261221_HERMES_SKILLS_YEDEK` 603 öğe duruyor) · `skills_shared` = **3094 dosya** (A1c 464+5 iade, A1f 81 doldur + 53 oluştur) · `00_Ortak` skill.md=True/True · **A1g**: opencode **+53 köprü** → **599/599 SKILL.md** = havuz (hermes 603/0). Log: `_KOPRU_20261221.log`. **SAPMA (1b, 22.12 01:10):** canlı = **574 dir = 559 junction + 15 gerçek** — 13 kategori (`apple … web-development`) **21.12 17:25:08-10**'da gerçek doğdu + `.hub`/`.locks` (20.12 20:19) → A1 "603/0" kaydı bayatladı; **inceleme açık** (içerik = gerçek kopya mı, köprü mü).
- **A3 KAPANDI**: `config\opencode\opencode.json` = 1371 bayt — `filesystem` sunucusu **silindi** (ölü `C:\Users\Revolution\...` yolları + kayıt dışı), `playwright` + `desktop-commander` = **disabled** (canlı registry'de yok), skills/model notları eklendi. Yedek: `_TASIMA_YEDEK\20261221_CONFIG_YEDEK`. Kanıt: `opencode v2.6.4` + `mcp list` (disabled). Provenans: dosya 21.12 17:34'te migrate oldu (içerik 14.12; F2'deki "YOK" sabah için geçerliydi). **NOT:** `service.json` yerel servis şifresi mask hatasıyla loga girdi (yerel/localhost; dilerse sıfırlanır). **1b:** TAM döküm A3 kaydıyla birebir — `filesystem`/`Revolution` eşleşmeleri yalnız `//filesystem-silindi` YORUM satırında (ölü yol notu) → KOMUT 1 FARK 3-4 **sahte, kapatıldı**.
- **A4 KAPANDI**: `folder_tree.json` 3 kopya = **md5 7848CC02…** (config · tools\config · panel klonu birebir aynı); eski `tools\config` kopyası (`E:\TOZ_Local` köklü) yedekte. Kökler: C:\HYPEORBIT_System / D:\HYPEORBIT_Doc / E:\LOCAL · dirs=72.
- **A5 KAPANDI**: `tools\.venv` kuruldu — markitdown==0.1.10 + faster-whisper==1.2.1, 38 paket, **IMPORT OK** (pip exit 0). **1b:** her iki venv tam — `tools\.venv` md=2/fw=2 + `tools\venv` (A1) md=2/fw=2 → KOMUT 1 FARK 7 **paste sahte, kapatıldı**.
- **A6 (vault gerçek yapısı)**: `01_VAULT` 12 üst = 8 bölüm + `00_Haftalik_Not_Defterleri` + `00_Ortak_Vault` + `99_SABLONLAR` + `ARSIV` + `.obsidian`. **V3 birim katmanı YOK** (Salon.md, 00_Ortak, 01_Vault, 02_Skill, 03_Prompt, 04_n8n — kökte hiçbiri yok; Salon.md vault kökünde de YOK). Karar: içerik tek dosya gelince (beklet).
- **A8 (kök neden kanıtlı)**: HO-Broker Disabled → action `C:\HypeOrbit\tools\config\starter.ps1` (**C:\HypeOrbit silindi** FINAL #3; LastRun 11.12) · HO-InitKey Disabled → action `D:\HypeOrbit\ops\initkey.ps1` (**17.12 taşındı**; LastResult=2). Buna karşılık broker CANLI: `broker_service\broker_gate.py+broker_policy.json` var, `approval_6` 21.12 00:34, audit BROKER_WRITE → **görevler eski mimarinin artığı**.
- **A9 KAPANDI (A9-2 probe, 21.12 22:46 — kök neden kanıtlı):** action = `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "D:\HypeOrbit\ops\sentinel.ps1"` · **`D:\HypeOrbit\` komple YOK** (A8 initkey ile aynı sınıf) · trigger `PT1H` (StartBoundary 10.12) → görev saatlik dönüyor (21:00 + 22:00 olayları: 100/102/129/107/200/201) ama betik bulunamıyor → **LastResult 4294770688 = 0xFFFD0000 (−196608; powershell `-File` "dosya yok" imzası)** → `sentinel_state.json` 12.15 20:14 ve `alerts.log` 12.18 02:08 **donuk** · **canlı tehdit:** `sentinel\kill_switch\toggle_stop.ps1` (519 B, 12.15 20:16) 7 gündür STOP/RECOVER **yazamıyor** · python pid 14128 = `deduplicate_vault-v2.py` (sentinel değil — bilgi) · Log: `A9_2_PROBE_v2_20261221.log` (v1 log korundu) · **A9-3 (21.12 23:02):** C:/D: köklerinde `sentinel.ps1` YOK, `sentinel_state` yazan ps1/py **0 eşleşme**, eski yollar (`D:\HypeOrbit`, `C:\HypeOrbit`, `E:\TOZ_Local`) hep False → seçenek (ii) kesin · **A9-FIX UYGULANDI (21.12 23:37, OZKAN onaylı):** yeni betik `C:\HYPEORBIT_System\sentinel\sentinel.ps1` (2973 B; state tazele + 3 sağlık kontrolü + 60 dk alert rate-limit) + action yeni yola (SYSTEM + PT1H korundu, XML doğrulandı) → **LastTaskResult=0** (4294770688→0) · state `updated_at 2026-12-21T20:37:27Z`, `last_run OK`, checks 3/3 OK · yedek+log: `_TASIMA_YEDEK\20261221_A9FIX` (HO-Sentinel_ESKI.xml + A9_FIX_UYGULAMA.log) · **A9 tam kapandı.** **1 saatlik doğrulama:** görev 22.12 01:00:01 koştu `LastResult=0`, state `2026-12-21T22:00:01Z` taze (PT1H çalışıyor) ✓
- **A10**: panel kaynakları kesin: `HypeOrbitPanel.lnk → wscript → tools\hypeorbit\HypeOrbitPanel.vbs` + **`HypeOrbitPanel.bat` içinde `192.168.1.13`** + görev `HypeOrbitDashboard` (Ready) + dinleyici `192.168.1.13:8710` pid 14368. Düzeltme = bat'ta `-H 0.0.0.0` + panel restart (**onay bekliyor**).
- **C1 notu**: `99_SABLONLAR` üst düzeyde VAR (önceki kayıtta YOKtu) — alt `Tur/Bolum/Sistem` içeriği teslimde doğrulanacak.
- **AI paketi**: `docs/AI_PAKET_VAULT_DUZENLEME_V1.md` — tek AI'a verilecek görev paketi (görev+emniyet+hedef yerleşim+v1.5 ekleri+envanter+Salon tam metni+Tur şablonları).
- **A11 / Şablon v2 KAPANDI (2026-12-21, PR #39 #40 #41 merged)**: `kurulum/vault_sablonlari/` v2 — 18/18 dosya **ASCII Türkçe** (grep temiz) · Bolum 8 dosya `Sablon_`→`SABLON_` öneki · Tur×5 "Dosya adı kuralı (v2)" (Salon v1.4 adları) · yeni `Sistem/SABLON_Silinecekler.md` · **docx + iki adımlı akış**: önce txt/md/html/docx şablona çevrilip ilgili klasörlere yerleştirilir, **geriye kalan** her şey `Silinecekler/`'e taşınır (rapor→tek onay→taşı, silme yok) · README v2 (isim + tür belirleme kriterleri: Akit→Çalıştır→Kopyala→Öğret).
- **AI paketi v1.2 KAPANDI (PR #41)**: `docs/AI_PAKET_VAULT_DUZENLEME_V1.md` = **1018 satır tek dosya, kendine yeter** — §1–§6 + EK-A (Salon v1.4) + EK-B (Tur×5) + **EK-C (Bolum×8)** + **EK-D (Sistem×5, Silinecekler dâhil)**; **18/18 kaynak dosyayla birebir doğrulandı** (hata 0). AI'a verilmeye hazır.
- **KOMUT 1b (22.12 01:10, kanıtlı):** folder_tree canlı md5 **7848CC02** = repo `41d045c4` ile **AYNI içerik** (yalnız LF/CRLF — A4 geçerli) · `git ls-files -v` bayrağı **H = normal** (assume-unchanged değil) ✓ · canlı klon `origin/main=462194c` = **fetch eksik** (main PR #45 ile `f7965e9` → `git fetch` + tekrar = senkron OK beklenir) · **AÇIK-a:** state `checks` dizisi 1 eleman görünüyor (kaynakta 3'lü literal) → 1b-c mini sorgu ile kapanacak (FAIL yakalama etkilenmiyor) · **AÇIK-b:** hermes 15 gerçek (yukarıda).
- **MOD KİLİT (22.12 02:42, TEST+KILIT):** kişisel OpenCode **AYAKTA** — T1 `-m hy4-flash-free` RC=0 + T2 flagsiz RC=0 (model yanıt "2") · `opencode.json`'a `model=opencode/hy4-flash-free` yazıldı (yedek `_TASIMA_YEDEK\20261222_OC_MODEL`) + **attrib +R** · kilit dosyası `core\MOD_KILIT_20261222.md` (+R) · Hermes MSIX `2026.8478.2506.0` Ok + başlatıldı · MCP `ho-readonly-shared=ACTIVE` · 3 masaüstü lnk VAR · panel görev Ready (**127.0.0.1 health=HATA beklenen** — bat `-H 192.168.1.13` bind (A10); tekrar LAN IP ile) · `NVIDIA_KEY` env VAR (**len=426 — doğrulanacak**) · `protected_zones` = 01_VAULT|skills_shared|mcp|core|broker|sentinel|models_router|logs (**`config` henüz yok — sema araştırılınca**) · opencode **v2.6.6** · panel→CEO→OpenCode otomasyonu = **B1+B2 sıradaki** · log: `logs\TEST_KILIT_20261222.log`.
- **FAZ3-A (22.12 03:40):** NVIDIA key **CANLI** (`/v1/models` = 33 model / 9 nemotron; User env 70 kr, `nvapi-`) · panel = **D: klon `Gemini_Carbon`** (bat: `cd /d ...Gemini_Carbon` · `.next` YOKSA build · 5 sn döngü restart · `-H 192.168.1.13` = A10) → **pull sonrası manuel `npm run build` şart** · `produceDraft`'a **gerçek NIM çağrısı** eklendi (rota `fast_cloud`; model `tier.model_id || nvidia/nemotron-3.5-lightning-30b-a3b` [S3 onaylı yedek]; HATA → şablon yedek, akış kırılmaz) · simülasyon kaynakları: produceDraft şablonu (FAZ3-A ile bitti) / `SIM-TOZ-GAMER` worker (**FAZ3-B açık**) / `runSandbox` .mjs (**FAZ3-C açık**).
- **FAZ3-A CANLI + 403 TEŞHİSİ (22.12 09:40):** PR #46 **MERGED** (`d54d99f`, 06:34Z; ilk merge denemesi koşulmamıştı — "up to date" + eski çıktı = bunun kanıtı) → canlıda `pull + build + restart` sonrası ilk GERÇEK emir beklenecek · **"Prompt Geliştir" = gerçek NIM çağrısı ama HTTP 403**: key ortamdan okunuyor (yoksa "ortam değişkeni yok" derdi), hata `masterprompt.ts` yalnız status kod gösteriyordu → **gövde artık UI'da** (`HTTP 403 | {body300}`) · `draftFromNim` sessiz `return null` yapıyordu → **artık her yol audit'e** (`NIM_DRAFT_FAIL`: status/model/body · config · no_key · timeout_45s · empty_content) · model_id `nvidia/nemotron-3.5-lightning-30b-a3b` (router_config V11, `requires_owner_approval_to_change`) → 403 asıl sebebi (model yetkisi mi / yanlış id mi) **sondaki gövde + /v1/models nemotron listesi** ile kesinleşecek · doğrulama: esbuild RC=0 + `tsc --noEmit` **0 hata** · **A10 kararı (OZKAN): aynı ev içi yeterli** → `-H 192.168.1.13` KALDI, LAN değişikliği YOK · gözlem: GPU emri kuyruksuz SIM-direct, metin emri kuyruklu → sim tasarımı, FAZ3-B'de netleşecek.
- **Kuyruk (sıradaki)**: ① A8 fix kararı (ölü görevler — öneri: kalıcı kapat+belgele) **OZKAN** ② ~~A9-2 + A9-fix~~ **KAPANDI (21.12 23:37: LastResult=0, state taze, 3/3 OK)** ③ A10 onayı (`-H 0.0.0.0` + restart — **OZKAN**) ④ A6 BEKLET (tek dosya entegrasyonu) ⑤ B1+B2 (otomatik proje modu) → B4 "2+2" → … → B13 → "SİSTEM CANLI" → C. · **yeni (1b):** hermes 15 gerçek kopya inceleme (21.12 17:25).
