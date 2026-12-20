# HYPEORBIT SISTEM DURUM BELGESI - 2026-12-20

Hazirlayan: Arena Agent (TozEcoSolutions) | Kaynak: PR #1-#26 git kaniti + Monster raporlari + sandbox tam test
Kanit commit: main = d028421 (PR #26) | Dal: arena/5cf2531f = 2a693d1 (main ile ayni icerik)

Bu belge D:\HYPEORBIT_Doc icine kopyalanabilir; repo kopyasi: docs/SISTEM_DURUM_2026-12-20.md

======================================================================
1. NEREDEYIZ (OZET)
======================================================================
- Proje FAZ1-5 kurulum + panel + onaylar + proje-disi OpenCode CLI asamasini
  tamamladi (PR #1 baz; #2-#26 hepsi MERGED). Acik PR yok.
- Panel: production build alindi, Monster'da http://192.168.1.13:8710 calisiyor
  (npx next start). "Dosya ekle" butonu (PR #24) artik build icinde.
- Kurulum zinciri: VAULT_ARAC_KUR.ps1 v4 main'de. Monster raporu:
  FFmpeg/Pandoc/Tesseract(+tur+eng)/Python=OK; tesseract Program Files orijinali
  elle silinmeli; Python venv tamiri basarisiz (asagida komut var).
- ASIL VAULT BULUNDU (v4 taramasi): D:\HYPEORBIT_Doc\01_VAULT (.obsidian var).
  Masaustu Obsidian_Vault_Graphify_ozkan = OZKAN'in GECICI arsiv/tarama alani.
- Sandbox (Arena Linux) : TUM sistem testi GECTI - 10/10 sanal test PASS
  (157 adim, 0 hata), tsc 0, eslint 0 hata, donusum zinciri tam, graphify kuruldu.
- Bu turda 3 GERCEK BUG bulundu ve duzeltildi (WRITE_ZONES, ASCII_ONLY,
  sim ONAY_SKILL sayaci) - hepsi main'e giriyor (bu belge ile birlikte PR).

======================================================================
2. NE YAPTIK - PR DEFTERI (kanit: gh pr list + git log --first-parent)
======================================================================
#1  CLOSED (baz)  FAZ1-5 kurulum + panel + onaylar + proje-disi OpenCode CLI (5/5 PASS)
#2  MERGED        Master Prompt motoru + sadelestirme + emir kaynak alani
#3  MERGED        NIM bos yanit retry + enable_thinking kapatma + hata detayi
#4  MERGED        vault EISDIR - walk symlink/junction duzeltmesi
#5  MERGED        walk taramasi junction/artik dizinlerden arindirildi
#6  MERGED        Posta Kutusu masaustu ikonu (PNG+ICO)
#7  MERGED        panelde gercek birim adlari + karantina karar butonlari
#8  MERGED        Temizle karantina kaydini listeden kaldirir
#9  MERGED        AGENTS V3 + proje-disi OpenCode kurallari
#10 MERGED        Ciktilar alani (onizleme) + ham medya endpointi + ortak dil kurali
#11 MERGED        Ortak Skill Kurulum Paketi V1
#12 MERGED        Skill Kurulum Paketi V2 (SEO + Video)
#13 MERGED        Agent Protokolleri V1 (Hermes + OpenCode)
#14 MERGED        Skill Paketleri Rev-2 + V3 (ucretli temizlik, ClawHub->GitHub)
#15 MERGED        V3 Rev-3 duzeltme notu
#16 MERGED        Vault Entegrasyon Standarti V1
#17 MERGED        Vault Entegrasyon Standarti Rev-2
#18 MERGED        V3 Rev-4 + Standart Rev-3 - gercek vault koku ve koku adi hizalama
#19 MERGED        obsidian.txt onayli + dogrudan tetik "obsidian icin isle"
#20 MERGED        Donusturulmus kaynak kurali - Standart Rev-5 + obsidian v1.2
#21 MERGED        Donusum arac zinciri - VAULT_ARAC_KUR.ps1 + obsidian v1.3 + Rev-6
#22 MERGED        Ucretli->ucretsiz esleme (Bolum 18) - obsidian v1.4 + Rev-7 + V3 Rev-6
#23 MERGED        2 MCP tescili + file-organizer-hypeorbit skill
#24 MERGED        Panel Yeni Emir dosya ekleme (drop fix) + script v2
#25 MERGED        VAULT_ARAC_KUR v3 - dizin politikasi zorunlu kurulum
#26 MERGED        VAULT_ARAC_KUR v4 - tasi/sil-yeniden-kur + vault taramasi

App (Gemini_Carbon) durumu: tsc --noEmit 0 hata, eslint 0 hata (3 uyari: <img>),
configcheck staticConsistency 25/25 (bu turda duzeltildi), 4 MCP sunucusu, 4 skill.

======================================================================
3. SISTEM MIMARISI VE TEKNIK YAPI
======================================================================
3.1 Repo yapisi
  Gemini_Carbon/          ANA PANEL (Next.js 16 App Router, Turbopack, TS)
    src/app/api/          health | ho/[action] | worker/[action]
    src/app/ui/           OperationsViews (Yeni Emir + drop), OutputsView, ...
    src/lib/ho/           tum is mantigi (asagida 3.3)
    setup/config/         config_master.json, folder_tree.json,
                          mcp_registry.json, registry_skills.json  (TOHUM = tek dogruluk)
    setup/skills/         core_skills (4 md, ASCII) + custom_skills
    runtime_sandbox/      sanal koku (test kanitlari; canli degil)
    deliverables/         kanit uretimleri
  Deep_seek/, [Chrome]_.../, MaxV99/, ...   eski ayna kopyalar (referans)
  docs/                   obsidian.txt v1.4 | VAULT_INTEGRASYON_STANDART V1 Rev-7
                          | AGENTS_HypeOrbit_Kural_Duzen_V3 Rev-6 | bu belge
  kurulum/                VAULT_ARAC_KUR.ps1 v4 | GAMER_KUR.ps1
  skills_shared/          skill+registry kopyasi (OpenCode/Hermes erisimi)

3.2 Ortamlar
  MONSTER  : Windows 11, PowerShell 7.7.1, panel = D:\HYPEORBIT_Doc\07_PROJELER\
             Hybrit_HypeOrbit_v12.1\Gemini_Carbon (production: npx next start
             -H 192.168.1.13 -p 8710), python 3.12.10 -> tools\Python
  TOZ-GAMER: ayri masaustu (E:\LOCAL); isleri Monster'dan planlanir;
             720p onay -> tam uretim akisi (V-TEST-03 ile kanitli)
  OPENCODE : proje-disi cwd = D:\HYPEORBIT_Doc\99_PROJE_DISI\OPENCODE
  SANDBOX  : Arena Linux; dev server :3000, postgres :5432 (app_db), LIVE_ROOTS=0
             -> sanal kokler Gemini_Carbon/runtime_sandbox altinda

3.3 Cekirdek moduller (src/lib/ho/)
  api (boot/ownerOk/workerOk) . audit (SHA-256 zinciri) . configcheck (statik 25 kontrol)
  decisions (tek giris: OUTPUT/HIGHRES/VAULT/SKILL/VAULT_BATCH/OPENCODE_PROMOTION)
  health (environmentAudit) . hermes (emir dagitimi) . inspect (guvenli okuma)
  masterprompt . notebooks (ajan defterleri) . opencode (ticket/sandbox/STOP)
  owner (onay kuyrugu) . paths (roots, treeCache, LIVE_ROOTS) . quarantine
  queue (kuyruk+modlar) . scheduler . secrets . sentinel (kill-switch)
  sim (10 test paketi) . sources (URL/dosya/kaynak) . state (dashboard)
  weekly (Cuma kapisi, Graphify, arsiv) . worker (GAMER endpointleri)

3.4 Veri akisi (onayli kanitli)
  Emir (panel/Yeni Emir + drop) -> sources/upload -> 02_MAILBOX_IN/projeler/<emir>
  -> Hermes dagitimi -> BIRIM taslagi 03_OUTBOX_AJAN
  -> 04_INBOX_ONAY (ONAY-1/ONAY-2, yalnizca OZKAN; HERMES onay veremez)
  -> Broker yazimi (onaysiz 07_PROJELER/01_VAULT RED: BROKER_REFUSED)
  -> SHA-256 + audit.jsonl zinciri + 08_ARSIV_KANIT kanit dosyasi + .sha256
  Medya: DRAFT_LOWRES -> param_lock -> onay -> FINAL_HIGHRES (iki kademe)
  GAMER: QUEUED -> READY_TO_START -> RUNNING -> DONE/FAILED/CANCELLED
  Haftalik: notlar -> Cuma ozeti -> ONAY_VAULT/ONAY_SKILL/ONAY_ORTAK/RED/
  OPENCODE_CAGIR -> 01_VAULT + skills_shared + Graphify graph.json guncel

3.5 Guvenlik kilitleri
  ownerOk (HYPEORBIT_OWNER_TOKEN) | workerOk | OWNER_ONLY | BROKER_REFUSED
  protected_zones / write_zones (configcheck ile dogrulanir) | KILL_SWITCH (sentinel)
  karantina + prompt-injection testi (V-TEST-04) | sifir sifinti (X-02)
  ucretli yok (Bolum 18 kara liste) | dil: OZKAN ile Turkce

3.6 Dizin politikasi (OZKAN kurali)
  Kurulum/klasor yalnizca: C:\HYPEORBIT_System  veya  D:\HYPEORBIT_Doc
  Kural 1: yanlis konum -> olmasi gereken yere TASI
  Kural 2: olmuyorsa SIL + guncel kurulumla YENIDEN KUR
  (Windows'un zorunlu kildigi Program Data / Start Menu kisayollari haric)

======================================================================
4. BU TURDA BULUNUP DUZELTILEN 3 BUG (sandbox tam testte)
======================================================================
B1 WRITE_ZONES (X-01): write_zones'daki 99_PROJE_DISI/HERMES ve
   99_PROJE_DISI/OPENCODE klasor agacinda YOKTU (07cc3ca'dan beri kirik).
   FIX: folder_tree.json dirs.DOC'a 99_PROJE_DISI + /HERMES + /OPENCODE eklendi.
B2 ASCII_ONLY (X-01): file-organizer-hypeorbit.md 238 ASCII-disi karakter
   iceriyordu (PR #23). FIX: dosya ASCII'ye cevrildi (icreik ayni, dil korundu).
B3 ONAY_SKILL (V-TEST-06): sim, registry'ye aday skill'i PUSH ediyor; PR #23 ile
   kayit sayisi 4 oldugu icin test "4 kayit" bekliyordu -> 5 oluyordu.
   FIX: sim.ts beklenti 4 -> 5 (4 kayitli + 1 onayli aday).
Not: decisions.ts'teki tek satirlik eslint-disable temizligi de bu PR'da commitlendi.

======================================================================
5. SANDBOX TAM TEST RAPORU (2026-12-20, hepsi bu makinede kostu)
======================================================================
A) SANAL SIMULASYON (POST /api/ho/sim-run): allPass = TRUE
   V-TEST-01 PASS 13/13 | V-TEST-02 PASS 15/15 | V-TEST-03 PASS 23/23
   V-TEST-04 PASS 14/14 | V-TEST-05 PASS 15/15 | V-TEST-06 PASS 16/16
   V-TEST-07 PASS 22/22 | X-01 PASS 25/25 | X-02 PASS 6/6 | X-03 PASS 4/4
   = 10/10 TEST, 157 adim, 0 [FAIL] | sure 1.5 sn | audit 256 kayit
   kanit SHA-256: bf11dcb5eb01012d01b1f41da48640dd4ca3953cdc5e36d02458a730ea1c2cb6
   (Not: rapor dosyasi runtime_sandbox icinde uretilir ve her kosuda yenilenir;
   repo'da 2026-12-13 tarihli PASS kaniti durur, demo seed'ler korunur.)
B) STATIK: tsc --noEmit 0 hata | eslint 0 hata (3 uyari: no-img-element, bilinen)
C) API (9 ucu canli dev uzerinden): /api/health {ok:true} (DB select 1),
   /api/ho/state, /env, /vault (HEALTHY), /outputs, /sim, /audit?verify=1,
   /graph (4 kontrol, 0 uyusmazlik), /sources?op=folders -> hepsi HTTP 200
D) DONUSUM ZINCIRI (v4 ile ayni araclarin Linux muadilleri):
   pandoc md->docx->md roundtrip icerik korundu OK
   markitdown docx OK | xlsx OK (openpyxl uretimi) | pdf OK (elle uretilen PDF)
   ffmpeg sesli mp4 uretimi OK + mp4->wav (transkript girisi) OK
   faster-whisper 1.2.1 + ctranslate2 4.9.4 import OK
   (model indirme = huggingface.co sandbox'ta ENGELLI; Monster'da internetle
    calisir - orada zaten 1.2.1 kurulu ve OK)
   tesseract = sandbox'a kurulamiyor (izinli kaynak yok); Monster'da v4 raporu
   OK (tesseract v5.4.0 + tur/eng tessdata)
E) GRAPHIFY: pip install graphifyy -> graphify 0.9.112 CLI calisiyor
   (lokal, Apache-2.0, ucretsiz; platform entegrasyonu: graphify install
    --platform opencode -> Monster'da adim 4)
F) DAYANIKLILIK (SOAK): 10 dakika (00:11-00:21 UTC) x 20 sn aralikla
   health+state+vault = 30 ornek x 3 uc = 90 canli istek
   SONUC: 30/30 OK, 0 hata, 0 zaman asimi -> GECTI

======================================================================
6. BILINEN HATALAR VE COZUM YOLLARI (Monster)
======================================================================
H1 Python venv tamiri basarisiz (v4 raporu: "yeniden kurulum basarisiz").
   Teşhis komutlari:
     Test-Path C:\HYPEORBIT_System\tools\Python\python.exe
     Get-ChildItem C:\HYPEORBIT_System\tools\Python | Select Name
     Get-MpThreatDetection | Where-Object Resources -like "*Python*"
   COZUM (gorunur kurulum + log):
     Invoke-WebRequest https://www.python.org/ftp/python/3.12.10/python-3.12.10-amd64.exe -OutFile C:\HYPEORBIT_System\tools\py312.exe
     Start-Process C:\HYPEORBIT_System\tools\py312.exe -ArgumentList '/passive','InstallAllUsers=1','TargetDir=C:\HYPEORBIT_System\tools\Python','PrependPath=1' -Wait
     & C:\HYPEORBIT_System\tools\Python\python.exe -c "import venv,ensurepip; print('OK')"
   Sonra: v4 scriptini tekrar calistir (venv + markitdown + faster-whisper kurulur).
   NOT: Defender karantinasi sebep olabilir (Get-MpThreatDetection bak).
H2 Tesseract orijinali silinemedi (v4 notu): "Orijinal KALDIRILAMADI"
   -> Remove-Item 'C:\Program Files\Tesseract-OCR' -Recurse -Force   (Yonetici PS)
H3 tools\ envanteri TOPLAM 3821.8 MB -> cogu onceden var olan _GAMER_PAKET
   klonu vs. Koku gore komut:
     Get-ChildItem C:\HYPEORBIT_System\tools -Directory | ForEach-Object { $s=(Get-ChildItem $_.FullName -Recurse -File -EA SilentlyContinue | Measure-Object Length -Sum).Sum; '{0,-30} {1,10:N1} MB' -f $_.Name,($s/1MB) }
   v4 artiklarin (zip/exe) hepsini siler ve byte byte raporlar.
H4 Panel build uyari (kod kirik DEGIL): src/lib/ho/health.ts fs.existsSync
   Turbopack "whole project tracing" uyari -> istenirse
   fs.existsSync(/*turbopackIgnore: true*/) ile susturulur.
H5 Google Fonts erisilemez -> fallback font (kozmetik).
H6 "GET / -> HTTP 200" satirlari KOMUT DEGIL, sandbox test sonucuydu;
   Windows'ta karsiligi:
     (Invoke-WebRequest http://192.168.1.13:8710/api/health -UseBasicParsing).Content
H7 gh CLI politik disi ve gerekmez (git show origin/main:<yol> dogrulandi):
     winget uninstall GitHub.cli --disable-interactivity
     Remove-Item -Recurse -Force $env:LOCALAPPDATA\gh
H8 Obsidian AppData'da (politik disi gorunuyor): tasima otomatik guncelleme
   bozabilir -> KARAR OZKAN'a.

======================================================================
7. SIRADAKI ISLER (SIRA ILE)
======================================================================
1. [MONSTER] Python tamir (H1 komutlari) -> v4 script tekrar -> venv+markitdown
   +faster-whisper OK raporu
2. [MONSTER] Tesseract orijinal sil (H2) + panel "Dosya ekle" gorsel dogrulama
3. [OZKAN] Asil vault teyidi: D:\HYPEORBIT_Doc\01_VAULT mu? (v4 taramasi
   ayni seyleri gosterdi) -> cevap gelince docs V3 Rev-8 + Standart Rev-8:
   - koku adi/ycolu 01_VAULT olacak, Masaustu arsivi "gecici" isaretlenecek
4. [MONSTER] graphify platform entegrasyonu: graphify install --platform opencode
   + ilk /graphify . denemesi (onayli)
5. [BIRLIKTE] ILK GERCEK DOSYA TESTI: dosya + "obsidian icin isle" ->
   Bolum 12 (8 bolum) + Bolum 15 ONAY-1/ONAY-2 -> GAMER + V4
6. [GAMER] _GAMER_PAKET guncelleme + 720p onay -> tam uretim akisi
7. ACIK KARARLAR (OZKAN): graphify-mcp GEREKMEZ onerisi (hosted/OAuth/disari
   veri) | gh silme | Obsidian tasma | mcp_registry'ye graphify eklentisi
   (degisiklik onay ister)

======================================================================
8. KILITLI KARARLAR (degismez, ozet)
======================================================================
- Dizin politikasi (yukari 3.6) | Ucretli araclar YOK (Bolum 18)
- Kesin tetik: dosya + "obsidian icin isle" -> 8 bolum + Bolum 12 protokolu
- Vault kilitleri: 01_VAULT (teyit bekleniyor), disina cikma yok, kopyalama yok,
  1->8 sirasi, bolum sonu rapor + 0 hata
- Repo PRIVATE; teslim = gh api / klon / metin (raw 404)
- AGENTS.md'ye entegrasyon yazilmez; tanimlama = skill pointer + gorev dosyasi
  + docs/OPENCODE_AGENTS.md madde 8
- Dil: OZKAN ile Turkce; .ps1 ve skill dosyalari ASCII; uydurma YASAK

======================================================================
EK-A. POLITIKA DENETIMI - MONSTER (2026-12-20, kalan islere gecmeden once)
======================================================================
KAPSAM: C:\HYPEORBIT_System ve D:\HYPEORBIT_Doc DISINDA her sey arastirildi
(kaynak: v4 raporu, SKILL_KURULUM_SIRA_V3 Rev-3, PRECHECK bolum 14, repo taramasi,
graphify readme). Cihaz uzerinde tam sayim icin TARAMA SCRIPTI hazir (asagida).

A) DÜZELTILMIS / TEMIZLANMIS (kanitli) ................................ OK
   A1 Python AppData -> C:\HYPEORBIT_System\tools\Python (v3 tasma, v4 raporu
      [POLITIK UYUMLU])  |  A2 FFmpeg/Pandoc/Tesseract -> tools alti (v4 OK)
   A3 C:\Python315 silindi (v3)  |  A4 LOCALAPPDATA\VAULT_ARAC_KUR.ps1 silindi
   A5 pip cache yonlendirmesi PIP_CACHE_DIR=tools\pip-cache (v3/v4 env)
   A6 C:\AI ve D:\HypeOrbit 17.12.2026'da tasinmis (Rev-3 kaydi, PRECHECK YOK)

B) AKTIF IHLALLER (henüz düzeltilmedi) ..................................
   B1 C:\HypeOrbit\hermes-home  [VIOLATION]  HERMES_HOME burada (Rev-3 gercek
      dizin). KARAR: C:\HYPEORBIT_System\hermes-home'a TASI + HERMES_HOME +
      skills junction hedef listesi guncelle -> RISKLI/KATMANLI = OZKAN ONAYI
   B2 C:\Program Files\GitHub CLI + %LOCALAPPDATA%\gh  [VIOLATION]
      KARAR (kesin): SIL - gh gerekmez, git show origin/main:<yol> dogrulandi
   B3 C:\Program Files\Tesseract-OCR orijinal  [VIOLATION]
      KARAR (kesin): SIL - tools kopyasi calisiyor (v4), elle Remove-Item
   B4 HF_HOME tanimsiz  [ONLEYICI IHLAL] - ilk whisper model indirmesi
      %USERPROFILE%\.cache\huggingface olusturur. KARAR (kesin): user env
      HF_HOME=C:\HYPEORBIT_System\tools\hf-cache ONCEDEN ayarla
   B5 Eski pip cache %LocalAppData%\pip (v2 donemi)  [VIOLATION]
      KARAR (kesin): SIL (yeni yonlendirme zaten var)
   B6 npm cache varsayilani %LocalAppData%\npm-cache  [VIOLATION]
      KARAR (kesin): npm config set cache C:\HYPEORBIT_System\tools\npm-cache
   B7 opencode CLI konumu BILINMIYOR  [TARAMA] - npm global ise AppData'ya
      dusmus olur; tarayici tespit edecek -> prefix tools\npm-global'a tasinir
   B8 Masaustu Obsidian_Vault_Graphify_ozkan  [KARAR]
      OZKAN: gecici arsiv, is bitince sisteme -> tasinacak (kayit altinda)
   B9 Obsidian %LocalAppData%\Programs\Obsidian  [KARAR]
      iki secenek: (a) tools'a tasin (Squirrel guncelleme riski olabilir),
      (b) istisna say + gerekce. ONERIM: once (a) denenecek, olmazsa (b)
   B10 Masaustu Posta Kutusu .lnk  [KARAR/KUCUK] - klasor degil dosya (kural
      metni klasor diyor); hedef D:/izinli ise KISAYOL KALABILIR

C) ISTISNALAR (Windows zorunlu) .........................................
   C1 C:\ProgramData\...\Start Menu (InstallAllUsers kisayollari)
   C2 %TEMP% indirmeleri | WindowsApps | Common Files | WinGet altyapisi
   C3 PATH-MACHINE ucuncu taraf girdileri (git/node vb.) -> KARAR sinifi

D) ONCEDEN VAR / PROJE ILE ILGISIZ (PRECHECK bolum 14 listesi; silme bizden
   degil, karar OZKAN'in): C:\Users\agents, C:\Users\hobroker,
   Documents\{apk,ChatGPT,Codex,Ozel Office Sablonlari,PowerShell},
   C:\Program Files (x86)\MSBuild, C:\Program Files\Perplexity

E) TAM SAYIM KOMUTU (Monster, salt okunur - hicbir sey silmez):
   git -C D:\HYPEORBIT_Doc\07_PROJELER\Hybrit_HypeOrbit_v12.1 pull
   git -C D:\HYPEORBIT_Doc\07_PROJELER\Hybrit_HypeOrbit_v12.1 show origin/main:kurulum/POLITIKA_TARAMA.ps1 | Out-File -Encoding utf8 C:\HYPEORBIT_System\tools\POLITIKA_TARAMA.ps1
   powershell -NoProfile -ExecutionPolicy Bypass -File C:\HYPEORBIT_System\tools\POLITIKA_TARAMA.ps1
   -> RAPOR: C:\HYPEORBIT_System\tools\POLITIKA_TARAMA_RAPORU.txt
   (arac konumlari, Program Files, AppData, USERPROFILE, masaustu klasorleri,
    D:\ koku, ENV+PATH, artiklar; VIOLATION/KARAR/ISTISNA siniflariyla)

F) KARAR OZETI: B2 B3 B4 B5 B6 = KESIN UYGULANACAK (net kanit, risk yok).
   B1 B8 B9 B10 + D grubu = OZKAN ONAYI/TERCIHI. Tarama raporu gelince
   uygulama adimlari siralanir; ardindan Kalan Isler (Bolum 7) GECER.
