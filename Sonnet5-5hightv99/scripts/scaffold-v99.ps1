<#
  HypeOrbit_V99 klasor iskeleti (Windows PowerShell 5.1+ / PowerShell 7)
  Kullanim:  powershell -ExecutionPolicy Bypass -File .\scripts\scaffold-v99.ps1 -Root C:\HypeOrbit_V99
  - Var olan dosyalarin ustune YAZMAZ, hicbir sey SILMEZ.
  - .env, token veya gizli bilgi yazmaz.
  - Tum adlar Turkce ASCII, en fazla 80 karakter.
#>
param(
  [string]$Root = (Join-Path (Get-Location) "HypeOrbit_V99")
)

$ErrorActionPreference = "Stop"
$week = 1

$units = @(
  @{ No = "01"; Note = "01_Icerik_Medya_Marka_Haftalik_Not.md"; Cluster = "01_KUME_ICERIK_MEDYA_MARKA"; Title = "Dijital Icerik, Medya ve Marka Studyosu" },
  @{ No = "02"; Note = "02_Web_SEO_SaaS_Haftalik_Not.md"; Cluster = "02_KUME_WEB_SEO_SAAS"; Title = "Web, SEO ve SaaS Muhendislik Merkezi" },
  @{ No = "03"; Note = "03_Ticaret_Pazarlama_Buyume_Haftalik_Not.md"; Cluster = "03_KUME_TICARET_PAZARLAMA_BUYUME"; Title = "Ticaret, Pazarlama ve Buyume Operasyonlari" },
  @{ No = "04"; Note = "04_Yerel_AI_GPU_Haftalik_Not.md"; Cluster = "04_KUME_YEREL_AI_GPU"; Title = "Yerel AI Altyapisi ve GPU Uretim Ussu" },
  @{ No = "05"; Note = "05_Guvenlik_Teknik_Sentinel_Haftalik_Not.md"; Cluster = "05_KUME_GUVENLIK_TEKNIK_SENTINEL"; Title = "Guvenlik, Teknik Operasyon ve Sentinel" }
)

function New-DirSafe([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) { New-Item -ItemType Directory -Path $Path | Out-Null }
}

function New-FileSafe([string]$Path, [string]$Content) {
  if (Test-Path -LiteralPath $Path) { Write-Host "ATLANDI (var): $Path"; return }
  New-DirSafe (Split-Path -Parent $Path)
  Set-Content -LiteralPath $Path -Value $Content -Encoding UTF8
  Write-Host "OLUSTU: $Path"
}

# Klasorler
$dirs = @(
  "01_Vault\00_Haftalik_Not_Defterleri",
  "01_Vault\ARSIV\V99_Hafta_01",
  "01_Vault\03_KUME_TICARET_PAZARLAMA_BUYUME\Gelen_Is_Ve_Talep_Kayitlari",
  "01_Vault\03_KUME_TICARET_PAZARLAMA_BUYUME\Musteri_Ve_Hesap_Kayitlari",
  "01_Vault\03_KUME_TICARET_PAZARLAMA_BUYUME\Proje_Ve_Teslim_Kanitlari",
  "02_SKILL", "03_STATE", "04_LOGS", "05_AUDIT", "06_BACKUPS_BAK"
)
foreach ($u in $units) { $dirs += ("01_Vault\" + $u.Cluster) }
foreach ($d in $dirs) { New-DirSafe (Join-Path $Root $d) }

# Haftalik defterler
foreach ($u in $units) {
  if ($u.No -eq "05") {
    $body = @"
# Birim 05 - Guvenlik / Teknik Operasyon / Sentinel - Haftalik Not - HypeOrbit_V99
Firma: TozEcoSolutions
Dijital marka: HypeOrbit_V99
Hazirlayan: Birim 05 Ajani
Birim: 05_Guvenlik_Teknik_Sentinel
Hafta: Hafta $week
Durum: ACIK

## Bu Hafta Ne Korudum / Ne Tamir Ettim?

## Durdurdugum Isler (Sentinel / Broker)

## Ariza Kontrol / Giderme

## Vault Adayi (Sadece duzen / guvenlik dersi olanlar)

## Cuma Icin HERMES'e Sorulacaklar
- [ ] OpenCode cagrilsin mi? - Sadece OZKAN karar verir
"@
  } else {
    $body = @"
# $($u.Title) - Haftalik Not Defteri - HypeOrbit_V99
Firma: TozEcoSolutions
Dijital marka: HypeOrbit_V99
Hazirlayan: $($u.Title) Ajani
Birim: $($u.Cluster -replace '_KUME','')
Hafta: Hafta $week
Durum: ACIK

## Bu Hafta Ne Yaptim? (Kanitli)

## Onemli Saydigim Durumlar (Vault Adayi)

## Hata / Yanlis / Suphe

## Cuma Icin HERMES'e Sorulacaklar
"@
  }
  New-FileSafe (Join-Path $Root ("01_Vault\00_Haftalik_Not_Defterleri\" + $u.Note)) $body

  $tpl = @"
# [Konu Basligi]
Firma: TozEcoSolutions
Dijital marka: HypeOrbit_V99
Hazirlayan: Agent Luna
Birim: $($u.No)
Onay: HERMES On Onayi + OZKAN Final Onayi - [Tarih]
Kaynak Not: [Haftalik Not Defteri - Hafta + Madde No]

## Konu / Amac / Hedef
## Ozet
## Ders
## Uygulama / Ornek
## Kontrol Listesi
- [ ] Konuyu kendi cumlenle anlatabiliyorum
- [ ] Ornek uygulamayi yaptim
- [ ] Vaultu tekrar kullanilabilir hale getirdim

## Kaynaklar
- [[Ilgili Vault Adi]]
"@
  if ($u.No -ne "03") {
    New-FileSafe (Join-Path $Root ("01_Vault\" + $u.Cluster + "\_Sablon_Vault_Birim_" + $u.No + "_V99.md")) $tpl
  }
}

$c3 = "01_Vault\03_KUME_TICARET_PAZARLAMA_BUYUME\"
New-FileSafe (Join-Path $Root ($c3 + "Gelen_Is_Ve_Talep_Kayitlari\_Sablon_Gelen_Is_Kaydi_V99.md")) "# [Gelen Is Basligi]`nBirim: 03`nDurum: YENI`n`n## Talep`n## Kapsam`n## Onay / Durum`n"
New-FileSafe (Join-Path $Root ($c3 + "Musteri_Ve_Hesap_Kayitlari\_Sablon_Musteri_Hesap_Kaydi_V99.md")) "# [Musteri]`nBirim: 03`n`n## Profil`n## Iletisim / Teklif Gecmisi (dis iletisim A2 onayli)`n## Aktif / Tamamlanan Isler`n"
New-FileSafe (Join-Path $Root ($c3 + "Proje_Ve_Teslim_Kanitlari\_Sablon_Proje_Teslim_Kaniti_V99.md")) "# [Proje]`nBirim: 03`n`n## Gorev Kirilimi`n## Birim Ciktilari`n## Test / Guvenlik Kanitlari`n## Teslim Kaydi`n"

New-FileSafe (Join-Path $Root "01_Vault\00_Haftalik_Not_Defterleri\00_Cuma_Toplanti_V99.md") "# Cuma Toplantisi - V99`n`n## 1. Kapi - HERMES On Onayi`n## 2. Kapi - OZKAN Final Onayi`n## 3. Kontrol - BIRIM-05 Teknik Kontrol`n## Sifirlama Dogrulamasi`n- [ ] 5 defter arsivde mi?`n- [ ] 5 yeni bos defter acildi mi?`n- [ ] Onayli - Islenen = 0 mi?`n- [ ] Onaysizlar Vault'a gitmedi mi?`n- [ ] Birim 05'in durdurdugu isler Vault'a gitmedi mi?`n"

# Skill iskeletleri
$skills = @("Icerik_Medya_Marka_Uretimi_SKILL","Web_SEO_SaaS_Gelistirme_SKILL","Ticaret_Analiz_Ve_Musteri_Kaydi_SKILL","Yerel_GPU_Medya_Isleme_SKILL","Guvenlik_Sentinel_Ve_Denetim_SKILL")
foreach ($s in $skills) {
  New-FileSafe (Join-Path $Root ("02_SKILL\$s\skill.md")) "name: $s`n# $s`n"
  New-FileSafe (Join-Path $Root ("02_SKILL\$s\README.md")) "# $s`nKullanim ve sinirlar burada tanimlanir.`n"
}

# State / log / audit
New-FileSafe (Join-Path $Root "03_STATE\gorev_durumlari.json") "{}"
New-FileSafe (Join-Path $Root "03_STATE\onay_kapilari_a2.json") "{}"
New-FileSafe (Join-Path $Root "03_STATE\hafta_sayaci_v99.json") ('{ "current": ' + $week + ' }')
foreach ($f in "hermes_koordinasyon.log","birim_05_sentinel.log","broker_karar.log") { New-FileSafe (Join-Path $Root "04_LOGS\$f") "" }
foreach ($f in "hafta_kapanis_dogrulamalari.log","a2_onay_gecmisi.log","ariza_kok_neden_kayitlari.log") { New-FileSafe (Join-Path $Root "05_AUDIT\$f") "" }
New-FileSafe (Join-Path $Root "06_BACKUPS_BAK\README_BAK_KURALI.md") "# .bak Kurali`nKritik dosya/ayar degisikliginden once .bak alinir (BIRIM-05).`n.env, token ve gizli anahtar dosyalari yedeklenmez ve hicbir dosyaya yazilmaz.`nAd bicimi: YYYYMMDDHHMMSS_<dosya_adi>.bak ; butunluk SHA-256 ile dogrulanir.`n"

Write-Host "`nTamamlandi: $Root"
Write-Host "Uygulama icin .env dosyasina HYPEORBIT_ROOT=$Root ekleyin (parola/token YAZMAYIN)."
