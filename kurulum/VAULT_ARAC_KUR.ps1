<#
 VAULT_ARAC_KUR.ps1 -- HypeOrbit vault donusum arac zinciri v2:
   tek seferde DOGRULA -> eksikleri INDIR/KUR -> surum kanitiyla RAPORLA.
 Kullanim (MONSTER, YONETICI penceresi):
   powershell -NoProfile -ExecutionPolicy Bypass -File .\VAULT_ARAC_KUR.ps1
 v2 (2026-12-19): bozuk py launcher tespiti (surum string'i zorunlu), winget
   ciktisi hata raporuna yazilir, --disable-interactivity, python kurulum tekrari.
 Kapsam (hepsi ucretsiz / acik kaynak):
   FFmpeg / Pandoc / TesseractOCR(+tur,eng) / Obsidian / Python+venv
   (markitdown[pdf,docx,pptx,xls] + faster-whisper) / Graphify teyit.
 Cikti : ARAC | DURUM | SURUM tablosu + C:\HYPEORBIT_System\tools\VAULT_ARAC_KUR_RAPOR.txt
 Kural : TUMU OK degilse vault entegrasyon gorevine BASLANMAZ (docs/obsidian.txt Bolum 17).
#>
$ErrorActionPreference = 'SilentlyContinue'
$toolsRoot = 'C:\HYPEORBIT_System\tools'
$venvDir   = Join-Path $toolsRoot 'venv'
$report    = Join-Path $toolsRoot 'VAULT_ARAC_KUR_RAPOR.txt'
$stamp     = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
$rows      = New-Object System.Collections.ArrayList
$script:wlog = @()

function Add-Row([string]$name, [string]$state, [string]$ver) {
  [void]$rows.Add([pscustomobject]@{ ARAC = $name; DURUM = $state; SURUM = $ver })
}
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' +
              [Environment]::GetEnvironmentVariable('Path','User')
}
function Get-FirstLine([string]$cmd, [string[]]$argList) {
  try {
    $out = & $cmd @argList 2>$null | Select-Object -First 1
    if ($out) { return (($out -replace '\s+',' ').Trim()) }
  } catch { }
  return ''
}
function Install-WingetPkg([string]$id) {
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { return $false }
  $out = winget install --id $id -e --disable-interactivity --accept-source-agreements --accept-package-agreements 2>&1 | Out-String
  Refresh-Path
  $script:wlog += ("[" + $id + "] " + (($out -replace '\s+',' ').Trim()))
  if ($script:wlog.Count -gt 6) { $script:wlog = $script:wlog[-6..-1] }
  return ($LASTEXITCODE -eq 0)
}

if (-not (Test-Path $toolsRoot)) { New-Item -ItemType Directory -Path $toolsRoot -Force | Out-Null }

# ---- 0) winget ----
$wingetOk = [bool](Get-Command winget -ErrorAction SilentlyContinue)
if (-not $wingetOk) {
  Add-Row 'winget' 'EKSIK' 'App Installer (Microsoft Store) kurulmali'
} else {
  Add-Row 'winget' 'OK' (Get-FirstLine 'winget' @('--version'))
}

# ---- 1) FFmpeg (video -> ses) ----
$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
if (-not $ffmpeg) { if ($wingetOk) { [void](Install-WingetPkg 'Gyan.FFmpeg'); Refresh-Path; $ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue } }
if ($ffmpeg) { Add-Row 'FFmpeg' 'OK' (Get-FirstLine 'ffmpeg' @('-version')) } else { Add-Row 'FFmpeg' 'EKSIK' 'winget install --id Gyan.FFmpeg -e' }

# ---- 2) Pandoc (HTML/DOCX -> MD) ----
$pandoc = Get-Command pandoc -ErrorAction SilentlyContinue
if (-not $pandoc) { if ($wingetOk) { [void](Install-WingetPkg 'Pandoc.Pandoc'); Refresh-Path; $pandoc = Get-Command pandoc -ErrorAction SilentlyContinue } }
if ($pandoc) { Add-Row 'Pandoc' 'OK' (Get-FirstLine 'pandoc' @('--version')) } else { Add-Row 'Pandoc' 'EKSIK' 'winget install --id Pandoc.Pandoc -e' }

# ---- 3) Tesseract OCR (+ tur/eng dil dosyalari) ----
$tess = Get-Command tesseract -ErrorAction SilentlyContinue
if (-not $tess) { if ($wingetOk) { [void](Install-WingetPkg 'UB-Mannheim.TesseractOCR'); Refresh-Path; $tess = Get-Command tesseract -ErrorAction SilentlyContinue } }
if ($tess) {
  Add-Row 'TesseractOCR' 'OK' (Get-FirstLine 'tesseract' @('--version'))
  $tessHome = Split-Path $tess.Source
  $tessdata = Join-Path $tessHome 'tessdata'
  if (-not (Test-Path $tessdata)) { $tessdata = Join-Path $env:LOCALAPPDATA 'Tesseract-OCR\tessdata' }
  if (-not (Test-Path $tessdata)) { New-Item -ItemType Directory -Path $tessdata -Force | Out-Null }
  foreach ($lang in @('tur','eng')) {
    $f = Join-Path $tessdata ($lang + '.traineddata')
    if (-not (Test-Path $f)) {
      try { Invoke-WebRequest -Uri ('https://raw.githubusercontent.com/tesseract-ocr/tessdata_best/main/' + $lang + '.traineddata') -OutFile $f -UseBasicParsing } catch { }
    }
  }
  if (Test-Path (Join-Path $tessdata 'tur.traineddata')) { Add-Row 'Tesseract dil (tur+eng)' 'OK' $tessdata } else { Add-Row 'Tesseract dil (tur+eng)' 'EKSIK' 'tur.traineddata elle kopyalanmali' }
} else { Add-Row 'TesseractOCR' 'EKSIK' 'winget install --id UB-Mannheim.TesseractOCR -e' }

# ---- 4) Obsidian ----
$obsPaths = @(
  (Join-Path $env:LOCALAPPDATA 'Obsidian\Obsidian.exe'),
  (Join-Path $env:LOCALAPPDATA 'Programs\Obsidian\Obsidian.exe'),
  (Join-Path $env:ProgramFiles 'Obsidian\Obsidian.exe')
)
$obs = $obsPaths | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $obs -and $wingetOk) { [void](Install-WingetPkg 'Obsidian.Obsidian'); Refresh-Path; $obs = $obsPaths | Where-Object { Test-Path $_ } | Select-Object -First 1 }
if ($obs) { Add-Row 'Obsidian' 'OK' $obs } else { Add-Row 'Obsidian' 'EKSIK' 'winget install --id Obsidian.Obsidian -e' }

# ---- 5) Python + venv (markitdown, faster-whisper) ----
# v2: surum string'i donmeyen bozuk py launcher KABUL EDILMEZ; python'a dusulur,
# o da yoksa/bozuksa winget ile Python 3.12 kurulur ve tekrar denenir.
function Find-Python {
  $c1 = Get-Command py -ErrorAction SilentlyContinue
  if ($c1) {
    $v = Get-FirstLine $c1.Source @('-3','--version')
    if ($v -like 'Python*') { return @{ Cmd = $c1.Source; Args = @('-3'); Ver = $v } }
  }
  $c2 = Get-Command python -ErrorAction SilentlyContinue
  if ($c2) {
    $v = Get-FirstLine $c2.Source @('--version')
    if ($v -like 'Python*') { return @{ Cmd = $c2.Source; Args = @(); Ver = $v } }
  }
  return $null
}
$pyInfo = Find-Python
if (-not $pyInfo -and $wingetOk) {
  [void](Install-WingetPkg 'Python.Python.3.12'); Refresh-Path
  $pyInfo = Find-Python
}
if ($pyInfo) {
  Add-Row 'Python' 'OK' $pyInfo.Ver
  $venvPython = Join-Path $venvDir 'Scripts\python.exe'
  if (-not (Test-Path $venvPython)) {
    & $pyInfo.Cmd ($pyInfo.Args + @('-m','venv',$venvDir)) | Out-Null
  }
  if (Test-Path $venvPython) {
    $pip = Join-Path $venvDir 'Scripts\pip.exe'
    & $pip @('install','-q','-U','pip') | Out-Null
    & $pip @('install','-q','-U','markitdown[pdf,docx,pptx,xls]','faster-whisper') | Out-Null
    $mdVer = (& $pip @('show','markitdown') | Select-String '^Version:' | ForEach-Object { $_.Line.Split(':')[1].Trim() })
    $fwVer = (& $pip @('show','faster-whisper') | Select-String '^Version:' | ForEach-Object { $_.Line.Split(':')[1].Trim() })
    if ($mdVer) { Add-Row 'markitdown (PDF/DOCX->MD)' 'OK' $mdVer } else { Add-Row 'markitdown (PDF/DOCX->MD)' 'EKSIK' 'pip install markitdown[pdf,docx,pptx,xls]' }
    if ($fwVer) { Add-Row 'faster-whisper (video->MD)' 'OK' $fwVer } else { Add-Row 'faster-whisper (video->MD)' 'EKSIK' 'pip install faster-whisper' }
  } else {
    Add-Row 'venv' 'EKSIK' ($venvDir + ' | venv kurulamadi (python: ' + $pyInfo.Cmd + ')')
    Add-Row 'markitdown (PDF/DOCX->MD)' 'EKSIK' 'venv kurulamadi'
    Add-Row 'faster-whisper (video->MD)' 'EKSIK' 'venv kurulamadi'
  }
} else {
  Add-Row 'Python' 'EKSIK' 'calisan python yok - winget install --id Python.Python.3.12 -e'
  Add-Row 'markitdown (PDF/DOCX->MD)' 'EKSIK' 'Python gerekli'
  Add-Row 'faster-whisper (video->MD)' 'EKSIK' 'Python gerekli'
}

# ---- 6) Graphify / vault teyidi (kurulum elle; varsayim uydurulmaz) ----
$desktop   = [Environment]::GetFolderPath('Desktop')
$vaultCandidates = @(
  (Join-Path $desktop 'Obsidian_Vault_Graphify_ozkan'),
  'D:\HYPEORBIT_Doc\Obsidian_Vault_Graphify_ozkan',
  'D:\HYPEORBIT_Doc\HypeOrbit_Obsidian_Vault'
)
$vault = $vaultCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($vault) {
  $obsDir = Join-Path $vault '.obsidian'
  $graphMarker = (Test-Path (Join-Path $vault '.graphifyignore')) -or
                 (Test-Path (Join-Path $vault '.graphify')) -or
                 (Test-Path (Join-Path $obsDir 'plugins\graphify'))
  if ((Test-Path $obsDir) -and $graphMarker) {
    Add-Row 'Vault + Graphify' 'OK' $vault
  } elseif (Test-Path $obsDir) {
    Add-Row 'Vault + Graphify' 'ELLE' ($vault + ' | .obsidian var, Graphify isareti yok - Obsidian icinde Graphify eklentisi acik mi bak')
  } else {
    Add-Row 'Vault + Graphify' 'ELLE' ($vault + ' | .obsidian YOK - Obsidian ile klasoru "Open folder as vault" ac (ilk acilista .obsidian olusur)')
  }
} else {
  Add-Row 'Vault + Graphify' 'ELLE' 'vault yolu bulunamadi - folder_tree.json ile gorev basinda dogrula'
}

# ---- RAPOR ----
Refresh-Path
$lines = @()
$lines += 'VAULT_ARAC_KUR RAPORU (v2)  ' + $stamp
$lines += ('-' * 72)
foreach ($r in $rows) { $lines += ('{0,-32} {1,-7} {2}' -f $r.ARAC, $r.DURUM, $r.SURUM) }
$lines += ('-' * 72)
$missing = @($rows | Where-Object { $_.DURUM -eq 'EKSIK' })
if ($missing.Count -eq 0) {
  $lines += 'SONUC: TUMU OK -> entegrasyon gorevi baslayabilir (docs/obsidian.txt Bolum 17).'
} else {
  $lines += ('SONUC: ' + $missing.Count + ' arac eksik -> komut satirlarini uygula, sonra tekrar calistir.')
}
if ($script:wlog.Count -gt 0) {
  $lines += 'WINGET LOG (son denemeler):'
  foreach ($w in $script:wlog) { $lines += ('  ' + $w) }
}
$lines += 'Not: faster-whisper ilk transkriptte modeli indirir (varsayilan small ~460MB).'
$lines += 'Not: OCR metin veremezse "okunamad" yazilir; tahmin/uydurma YASAKTIR.'
$lines | Set-Content -Path $report -Encoding UTF8

Write-Host ''
$rows | Format-Table -AutoSize | Out-String | Write-Host
if ($script:wlog.Count -gt 0) { Write-Host 'WINGET LOG:'; $script:wlog | ForEach-Object { Write-Host ('  ' + $_) } }
Write-Host ('RAPOR: ' + $report)
if ($missing.Count -eq 0) { Write-Host 'SONUC: TUMU OK'; exit 0 } else { Write-Host 'SONUC: EKSIK VAR - tekrar calistir'; exit 1 }
