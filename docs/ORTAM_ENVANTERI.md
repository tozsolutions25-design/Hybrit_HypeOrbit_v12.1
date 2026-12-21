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
