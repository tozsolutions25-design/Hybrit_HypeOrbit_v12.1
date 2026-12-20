<#
 POLITIKA_TARAMA.ps1 -- HypeOrbit DIZIN POLITIKASI denetimi (SALT OKUNUR).
 KURAL (OZKAN, kesin): C:\HYPEORBIT_System ve D:\HYPEORBIT_Doc disinda
   proje amacliva klasor OLUSTURULMAZ (Windows'un zorunlu kildigi yerler haric).
 Bu script hicbir sey SILMEZ / TASMAYAZ; sadece bulur, siniflandirir, raporlar.
 Kullanim (MONSTER, Yonetici PS onerilir):
   git show origin/main:kurulum/POLITIKA_TARAMA.ps1 | Out-File -Encoding utf8 C:\HYPEORBIT_System\tools\POLITIKA_TARAMA.ps1
   powershell -NoProfile -ExecutionPolicy Bypass -File C:\HYPEORBIT_System\tools\POLITIKA_TARAMA.ps1
 SINIFLANDIRMA:
   OK          = izinli kok icinde
   VIOLATION   = politik disi (bizim kurulum/tasima/cache) -> tasi veya sil
   KARAR       = gri alan -> OZKAN karari (masaustu vault, Obsidian, kisisel)
   ISTISNA-OS  = Windows zorunlu (ProgramData, WindowsApps, TEMP, Start Menu)
   BILGI       = onceden var / kapsam disi notu
#>
$ErrorActionPreference = 'SilentlyContinue'
$Allowed = @('C:\HYPEORBIT_System', 'D:\HYPEORBIT_Doc')
$report  = 'C:\HYPEORBIT_System\tools\POLITIKA_TARAMA_RAPORU.txt'
$stamp   = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
$rows    = New-Object System.Collections.ArrayList

function Test-Allowed([string]$p) {
  if (-not $p) { return $false }
  $full = $p
  try { if (-not [System.IO.Path]::IsPathRooted($p)) { $full = [System.IO.Path]::GetFullPath($p) } } catch { }
  foreach ($a in $Allowed) { if ($full -like ($a + '*')) { return $true } }
  return $false
}
function Test-OSExempt([string]$p) {
  if (-not $p) { return $false }
  $p2 = $p -replace '/', '\'
  if ($p2 -like 'C:\Windows*' -or $p2 -like 'C:\ProgramData*') { return $true }
  if ($p2 -like '*\AppData\Local\Temp*') { return $true }
  if ($p2 -like '*\AppData\Local\Microsoft\WindowsApps*') { return $true }
  if ($p2 -like '*\AppData\Local\Microsoft\WinGet*') { return $true }
  if ($p2 -like '*\AppData\Roaming\Microsoft\Windows\Start Menu*') { return $true }
  if ($p2 -like '*\AppData\Local\Microsoft\Windows\*') { return $true }
  if ($p2 -like '*\scoop\apps*') { return $true }
  return $false
}
function Add-Row([string]$bolge, [string]$yol, [string]$durum, [string]$not) {
  [void]$rows.Add([pscustomobject]@{ BOLGE = $bolge; YOL = $yol; DURUM = $durum; NOT = $not })
}
function Classify([string]$bolge, [string]$p, [string]$defaultNote) {
  if (-not $p -or -not (Test-Path -LiteralPath $p)) { return }
  if (Test-Allowed $p) { Add-Row $bolge $p 'OK' $defaultNote; return }
  if (Test-OSExempt $p) { Add-Row $bolge $p 'ISTISNA-OS' $defaultNote; return }
  Add-Row $bolge $p 'VIOLATION' $defaultNote
}

Write-Host ('POLITIKA TARAMASI - ' + $stamp + ' (salt okunur)')
Write-Host ('Izinli koken: ' + ($Allowed -join ' | '))

# ---- 1) ARAc KONUMLARI (PATH uzerinden) ----
$cmds = @('git','gh','node','npm','npx','opencode','python','py','pip','ffmpeg','pandoc','tesseract','uv','graphify','hermes','code','where.exe')
foreach ($c in $cmds) {
  $g = Get-Command $c -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($g) {
    $src = $g.Source
    if ($src -like '*.cmd' -or $src -like '*.ps1' -or $src -like '*.bat') { $src = $g.Source }
    Classify 'ARAC-PATH' $src ("komut: " + $c)
  } else {
    Add-Row 'ARAC-PATH' $c 'BILGI' 'kurulu degil / PATH-te yok'
  }
}

# ---- 2) C:\ KOK SUPHELI DIZINLER ----
foreach ($d in @('C:\AI','C:\HypeOrbit','C:\Python315','C:\Python312','C:\Python3','C:\nodejs','C:\npm','C:\gh')) {
  if (Test-Path -LiteralPath $d) { Add-Row 'C-KOK' $d 'VIOLATION' 'izinli koku disi - tasima/silme adayi' }
  else { Add-Row 'C-KOK' $d 'OK' 'yok (temiz)' }
}

# ---- 3) PROGRAM FILES ----
foreach ($pf in @('C:\Program Files','C:\Program Files (x86)')) {
  if (-not (Test-Path $pf)) { continue }
  $white = @('Windows Defender','Windows Security','WindowsApps','Common Files','Internet Explorer',
             'ModifiableWindowsApps','WindowsPowerShell','Microsoft','Microsoft Update Health Tools',
             'Windows Mail','Windows Photo Viewer','Windows Media Player','Windows NT')
  Get-ChildItem $pf -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    if ($white -contains $_.Name) { Add-Row 'PROGRAM-FILES' $_.FullName 'ISTISNA-OS' 'bilinen Windows/Microsoft bileseni' }
    else { Add-Row 'PROGRAM-FILES' $_.FullName 'KARAR' 'ucuncu taraf kurulum - OZKAN karari (tasi/sil/birak)' }
  }
}

# ---- 4) APPDATA ----
$lp = Join-Path $env:LOCALAPPDATA 'Programs'
if (Test-Path $lp) {
  Get-ChildItem $lp -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    Add-Row 'APPDATA-PROGRAMS' $_.FullName 'KARAR' 'user-scope uygulama kurulumu - OZKAN karari'
  }
}
$cacheSuspects = @('pip','npm-cache','gh','yarn','pnpm','uv','hermes','electron','electron-builder')
foreach ($c in $cacheSuspects) {
  $p = Join-Path $env:LOCALAPPDATA $c
  if (Test-Path $p) { Add-Row 'APPDATA-CACHE' $p 'VIOLATION' 'bizim arac cache/artigi - sil veya yonlendir' }
}
$roam = $env:APPDATA
if (Test-Path $roam) {
  Get-ChildItem $roam -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -notin @('Microsoft','Microsoft Corporation','Discord','Adobe') } | ForEach-Object {
    $d = if ($_.Name -like '*Obsidian*') { 'KARAR' } else { 'KARAR' }
    Add-Row 'APPDATA-ROAMING' $_.FullName $d 'uygulama verisi - OZKAN karari'
  }
}

# ---- 5) USERPROFILE GIZLI DIZINLER ----
$up = $env:USERPROFILE
foreach ($d in @('.cache','.config','.local','.npm','.opencode','.claude','.agents','.graphify')) {
  $p = Join-Path $up $d
  if (Test-Path $p) {
    $durum = 'VIOLATION'
    $not = 'izinli koku disi kullanici dizini'
    if ($d -eq '.cache') {
      $hf = Join-Path $p 'huggingface'
      if (Test-Path $hf) { $not = 'WHISPER MODEL CACHE burada - HF_HOME ile tools''a yonlendirilmeli' }
      else { $not = 'cic bir altinda model/cache uretebilir' }
    }
    if ($d -eq '.config') { $not = '.config alti (opencode/claude) - XDG_CONFIG_HOME=C:\HYPEORBIT_System\config kullanilmali' }
    Add-Row 'USERPROFILE' $p $durum $not
  }
}

# ---- 6) MASAUSTU KLASORLERI (dosya degil, klasor) ----
$desk = [Environment]::GetFolderPath('Desktop')
if (Test-Path $desk) {
  Get-ChildItem $desk -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    $durum = 'KARAR'; $not = 'masaustu klasoru - OZKAN karari'
    if ($_.Name -like '*Obsidian_Vault_Graphify_ozkan*') { $not = 'BILINCLI GECICI ARSIV (OZKAN) - is bitince D:\HYPEORBIT_Doc''a tasinacak' }
    Add-Row 'MASAUSTU' $_.FullName $durum $not
  }
}

# ---- 7) D:\ KOK (izinli disi) ----
if (Test-Path 'D:\') {
  Get-ChildItem 'D:\' -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    if ($_.Name -eq 'HYPEORBIT_Doc') { Add-Row 'D-KOK' $_.FullName 'OK' 'izinli kok' }
    else { Add-Row 'D-KOK' $_.FullName 'BILGI' 'onceden var / kapsam disi - proje buraya yazmiyor' }
  }
}

# ---- 8) CEVRE DEGISKENLERI + PATH ----
foreach ($v in @('PIP_CACHE_DIR','HF_HOME','XDG_CONFIG_HOME','HERMES_HOME','HYPEORBIT_SANDBOX_ROOT','HYPEORBIT_LIVE_ROOTS')) {
  $val = [Environment]::GetEnvironmentVariable($v, 'User')
  if (-not $val) { $val = [Environment]::GetEnvironmentVariable($v, 'Machine') }
  if ($val) {
    if ((Test-Allowed $val) -or $val -eq '1' -or $v -eq 'HYPEORBIT_LIVE_ROOTS') { Add-Row 'ENV' ($v + '=' + $val) 'OK' 'izinli deger' }
    elseif ($v -eq 'HERMES_HOME') { Add-Row 'ENV' ($v + '=' + $val) 'VIOLATION' 'HERMES_HOME izinli koku disinda (tasinacak)' }
    else { Add-Row 'ENV' ($v + '=' + $val) 'VIOLATION' 'izinli koku disi deger' }
  } else {
    if ($v -eq 'HF_HOME') { Add-Row 'ENV' 'HF_HOME=(bos)' 'VIOLATION' 'AYARLANMADI - ilk whisper indirmesi %USERPROFILE%\.cache\huggingface olusturur! ONLEYICI kurulmali' }
    elseif ($v -eq 'PIP_CACHE_DIR') { Add-Row 'ENV' 'PIP_CACHE_DIR=(bos)' 'KARAR' 'v4 ayarliyor olmali - kontrol' }
    else { Add-Row 'ENV' $v 'BILGI' 'tanimli degil' }
  }
}
$pathUser   = [Environment]::GetEnvironmentVariable('Path','User')   -split ';' | Where-Object { $_ }
$pathMachine= [Environment]::GetEnvironmentVariable('Path','Machine') -split ';' | Where-Object { $_ }
foreach ($p in $pathUser)   { if (-not (Test-Allowed $p) -and -not (Test-OSExempt $p)) { Add-Row 'PATH-USER' $p 'VIOLATION' 'izinli koku disi PATH girdisi' } }
foreach ($p in $pathMachine){ if (-not (Test-Allowed $p) -and -not (Test-OSExempt $p)) { Add-Row 'PATH-MACHINE' $p 'KARAR' 'ucuncu taraf PATH girdisi - OZKAN karari' } }

# ---- 9) ESKI ARTIKLAR ----
$leftovers = @(
  (Join-Path $env:LOCALAPPDATA 'VAULT_ARAC_KUR.ps1'),
  (Join-Path $env:LOCALAPPDATA 'gh'),
  (Join-Path $env:LOCALAPPDATA 'pip'),
  'C:\Python315',
  'C:\HYPEORBIT_System\tools\tess_setup.exe',
  'C:\HYPEORBIT_System\tools\py312.exe'
)
foreach ($l in $leftovers) {
  if (Test-Path -LiteralPath $l) { Add-Row 'ARTIK' $l 'VIOLATION' 'eski artik - silinebilir' }
  else { Add-Row 'ARTIK' $l 'OK' 'yok (temiz)' }
}

# ---- 10) OZEL BILGI: Hermes / OpenCode / graphify ----
$hh = [Environment]::GetEnvironmentVariable('HERMES_HOME','User')
if (-not $hh) { $hh = [Environment]::GetEnvironmentVariable('HERMES_HOME','Machine') }
if ($hh) { Add-Row 'OZEL' ('HERMES_HOME=' + $hh) $(if (Test-Allowed $hh) { 'OK' } else { 'VIOLATION' }) 'Hermes ev dizini - tasinirsa HERMES_HOME + junction listesi guncellenmeli (Rev-3)' }
$xdg = [Environment]::GetEnvironmentVariable('XDG_CONFIG_HOME','User')
if (-not $xdg) { $xdg = [Environment]::GetEnvironmentVariable('XDG_CONFIG_HOME','Machine') }
if ($xdg) { Add-Row 'OZEL' ('XDG_CONFIG_HOME=' + $xdg) $(if (Test-Allowed $xdg) { 'OK' } else { 'VIOLATION' }) 'OpenCode global config koku' }
$g = Get-Command graphify -ErrorAction SilentlyContinue
if ($g) { Classify 'OZEL' $g.Source 'graphify CLI' } else { Add-Row 'OZEL' 'graphify' 'BILGI' 'kurulu degil (Monster adimi: tools\Python ile pip install graphifyy)' }

# ---- RAPOR ----
$lines = @()
$lines += 'POLITIKA TARAMA RAPORU  ' + $stamp
$lines += ('-' * 100)
foreach ($r in $rows) { $lines += ('{0,-16} {1,-9} {2,-70} {3}' -f $r.BOLGE, $r.DURUM, $r.YOL, $r.NOT) }
$lines += ('-' * 100)
$viol = @($rows | Where-Object { $_.DURUM -eq 'VIOLATION' })
$karar = @($rows | Where-Object { $_.DURUM -eq 'KARAR' })
$lines += ('VIOLATION: ' + $viol.Count + ' | KARAR bekleyen: ' + $karar.Count + ' | (OK/ISTISNA/BILGI gerisi)')
$lines += 'Hicbir sey silinmedi. Kararlar OZKAN ile birlikte verilir; tasi/sil adimlari ayri onayla uygulanir.'
$lines | Set-Content -Path $report -Encoding UTF8

Write-Host ''
$rows | Where-Object { $_.DURUM -in @('VIOLATION','KARAR') } | Format-Table -AutoSize | Out-String -Width 220 | Write-Host
Write-Host ('VIOLATION=' + $viol.Count + '  KARAR=' + $karar.Count)
Write-Host ('RAPOR: ' + $report)
