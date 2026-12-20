# MONSTER GERCEK ORTAM KESIF KOMUTLARI (Politika Denetimi)

Tarih: 2026-12-20 | Kapsam: SALT OKUNUR kesif - hicbir silme/taima/kopyalama YOK.
Hedef: iki izinli kok (C:\HYPEORBIT_System, D:\HYPEORBIT_Doc) disini gercek
cihazda tespit etmek; sonuca OZKAN + Agent BIRLIKTE karar verecek.

Kullanim: Yonetici PowerShell penceresine ADIMLARI SIRA ILE yapistirin.
Her adimin ciktisini (ozellikle ADIM 4 ve ADIM 5) agent'a iletin.

------------------------------------------------------------
ADIM 0 - Yonetici dogrulama (beklenen: True)
------------------------------------------------------------
([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

------------------------------------------------------------
ADIM 1 - Repo guncelle + main hash (beklenen: 5c4b5b7 veya daha yeni)
------------------------------------------------------------
$repo = 'D:\HYPEORBIT_Doc\07_PROJELER\Hybrit_HypeOrbit_v12.1'
git -C $repo pull
git -C $repo rev-parse --short origin/main

------------------------------------------------------------
ADIM 2 - Tarayiciyi main'den cikar + SALT OKUNUR KANIT
(beklenen cikti: TEK satir = 193:Set-Content ... rapor dosyasi; baska hicbir
 degistirici komut satiri CIKMAZ)
------------------------------------------------------------
git -C $repo show origin/main:kurulum/POLITIKA_TARAMA.ps1 | Out-File -Encoding utf8 C:\HYPEORBIT_System\tools\POLITIKA_TARAMA.ps1
Select-String -Path C:\HYPEORBIT_System\tools\POLITIKA_TARAMA.ps1 -Pattern 'Remove-Item|Move-Item|Copy-Item|New-Item|Set-EnvironmentVariable|Start-Process|Set-Content' | ForEach-Object { $_.LineNumber.ToString() + ': ' + $_.Line.Trim() }

------------------------------------------------------------
ADIM 3 - KESIFI CALISTIR (birkace saniye surer; okur, raporlar, silmez)
------------------------------------------------------------
powershell -NoProfile -ExecutionPolicy Bypass -File C:\HYPEORBIT_System\tools\POLITIKA_TARAMA.ps1

------------------------------------------------------------
ADIM 4 - RAPORUN TAMAMINI GOSTER (bu ciktiyi agent'a gonderin)
------------------------------------------------------------
Get-Content -Raw C:\HYPEORBIT_System\tools\POLITIKA_TARAMA_RAPORU.txt

------------------------------------------------------------
ADIM 5 - EK CANLI KANITLAR (script process seviyesini goremez; ek kontrol)
------------------------------------------------------------
Get-ChildItem Env: | Where-Object { $_.Name -match 'HERMES|XDG|HF_|PIP_|OPENCODE|GRAPHIFY' } | Format-Table -AutoSize
npm config get prefix
(Get-Command opencode -ErrorAction SilentlyContinue).Source
(Get-Command gh -ErrorAction SilentlyContinue).Source
Test-Path "$env:USERPROFILE\.config\opencode"
Test-Path "$env:USERPROFILE\.cache\huggingface"
Get-ChildItem C:\HypeOrbit -ErrorAction SilentlyContinue | Select-Object -First 5 Name
Get-ChildItem "$env:LOCALAPPDATA\Programs" -Directory -ErrorAction SilentlyContinue | Select-Object Name

------------------------------------------------------------
ADIM 6 (opsiyonel) - eski artik hizli kontrol
------------------------------------------------------------
@("$env:LOCALAPPDATA\VAULT_ARAC_KUR.ps1", "$env:LOCALAPPDATA\gh", "$env:LOCALAPPDATA\pip", 'C:\Python315') | ForEach-Object { '{0}  ->  {1}' -f $_, (Test-Path $_) }

BEKLENEN ESLESME HARITASI (karar asamasinda kullanilir):
  B1  C:\HypeOrbit\hermes-home      -> ADIM 5 (C:\HypeOrbit listesi + HERMES env)
  B2  gh CLI                        -> ADIM 5 (Get-Command gh + AppData\gh)
  B3  Program Files\Tesseract-OCR   -> ADIM 3 (PROGRAM-FILES satiri)
  B4  HF_HOME tanimsiz              -> ADIM 5 (env + .cache\huggingface)
  B5  eski pip cache                -> ADIM 6 (LOCALAPPDATA\pip True)
  B6  npm cache AppData             -> ADIM 5 (npm config get prefix)
  B7  opencode CLI konumu           -> ADIM 5 (Get-Command opencode + .config)
  B8  Masaustu vault                -> ADIM 3 (MASAUSTU satiri)
  B9  Obsidian AppData              -> ADIM 3 + ADIM 5 (Programs listesi)
  K1  PRECHECK masaustu fallback    -> kod incelemesi (cihazda tetiklenmez)
