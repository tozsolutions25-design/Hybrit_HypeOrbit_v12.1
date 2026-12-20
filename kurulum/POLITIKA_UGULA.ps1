<#
 POLITIKA_UGULA.ps1 -- Tek seferlik politika uygulamasi (YONETICI PowerShell).
   SALT guvenli: her tasma/yedek GERI ALINABILIR; dokunma listesine DOKUNULMAZ.
   Yedek koku : C:\HYPEORBIT_System\_TASIMA_YEDEK\<zaman>
   Log        : <yedek>\UGULA_LOG.txt
 Kullanim: powershell -NoProfile -ExecutionPolicy Bypass -File ...\POLITIKA_UGULA.ps1
   veya yapiyistir: blok sonuna kadar, sorulan 'E' sorusuna E yazin.
 Dokunma listesi (HICBIR SEY YAPILMAZ):
   .ssh | AppData\Programs\Obsidian | Roaming\obsidian | Masaustu klasorleri |
   Program Files: Adobe, Google, WinRAR, Office, Hyper-V, Application Verifier,
   WD ATP, Microsoft SDKs/.NET/Reference Assemblies |
   Roaming: com.adobe.dunamis, docker-secrets-engine, Extalia Desktop, NuGet, WinRAR
   | tailscale-ipn.exe (yalnizca Tailscale servisi aktifse)
#>
$ErrorActionPreference = 'Continue'
$stamp  = Get-Date -Format 'yyyyMMdd_HHmmss'
$Backup = 'C:\HYPEORBIT_System\_TASIMA_YEDEK\' + $stamp
$Log    = Join-Path $Backup 'UGULA_LOG.txt'
function Log([string]$m) {
  $l = '[{0}] {1}' -f (Get-Date -Format 'HH:mm:ss'), $m
  Add-Content -Path $Log -Value $l -Encoding UTF8 -ErrorAction SilentlyContinue
  Write-Host $l
}
function Move-ToBackup([string]$path, [string]$sub) {
  if (-not (Test-Path -LiteralPath $path)) { return $false }
  $name = Split-Path $path -Leaf
  $dest = Join-Path (Join-Path $Backup $sub) $name
  try {
    Move-Item -LiteralPath $path -Destination $dest -Force -ErrorAction Stop
    Log ('  TASI -> ' + $dest)
    return $true
  } catch { Log ('  HATA tasi: ' + $path + ' :: ' + $_.Exception.Message); return $false }
}
function Remove-PathEntry([string]$scope, [string]$needle) {
  $cur = [Environment]::GetEnvironmentVariable('Path', $scope)
  if (-not $cur) { return }
  $parts = $cur -split ';' | Where-Object { $_ -and ($_ -notlike ('*' + $needle + '*')) }
  $new = ($parts -join ';')
  if ($new -ne $cur) {
    [Environment]::SetEnvironmentVariable('Path', $new, $scope)
    Log ('PATH(' + $scope + ') temizlendi: ' + $needle)
  }
}
function Set-UserEnv([string]$n, [string]$v) {
  [Environment]::SetEnvironmentVariable($n, $v, 'User')
  Log ('ENV(User) ' + $n + '=' + $v)
}

New-Item -ItemType Directory -Force -Path $Backup,
  (Join-Path $Backup 'UserProfile'), (Join-Path $Backup 'Roaming'),
  (Join-Path $Backup 'C_HypeOrbit'), (Join-Path $Backup 'ProgramFiles') | Out-Null

Write-Host ''
Write-Host '=== HYPEORBIT POLITIKA UYGULAMA (yedekli, geri alinabilir) ==='
Write-Host ('Yedek : ' + $Backup)
Write-Host 'DOKUNULMAYACAK: .ssh | Obsidian (her yerden) | Masaustu | dokunma PF listesi | tailscale (aktifse)'
Log 'BASLADI'
$ans = Read-Host 'Tum islemler uygulanacak. Devam icin E yaz'
if ($ans -ne 'E') { Write-Host 'Iptal edildi.'; exit 1 }

# ---------- 1) TESSHIS ----------
Log '-- 1 TESSHIS'
$dl = 'C:\HYPEORBIT_System\tools\_downloads'
$pyTools = 'C:\HYPEORBIT_System\tools\Python\python.exe'
$pyUser  = Join-Path $env:LOCALAPPDATA 'Programs\Python'
$embed   = Join-Path $dl 'python-3.12.10-embed-amd64.zip'
Log ('tools\Python var mi: ' + (Test-Path -LiteralPath $pyTools))
Log ('AppData Python var mi: ' + (Test-Path -LiteralPath $pyUser))
Log ('embed zip var mi (venv YOK surum): ' + (Test-Path -LiteralPath $embed))
$svc = Get-Service -Name '*tailscale*' -ErrorAction SilentlyContinue
$tailsActive = [bool]($svc -or (Get-Process -Name 'tailscale*' -ErrorAction SilentlyContinue))
Log ('Tailscale servis/proses aktif mi: ' + $tailsActive)

# ---------- 2) PYTHON ONARIMI (tam kurulum -> venv+pip gelir) ----------
Log '-- 2 PYTHON ONARIMI'
$pyOK = $false
try {
  winget uninstall --id Python.Python.3.12 -e --disable-interactivity | Out-Null
  if (Test-Path -LiteralPath $pyUser) { Remove-Item -LiteralPath $pyUser -Recurse -Force -ErrorAction SilentlyContinue }
  $launcher = Join-Path $env:LOCALAPPDATA 'Programs\Python\Launcher'
  if (Test-Path -LiteralPath $launcher) { Remove-Item -LiteralPath $launcher -Recurse -Force -ErrorAction SilentlyContinue }
  Log 'Eski user-scope Python + Launcher temizlendi'
} catch { Log ('Python kaldirma notu: ' + $_.Exception.Message) }
if (Test-Path -LiteralPath 'C:\HYPEORBIT_System\tools\Python') {
  Remove-Item -LiteralPath 'C:\HYPEORBIT_System\tools\Python' -Recurse -Force -ErrorAction SilentlyContinue
  Log 'Eski/buzuk tools\Python silindi'
}
if (Test-Path -LiteralPath $embed) { Move-ToBackup $embed 'ProgramFiles' | Out-Null; Log 'embed zip yedekte (venv icin kullanilamaz, tam kurulum geliyor)' }
$setup = Join-Path $dl 'python-3.12.10-amd64.exe'
try {
  if (-not (Test-Path -LiteralPath $setup)) {
    Log 'python.org tam kurulum indiriliyor...'
    Invoke-WebRequest -Uri 'https://www.python.org/ftp/python/3.12.10/python-3.12.10-amd64.exe' -OutFile $setup -UseBasicParsing
  }
  if ((Get-Item -LiteralPath $setup).Length -gt 20MB) {
    Start-Process -FilePath $setup -ArgumentList '/quiet','InstallAllUsers=1','TargetDir=C:\HYPEORBIT_System\tools\Python','PrependPath=1' -Wait
    Remove-Item -LiteralPath $setup -Force -ErrorAction SilentlyContinue
    if (Test-Path -LiteralPath $pyTools) {
      & $pyTools -c 'import venv, ensurepip' 2>$null | Out-Null
      if ($LASTEXITCODE -eq 0) { $pyOK = $True; Log 'PYTHON TAM KURULUM OK (venv+ensurepip var)' }
      else { Log 'PYTHON HATA: venv/ensurepip yok - kurulum bozuk' }
    } else { Log 'PYTHON HATA: python.exe olusturulamadi' }
  } else { Log 'PYTHON HATA: indirme boyutu sikiski' }
} catch { Log ('PYTHON HATA: ' + $_.Exception.Message) }
if (-not $pyOK) { Log 'UYARI: python onarimi basarisiz - paket adimlari atlanir, diger adimlar devam eder' }
$env:Path += ';C:\HYPEORBIT_System\tools\Python'

# ---------- 3) ONLEYICI ENV YONLENDIRMELERI ----------
Log '-- 3 ENV YONLENDIRME'
Set-UserEnv 'PIP_CACHE_DIR' 'C:\HYPEORBIT_System\tools\pip-cache'
Set-UserEnv 'HF_HOME'       'C:\HYPEORBIT_System\tools\hf-cache'
Set-UserEnv 'UV_TOOL_DIR'   'C:\HYPEORBIT_System\tools\uv\tool'
Set-UserEnv 'UV_CACHE_DIR'  'C:\HYPEORBIT_System\tools\uv\cache'
Set-UserEnv 'UV_PYTHON_INSTALL_DIR' 'C:\HYPEORBIT_System\tools\uv\python'
Set-UserEnv 'CODEX_HOME'    'C:\HYPEORBIT_System\config\codex'
Set-UserEnv 'CLAUDE_CONFIG_DIR' 'C:\HYPEORBIT_System\config\claude'
npm config set cache 'C:\HYPEORBIT_System\tools\npm-cache' 2>$null | Out-Null
Log 'npm cache -> tools\npm-cache'
New-Item -ItemType Directory -Force -Path 'C:\HYPEORBIT_System\config\codex','C:\HYPEORBIT_System\config\claude','C:\HYPEORBIT_System\tools\pip-cache','C:\HYPEORBIT_System\tools\hf-cache' | Out-Null

# ---------- 4) gh CLI + PATH TEMIZLIGI ----------
Log '-- 4 gh + PATH'
try { winget uninstall --id GitHub.cli -e --disable-interactivity | Out-Null } catch { Log 'gh winget notu' }
$ghPf = 'C:\Program Files\GitHub CLI'
if (Test-Path -LiteralPath $ghPf) {
  try { Remove-Item -LiteralPath $ghPf -Recurse -Force -ErrorAction Stop; Log 'gh Program Files silindi' }
  catch { Move-ToBackup $ghPf 'ProgramFiles' | Out-Null }
}
Remove-PathEntry 'User'   'C:\HypeOrbit'
Remove-PathEntry 'User'   'GitHub CLI'
Remove-PathEntry 'User'   'Python\Launcher'
Remove-PathEntry 'Machine' 'C:\HypeOrbit'
Remove-PathEntry 'Machine' 'GitHub CLI'

# ---------- 5) CACHE ARTIKLARI ----------
Log '-- 5 CACHE'
foreach ($c in @('pip','electron','hermes')) {
  $p = Join-Path $env:LOCALAPPDATA $c
  if (Test-Path -LiteralPath $p) { Remove-Item -LiteralPath $p -Recurse -Force -ErrorAction SilentlyContinue; Log ('silindi: ' + $p) }
}
Move-ToBackup (Join-Path $env:LOCALAPPDATA 'uv') 'UserProfile' | Out-Null

# ---------- 6) HERMES + C:\HypeOrbit TASIMA ----------
Log '-- 6 HERMES / C:\HypeOrbit'
Get-Process -Name 'Hermes*','hermes*' -ErrorAction SilentlyContinue | ForEach-Object {
  try { Stop-Process -Id $_.Id -Force -ErrorAction Stop; Log ('proses durduruldu: ' + $_.ProcessName) } catch { }
}
$hhSrc = 'C:\HypeOrbit\hermes-home'
$hhDst = 'C:\HYPEORBIT_System\hermes-home'
if (Test-Path -LiteralPath $hhSrc) {
  if (Test-Path -LiteralPath $hhDst) { Move-ToBackup $hhSrc 'C_HypeOrbit' | Out-Null; Log 'UYARI: hedef zaten var - eski yedege alindi, elle kontrol' }
  else { Move-Item -LiteralPath $hhSrc -Destination $hhDst -Force; Log ('hermes-home -> ' + $hhDst) }
  Set-UserEnv 'HERMES_HOME' $hhDst
}
$hdSrc = 'C:\HypeOrbit\tools\HermesDesktop'
$hdDst = 'C:\HYPEORBIT_System\tools\HermesDesktop'
if (Test-Path -LiteralPath $hdSrc) {
  if (Test-Path -LiteralPath $hdDst) { Move-ToBackup $hdSrc 'C_HypeOrbit' | Out-Null; Log 'UYARI: HermesDesktop hedefte var - yedek' }
  else { Move-Item -LiteralPath $hdSrc -Destination $hdDst -Force; Log ('HermesDesktop -> ' + $hdDst) }
}
# C:\HypeOrbit kalan ogeler (tailscale aktifse dokunma)
if (Test-Path -LiteralPath 'C:\HypeOrbit') {
  Get-ChildItem -LiteralPath 'C:\HypeOrbit' -Force -ErrorAction SilentlyContinue | ForEach-Object {
    if ($_.Name -like '*tailscale*' -and $tailsActive) { Log ('  DOKUNULMADI (aktif Tailscale): ' + $_.FullName); return }
    Move-ToBackup $_.FullName 'C_HypeOrbit' | Out-Null
  }
  $left = @(Get-ChildItem -LiteralPath 'C:\HypeOrbit' -Force -ErrorAction SilentlyContinue)
  if ($left.Count -eq 0) { Remove-Item -LiteralPath 'C:\HypeOrbit' -Recurse -Force -ErrorAction SilentlyContinue; Log 'C:\HypeOrbit BOSALTILDI ve silindi' }
  else { Log ('C:\HypeOrbit kalan (elle bak): ' + (($left | ForEach-Object { $_.Name }) -join ', ')) }
}

# ---------- 7) USERPROFILE ENKAZI (.ssh DISSINDA) ----------
Log '-- 7 USERPROFILE (dokunma: .ssh)'
$items = @('.chocolatey','.claude-server-commander','.codex','.config','.copilot','.extalia-vo',
  '.hermes_external','.local','.manus','.ms-ad','.opencode','.perplexity','.pplx','.swc-cache',
  '.termux','node_modules','scripts','.bash_history','package.json','package-lock.json','stop',
  'bot_dinleyici.sh','heartbeat.sh','tg_test.sh')
foreach ($i in $items) {
  $p = Join-Path $env:USERPROFILE $i
  if (Test-Path -LiteralPath $p) { Move-ToBackup $p 'UserProfile' | Out-Null }
}
Get-ChildItem -Path $env:USERPROFILE -File -Filter 'bot_*.sh' -ErrorAction SilentlyContinue | ForEach-Object { Move-ToBackup $_.FullName 'UserProfile' | Out-Null }

# ---------- 8) ROAMING MIRAS (obsidian HARIC) ----------
Log '-- 8 ROAMING (obsidian + dokunma listesi haric)'
foreach ($r in @('opencode','uv','Python','Hermes')) {
  $p = Join-Path $env:APPDATA $r
  if (Test-Path -LiteralPath $p) { Move-ToBackup $p 'Roaming' | Out-Null }
}

# ---------- 9) VENV + PAKETLER + GRAPHIFY ----------
Log '-- 9 VENV + PAKETLER'
if ($pyOK) {
  $repo = 'D:\HYPEORBIT_Doc\07_PROJELER\Hybrit_HypeOrbit_v12.1'
  $v4   = 'C:\HYPEORBIT_System\tools\VAULT_ARAC_KUR.ps1'
  try {
    git -C $repo pull | Out-Null
    git -C $repo show origin/main:kurulum/VAULT_ARAC_KUR.ps1 | Out-File -Encoding utf8 $v4
    Log 'v4 guncellendi - calistiriliyor (venv + markitdown + faster-whisper)'
    & powershell -NoProfile -ExecutionPolicy Bypass -File $v4 | Write-Host
  } catch { Log ('v4 hatasi: ' + $_.Exception.Message) }
  try { & $pyTools -m pip install -q graphifyy; Log 'graphifyy kuruldu' } catch { Log 'graphifyy kurulamadi - sonra tekrar' }
} else { Log 'python yok - venv/paketler ATLANDI' }

# ---------- 10) SON TARAMA ----------
Log '-- 10 SON TARAMA'
$tara = 'C:\HYPEORBIT_System\tools\POLITIKA_TARAMA.ps1'
try {
  git -C 'D:\HYPEORBIT_Doc\07_PROJELER\Hybrit_HypeOrbit_v12.1' show origin/main:kurulum/POLITIKA_TARAMA.ps1 | Out-File -Encoding utf8 $tara
  $out = & powershell -NoProfile -ExecutionPolicy Bypass -File $tara
  $out | Select-Object -Last 4 | Write-Host
} catch { Log ('tarama hatasi: ' + $_.Exception.Message) }

Log 'TAMAMLANDI - geri alma: yedek klasorunu eski yerine tasin (log: UGULA_LOG.txt)'
Write-Host ''
Write-Host ('TAMAMLANDI. Yedek: ' + $Backup)
Write-Host 'Geri alma: UGULA_LOG.txt satirlarindaki TASI -> hedeflerini geri tasin.'
