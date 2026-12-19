<#
 VAULT_ARAC_KUR.ps1 -- HypeOrbit vault donusum arac zinciri v4:
   tek seferde DOGRULA -> eksik/POLITIK DISI araci DIZIN POLITIKASIYLA kur -> RAPORLA.
 DIZIN POLITIKASI (OZKAN, 2026-12-20): yeni klasor ve kurulumlar yalnizca
   C:\HYPEORBIT_System  veya  D:\HYPEORBIT_Doc  altina. Windows'un zorunlu
   kildigi yerler (Program Data / Start Menu kisayollari) haric.
 Kural 1: yanlis konumdaki kurulum ONCE olmasi gereken klasore TASINIR.
 Kural 2: tasinamiyorsa MEVCUT silinir, guncel kurulumla YENIDEN KURULUR.
 Kullanim (MONSTER, YONETICI penceresi):
   git show origin/main:kurulum/VAULT_ARAC_KUR.ps1 | Out-File -Encoding utf8 C:\HYPEORBIT_System\tools\VAULT_ARAC_KUR.ps1
   powershell -NoProfile -ExecutionPolicy Bypass -File C:\HYPEORBIT_System\tools\VAULT_ARAC_KUR.ps1
 v4: Tesseract once KOPYA-TASA (UAC gerekmez), olmuyorsa indir+RunAs;
   Python venv/ensurepip tamiri (sil + minimal yeniden kur);
   indirme artiklari otomatik temizlik + tools envanteri (byte) raporu;
   D:\ + C:\ uzerinden ASIL VAULT taramasi (Masaustu = gecici arsiv ayrimi).
 v3: FFmpeg/Pandoc dogrudan indirme, Python TargetDir tasi, gh GEREKMEZ
   (git show yeterli), C:\Python315 artigi temizligi.
#>
$ErrorActionPreference = 'SilentlyContinue'
$Tools   = 'C:\HYPEORBIT_System\tools'
$venvDir = Join-Path $Tools 'venv'
$report  = Join-Path $Tools 'VAULT_ARAC_KUR_RAPOR.txt'
$stamp   = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
$rows    = New-Object System.Collections.ArrayList
$notes   = New-Object System.Collections.ArrayList

function Add-Row([string]$name, [string]$state, [string]$ver) {
  [void]$rows.Add([pscustomobject]@{ ARAC = $name; DURUM = $state; SURUM = $ver })
}
function Add-Note([string]$t) { [void]$notes.Add($t) }
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' +
              [Environment]::GetEnvironmentVariable('Path','User') + ';' +
              "$Tools\FFmpeg\bin;$Tools\Pandoc;$Tools\Tesseract-OCR;$Tools\Python"
}
function Get-FirstLine([string]$cmd, [string[]]$argList) {
  try {
    $out = & $cmd @argList 2>$null | Select-Object -First 1
    if ($out) { return (($out -replace '\s+',' ').Trim()) }
  } catch { }
  return ''
}
function Add-UserPath([string]$dir) {
  if (-not (Test-Path $dir)) { return }
  $u = [Environment]::GetEnvironmentVariable('Path', 'User')
  if (($u -split ';') -notcontains $dir) {
    [Environment]::SetEnvironmentVariable('Path', ($u.TrimEnd(';') + ';' + $dir), 'User')
    Add-Note ("PATH'a eklendi (User): " + $dir)
  }
}
function Get-FindExe([string]$name, [string[]]$extraDirs) {
  foreach ($d in $extraDirs) {
    $p = Join-Path $d $name
    if (Test-Path $p) { return $p }
  }
  $c = Get-Command $name -ErrorAction SilentlyContinue
  if ($c) { return $c.Source }
  return $null
}

if (-not (Test-Path $Tools)) { New-Item -ItemType Directory -Path $Tools -Force | Out-Null }

# ---- 0) Onceki calismanin artiklari: indirme dosyalari / gecici dizinler ----
$leftovers = Get-ChildItem $Tools -File -ErrorAction SilentlyContinue |
  Where-Object { $_.Extension -eq '.zip' -or $_.Extension -eq '.exe' }
foreach ($f in $leftovers) {
  Remove-Item $f.FullName -Force -ErrorAction SilentlyContinue
  if (-not (Test-Path $f.FullName)) { Add-Note ('Artik temizlendi: ' + $f.Name + ' (' + $f.Length + ' byte)') }
}
Remove-Item (Join-Path $Tools '_ff_tmp'), (Join-Path $Tools '_pd_tmp') -Recurse -Force -ErrorAction SilentlyContinue

# ---- 0b) winget ----
$wingetOk = [bool](Get-Command winget -ErrorAction SilentlyContinue)
if ($wingetOk) { Add-Row 'winget' 'OK' (Get-FirstLine 'winget' @('--version')) }
else { Add-Row 'winget' 'EKSIK' 'App Installer (Microsoft Store)' }

# ---- 1) FFmpeg: yoksa gyan.dev zip -> tools\FFmpeg (winget user-scope hatali) ----
$ff = Get-FindExe 'ffmpeg.exe' @("$Tools\FFmpeg\bin")
if (-not $ff) {
  $zip = Join-Path $Tools 'ffmpeg-release-essentials.zip'
  try {
    Invoke-WebRequest -Uri 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip' -OutFile $zip -UseBasicParsing
    $tmp = Join-Path $Tools '_ff_tmp'
    Expand-Archive -Path $zip -DestinationPath $tmp -Force
    $inner = Get-ChildItem $tmp -Directory | Select-Object -First 1
    $dest = Join-Path $Tools 'FFmpeg'
    if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
    Move-Item $inner.FullName $dest
    Remove-Item $zip, $tmp -Recurse -Force -ErrorAction SilentlyContinue
    Add-UserPath (Join-Path $dest 'bin')
  } catch { Add-Note ('FFmpeg indirme hatasi: ' + $_.Exception.Message) }
  Refresh-Path
  $ff = Get-FindExe 'ffmpeg.exe' @("$Tools\FFmpeg\bin")
}
if ($ff) { Add-Row 'FFmpeg' 'OK' ((Get-FirstLine $ff @('-version')) + ' | ' + $ff) }
else { Add-Row 'FFmpeg' 'EKSIK' 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip elle indir -> tools\FFmpeg' }

# ---- 2) Pandoc: yoksa github zip -> tools\Pandoc ----
$pd = Get-FindExe 'pandoc.exe' @("$Tools\Pandoc")
if (-not $pd) {
  $zip = Join-Path $Tools 'pandoc.zip'
  try {
    Invoke-WebRequest -Uri 'https://github.com/jgm/pandoc/releases/download/3.15/pandoc-3.15-windows-x86_64.zip' -OutFile $zip -UseBasicParsing
    $tmp = Join-Path $Tools '_pd_tmp'
    Expand-Archive -Path $zip -DestinationPath $tmp -Force
    $exe = Get-ChildItem $tmp -Recurse -Filter 'pandoc.exe' | Select-Object -First 1
    $dest = Join-Path $Tools 'Pandoc'
    if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
    New-Item -ItemType Directory -Path $dest -Force | Out-Null
    Copy-Item (Join-Path $exe.DirectoryName '*') $dest -Recurse -Force
    Remove-Item $zip, $tmp -Recurse -Force -ErrorAction SilentlyContinue
    Add-UserPath $dest
  } catch { Add-Note ('Pandoc indirme hatasi: ' + $_.Exception.Message) }
  Refresh-Path
  $pd = Get-FindExe 'pandoc.exe' @("$Tools\Pandoc")
}
if ($pd) { Add-Row 'Pandoc' 'OK' ((Get-FirstLine $pd @('--version')) + ' | ' + $pd) }
else { Add-Row 'Pandoc' 'EKSIK' 'github jgm/pandoc 3.15 windows zip elle indir -> tools\Pandoc' }

# ---- 3) Tesseract: KURAL 1 = once KOPYA-TASA (UAC gerekmez); olmuyorsa KURAL 2 = sil + indir + RunAs ----
$tess = Get-FindExe 'tesseract.exe' @("$Tools\Tesseract-OCR")
if (-not $tess) {
  $srcDirs = @(
    'C:\Program Files\Tesseract-OCR',
    'C:\Program Files (x86)\Tesseract-OCR',
    (Join-Path $env:LOCALAPPDATA 'Programs\Tesseract-OCR'),
    (Join-Path $env:USERPROFILE 'scoop\apps\tesseract')
  )
  $src = $srcDirs | Where-Object { Test-Path (Join-Path $_ 'tesseract.exe') } | Select-Object -First 1
  if ($src) {
    $dest = Join-Path $Tools 'Tesseract-OCR'
    try {
      if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
      Copy-Item $src $dest -Recurse -Force
      if (Test-Path (Join-Path $dest 'tesseract.exe')) {
        Add-Note ('KURAL 1 - Tesseract tasindi: ' + $src + ' -> ' + $dest)
        if ($src -like 'C:\Program Files*') {
          winget uninstall --id UB-Mannheim.TesseractOCR --disable-interactivity | Out-Null
          if (-not (Test-Path (Join-Path $src 'tesseract.exe'))) { Add-Note 'Orijinal konum kaldirildi (politika uyumlu)' }
          else { Add-Note ('Orijinal KALDIRILAMADI - elle sil: ' + $src) }
        }
        Add-UserPath $dest
      } else { Add-Note 'Kopya basarisiz - tesseract.exe kopyalanamadi' }
    } catch { Add-Note ('Tesseract kopya hatasi: ' + $_.Exception.Message) }
    Refresh-Path
    $tess = Get-FindExe 'tesseract.exe' @($dest)
  }
}
if (-not $tess) {
  $setup = Join-Path $Tools 'tess_setup.exe'
  try {
    if (-not (Test-Path $setup)) {
      Invoke-WebRequest -Uri 'https://github.com/UB-Mannheim/tesseract/releases/download/v5.4.0.20240606/tesseract-ocr-w64-setup-5.4.0.20240606.exe' -OutFile $setup -UseBasicParsing
    }
    $h = (Get-FileHash $setup -Algorithm SHA256).Hash
    if ($h -eq 'C885FFF6998E0608BA4BB8AB51436E1C6775C2BAFC2559A19B423E18678B60C9') {
      Start-Process -FilePath $setup -ArgumentList '/S', '/D=C:\HYPEORBIT_System\tools\Tesseract-OCR' -Verb RunAs -Wait
      Add-Note 'KURAL 2 - Tesseract sessiz kurulum tamamlandi (UAC ciktiysa EVET de)'
    } else {
      Add-Note ('Tesseract setup SHA256 uyusmuyor - siliniyor: ' + $h)
      Remove-Item $setup -Force -ErrorAction SilentlyContinue
    }
  } catch { Add-Note ('Tesseract kurulum hatasi: ' + $_.Exception.Message) }
  if (Test-Path (Join-Path $Tools 'Tesseract-OCR\tesseract.exe')) { Remove-Item $setup -Force -ErrorAction SilentlyContinue }
  Refresh-Path
  $tess = Get-FindExe 'tesseract.exe' @("$Tools\Tesseract-OCR")
}
if ($tess) {
  Add-Row 'TesseractOCR' 'OK' ((Get-FirstLine $tess @('--version')) + ' | ' + $tess)
  $tessdata = Join-Path (Split-Path $tess) 'tessdata'
  if (-not (Test-Path $tessdata)) { New-Item -ItemType Directory -Path $tessdata -Force | Out-Null }
  foreach ($lang in @('tur','eng')) {
    $f = Join-Path $tessdata ($lang + '.traineddata')
    if (-not (Test-Path $f)) {
      try { Invoke-WebRequest -Uri ('https://raw.githubusercontent.com/tesseract-ocr/tessdata_best/main/' + $lang + '.traineddata') -OutFile $f -UseBasicParsing } catch { }
    }
  }
  if (Test-Path (Join-Path $tessdata 'tur.traineddata')) { Add-Row 'Tesseract dil (tur+eng)' 'OK' $tessdata }
  else { Add-Row 'Tesseract dil (tur+eng)' 'EKSIK' 'tur.traineddata elle kopyalanmali' }
} else { Add-Row 'TesseractOCR' 'EKSIK' 'KURAL 2 elle: indir + sag tik /S /D=C:\HYPEORBIT_System\tools\Tesseract-OCR' }

# ---- 4) Obsidian (mevcut kurulum korunur; masaustu uygulama - politik karar OZKAN'a ait) ----
$obsPaths = @(
  (Join-Path $env:LOCALAPPDATA 'Obsidian\Obsidian.exe'),
  (Join-Path $env:LOCALAPPDATA 'Programs\Obsidian\Obsidian.exe'),
  (Join-Path $env:ProgramFiles 'Obsidian\Obsidian.exe')
)
$obs = $obsPaths | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($obs) { Add-Row 'Obsidian' 'OK' ($obs + '  [AppData - tasima karari OZKAN]') }
else { Add-Row 'Obsidian' 'EKSIK' 'winget install --id Obsidian.Obsidian -e' }

# ---- 5) Python: KURAL 1 = politik disi ise TASI; KURAL 2 = venv bozuksa SIL + MINIMAL yeniden kur ----
function Find-PythonInfo {
  $cands = @()
  $p1 = Get-Command py -ErrorAction SilentlyContinue; if ($p1) { $cands += @{ Cmd = $p1.Source; Args = @('-3') } }
  $p2 = Get-Command python -ErrorAction SilentlyContinue; if ($p2) { $cands += @{ Cmd = $p2.Source; Args = @() } }
  $p3 = Join-Path $Tools 'Python\python.exe'; if (Test-Path $p3) { $cands += @{ Cmd = $p3; Args = @() } }
  foreach ($c in $cands) {
    $v = Get-FirstLine $c.Cmd ($c.Args + @('--version'))
    if ($v -like 'Python*') { $c.Cmd = $c.Cmd; $c.Ver = $v; return $c }
  }
  return $null
}
$pyInfo = Find-PythonInfo
$pyExe = if ($pyInfo) { $pyInfo.Cmd } else { '' }
$pyInside = $pyExe -and (($pyExe -like "$Tools*") -or ($pyExe -like 'C:\HYPEORBIT_System*') -or ($pyExe -like 'D:\HYPEORBIT_Doc*'))

if ($pyInfo -and -not $pyInside) {
  Add-Note ('KURAL 1 - Python politik disi bulundu (' + $pyExe + ') -> ' + (Join-Path $Tools 'Python') + ' tasinacak')
  $installer = Join-Path $Tools 'py312.exe'
  try {
    Invoke-WebRequest -Uri 'https://www.python.org/ftp/python/3.12.10/python-3.12.10-amd64.exe' -OutFile $installer -UseBasicParsing
    if ((Get-Item $installer).Length -gt 20MB) {
      winget uninstall --id Python.Python.3.12 --disable-interactivity | Out-Null
      Start-Process -FilePath $installer -ArgumentList '/quiet', 'InstallAllUsers=1', ('TargetDir=' + (Join-Path $Tools 'Python')), 'PrependPath=1', 'Include_test=0', 'Include_launcher=1', 'Include_pip=1' -Wait
      Add-Note 'Python 3.12 tools altina yeniden kuruldu (InstallAllUsers, PrependPath)'
    } else { Add-Note 'Python indirme boyutu sikiski - tasma iptal, mevcut korundu' }
    Remove-Item $installer -Force -ErrorAction SilentlyContinue
  } catch { Add-Note ('Python tasma hatasi: ' + $_.Exception.Message) }
  Refresh-Path
  $pyInfo = Find-PythonInfo
  if (Test-Path $venvDir) { Remove-Item $venvDir -Recurse -Force; Add-Note 'Eski venv silindi (taban python tasinildi)' }
}
if (-not $pyInfo -and $wingetOk) {
  winget install --id Python.Python.3.12 -e --disable-interactivity --accept-source-agreements --accept-package-agreements | Out-Null
  Refresh-Path
  $pyInfo = Find-PythonInfo
}
if ($pyInfo) {
  $locNote = if ($pyInfo.Cmd -like "$Tools*") { ' [POLITIK UYUMLU]' } else { ' [POLITIK DISI - elle tasinmali]' }
  Add-Row 'Python' 'OK' ($pyInfo.Ver + ' | ' + $pyInfo.Cmd + $locNote)

  # KURAL 2 kontrolu: venv/ensurepip modulu yoksa SIL + MINIMAL parametreyle yeniden kur
  & $pyInfo.Cmd ($pyInfo.Args + @('-c','import venv, ensurepip')) 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) {
    Add-Note 'KURAL 2 - Python venv/ensurepip eksik -> SIL ve MINIMAL yeniden kur'
    Remove-Item (Join-Path $Tools 'Python') -Recurse -Force -ErrorAction SilentlyContinue
    $installer = Join-Path $Tools 'py312.exe'
    try {
      Invoke-WebRequest -Uri 'https://www.python.org/ftp/python/3.12.10/python-3.12.10-amd64.exe' -OutFile $installer -UseBasicParsing
      if ((Get-Item $installer).Length -gt 20MB) {
        Start-Process -FilePath $installer -ArgumentList '/quiet', 'InstallAllUsers=1', ('TargetDir=' + (Join-Path $Tools 'Python')), 'PrependPath=1' -Wait
        Add-Note 'Python silindi ve yeniden kuruldu (MINIMAL: quiet/AllUsers/TargetDir/PrependPath - ekstra ozellik parametresi YOK)'
      } else { Add-Note 'Python indirme boyutu sikiski - tamir atlandi' }
      Remove-Item $installer -Force -ErrorAction SilentlyContinue
    } catch { Add-Note ('Python tamir hatasi: ' + $_.Exception.Message) }
    Refresh-Path
    $pyInfo = Find-PythonInfo
    if ($pyInfo) {
      & $pyInfo.Cmd ($pyInfo.Args + @('-c','import venv, ensurepip')) 2>$null | Out-Null
      if ($LASTEXITCODE -eq 0) { Add-Row 'Python (KURAL 2 tamir)' 'OK' ($pyInfo.Ver + ' | venv+ensurepip OK') }
      else { Add-Row 'Python (KURAL 2 tamir)' 'EKSIK' 'hala venv yok - elle bak: ' + $pyInfo.Cmd }
    } else { Add-Row 'Python (KURAL 2 tamir)' 'EKSIK' 'yeniden kurulum basarisiz' }
  }

  if ($pyInfo) {
    $venvPython = Join-Path $venvDir 'Scripts\python.exe'
    if (-not (Test-Path $venvPython)) {
      & $pyInfo.Cmd ($pyInfo.Args + @('-m','venv',$venvDir)) | Out-Null
    }
    if (Test-Path $venvPython) {
      $env:PIP_CACHE_DIR = Join-Path $Tools 'pip-cache'
      [Environment]::SetEnvironmentVariable('PIP_CACHE_DIR', $env:PIP_CACHE_DIR, 'User')
      $pip = Join-Path $venvDir 'Scripts\pip.exe'
      & $pip @('install','-q','-U','pip') | Out-Null
      & $pip @('install','-q','-U','markitdown[pdf,docx,pptx,xls]','faster-whisper') | Out-Null
      $mdVer = (& $pip @('show','markitdown') | Select-String '^Version:' | ForEach-Object { $_.Line.Split(':')[1].Trim() })
      $fwVer = (& $pip @('show','faster-whisper') | Select-String '^Version:' | ForEach-Object { $_.Line.Split(':')[1].Trim() })
      if ($mdVer) { Add-Row 'markitdown (PDF/DOCX->MD)' 'OK' $mdVer } else { Add-Row 'markitdown (PDF/DOCX->MD)' 'EKSIK' 'pip install markitdown[pdf,docx,pptx,xls]' }
      if ($fwVer) { Add-Row 'faster-whisper (video->MD)' 'OK' $fwVer } else { Add-Row 'faster-whisper (video->MD)' 'EKSIK' 'pip install faster-whisper' }
    } else {
      Add-Row 'venv' 'EKSIK' ($venvDir + ' | venv kurulamadi')
      Add-Row 'markitdown (PDF/DOCX->MD)' 'EKSIK' 'venv gerekli'
      Add-Row 'faster-whisper (video->MD)' 'EKSIK' 'venv gerekli'
    }
  } else {
    Add-Row 'venv' 'EKSIK' 'python yok'
    Add-Row 'markitdown (PDF/DOCX->MD)' 'EKSIK' 'Python gerekli'
    Add-Row 'faster-whisper (video->MD)' 'EKSIK' 'Python gerekli'
  }
} else {
  Add-Row 'Python' 'EKSIK' 'calisan python yok - winget install --id Python.Python.3.12 -e'
  Add-Row 'markitdown (PDF/DOCX->MD)' 'EKSIK' 'Python gerekli'
  Add-Row 'faster-whisper (video->MD)' 'EKSIK' 'Python gerekli'
}

# ---- 6) Politik disi artiklarin temizligi ----
$stale = 'C:\Python315'
if (Test-Path $stale) {
  Remove-Item $stale -Recurse -Force -ErrorAction SilentlyContinue
  if (-not (Test-Path $stale)) { Add-Note 'Temizlendi: C:\Python315 (eski, bozuk python artigi)' }
  else { Add-Note 'C:\Python315 silinemedi (kilitli olabilir) - elle sil' }
}
reg delete "HKCU\Software\Python\PythonCore\3.15" /f 2>$null | Out-Null
$oldScript = Join-Path $env:LOCALAPPDATA 'VAULT_ARAC_KUR.ps1'
if ((Test-Path $oldScript) -and $oldScript -ne $PSCommandPath) {
  Remove-Item $oldScript -Force -ErrorAction SilentlyContinue
  Add-Note 'Temizlendi: eski script kopyasi (LOCALAPPDATA)'
}

# ---- 7) VAULT TARAMASI: asil vault (D:) + gecici arsiv (Masaustu) ayrimi ----
$desktopVault = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Obsidian_Vault_Graphify_ozkan'
$scanRoots = @('D:\HYPEORBIT_Doc', 'C:\HYPEORBIT_System')
$hits = @()
foreach ($r in $scanRoots) {
  if (-not (Test-Path $r)) { continue }
  $hits += Get-ChildItem $r -Directory -Recurse -Depth 3 -Force -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match '(?i)vault' -or (Test-Path (Join-Path $_.FullName '.obsidian')) -or (Test-Path (Join-Path $_.FullName 'Salon.md')) } |
    Select-Object -ExpandProperty FullName
}
$hits = @($hits | Sort-Object -Unique)
if ($hits.Count -gt 0) {
  foreach ($h in $hits) {
    $marks = @()
    if (Test-Path (Join-Path $h '.obsidian')) { $marks += '.obsidian' }
    if (Test-Path (Join-Path $h 'Salon.md')) { $marks += 'Salon.md' }
    $markStr = if ($marks.Count -gt 0) { $marks -join '+' } else { 'yapi isareti yok' }
    $tag = ''
    if ($h -eq $desktopVault) { $tag = '  [GECICI CALISMA ARSIVI - OZKAN]' }
    elseif ($h -like 'D:\HYPEORBIT_Doc*') { $tag = '  [ASIL VAULT ADAYI - D:]' }
    Add-Row 'Vault adayi' 'TARAMA' ($h + ' | ' + $markStr + $tag)
  }
  Add-Row 'Vault adresi teyidi' 'ELLE' 'OZKAN asil vault adresini sececek -> docs V3/Standart Rev-8 guncellenir'
} else {
  Add-Row 'Vault taramasi' 'BULUNAMADI' 'D:\HYPEORBIT_Doc + C:\HYPEORBIT_System (depth 3): *Vault* / .obsidian / Salon.md yok - elle bak'
}

# ---- RAPOR ----
Refresh-Path
$lines = @()
$lines += 'VAULT_ARAC_KUR RAPORU (v4 - politika + tasi/tamir + vault taramasi)  ' + $stamp
$lines += ('-' * 72)
foreach ($r in $rows) { $lines += ('{0,-32} {1,-10} {2}' -f $r.ARAC, $r.DURUM, $r.SURUM) }
if ($notes.Count -gt 0) { $lines += ('-' * 72); $lines += 'NOTLAR:'; foreach ($n in $notes) { $lines += ('  - ' + $n) } }
$lines += ('-' * 72)
$lines += 'TOOLS ENVANTERI (C:\HYPEORBIT_System\tools):'
Get-ChildItem $Tools -File -ErrorAction SilentlyContinue | Sort-Object Length -Descending |
  ForEach-Object { $lines += ('  {0,-38} {1,14:N0} byte' -f $_.Name, $_.Length) }
$sum = (Get-ChildItem $Tools -Recurse -File -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum
$lines += ('  TOPLAM: ' + [math]::Round($sum/1MB,1) + ' MB (alt dizinler dahil)')
$lines += ('-' * 72)
$missing = @($rows | Where-Object { $_.DURUM -eq 'EKSIK' })
if ($missing.Count -eq 0) {
  $lines += 'SONUC: TUMU OK -> entegrasyon gorevi baslayabilir (docs/obsidian.txt Bolum 17).'
} else {
  $lines += ('SONUC: ' + $missing.Count + ' arac eksik -> NOTLAR bolumundeki adimlari uygula, tekrar calistir.')
}
$lines += 'Politik: kurulumlar yalnizca C:\HYPEORBIT_System veya D:\HYPEORBIT_Doc altina.'
$lines += 'Not: faster-whisper ilk transkriptte modeli indirir (~460MB). OCR okunamazsa "okunamad", uydurma YASAK.'
$lines | Set-Content -Path $report -Encoding UTF8

Write-Host ''
$rows | Format-Table -AutoSize | Out-String | Write-Host
if ($notes.Count -gt 0) { Write-Host 'NOTLAR:'; $notes | ForEach-Object { Write-Host ('  - ' + $_) } }
Write-Host 'TOOLS ENVANTERI:'
Get-ChildItem $Tools -File -ErrorAction SilentlyContinue | Sort-Object Length -Descending |
  ForEach-Object { Write-Host ('  {0,-38} {1,14:N0} byte' -f $_.Name, $_.Length) }
Write-Host ('  TOPLAM: ' + [math]::Round($sum/1MB,1) + ' MB (alt dizinler dahil)')
Write-Host ('RAPOR: ' + $report)
if ($missing.Count -eq 0) { Write-Host 'SONUC: TUMU OK'; exit 0 } else { Write-Host 'SONUC: EKSIK VAR - tekrar calistir'; exit 1 }
