<#
 GAMER_KUR.ps1 -- TOZ-GAMER uzerinde HypeOrbit worker kurulumu (paket zerinden, internetsiz).
 Kullanim (GAMER, YONETICI penceresi):
   powershell -NoProfile -ExecutionPolicy Bypass -File .\GAMER_KUR.ps1
 On kosul: Paket MONSTER'dan tasinmis olmali:
   robocopy C:\HYPEORBIT_System\tools\_GAMER_PAKET \\<GAMER-IP>\C$\HYPEORBIT_System\tools\_GAMER_PAKET /E
 Yapilan: node PATH + repo yerlestirme + token + FAZ5 + HypeOrbitWorker gorevi + 1 donguluk test.
 Token chat'e YAZILMAZ; MONSTER ekranindan okunup yapistirilir.
#>
$ErrorActionPreference = "Stop"
$pk = "C:\HYPEORBIT_System\tools\_GAMER_PAKET"
$monsterUrl = "http://192.168.1.13:8710"

Write-Host "=== GAMER_KUR basliyor ==="
# 0) Paket ve on kosullar
if (-not (Test-Path "$pk\tools\node\node.exe")) { throw "Paket eksik: $pk\tools\node\node.exe - once MONSTER'dan robocopy ile tasin." }
if (-not (Test-Path "$pk\Hybrit_HypeOrbit_v12.1\Gemini_Carbon\setup\windows\FAZ5_gamer_worker.ps1")) { throw "Paket eksik: repo kopyasi bulunamadi." }
if (-not (Test-Path "E:\")) { throw "E: surucusu yok - worker koku E:\LOCAL (bagimlilik) bekleniyor." }

# 1) Node kur + PATH
$nodeDst = "C:\HYPEORBIT_System\tools\node"
if (-not (Test-Path "$nodeDst\node.exe")) {
    Copy-Item "$pk\tools\node" $nodeDst -Recurse -Force
    Write-Host "[1] node kopyalandi -> $nodeDst"
} else { Write-Host "[1] node zaten kurulu" }
$u = [Environment]::GetEnvironmentVariable("Path", "User")
if ($u -notlike "*tools\node*") {
    [Environment]::SetEnvironmentVariable("Path", "$u;$nodeDst", "User")
    Write-Host "[1] User PATH'e eklendi"
}
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
Write-Host ("[1] node surumu: " + (node -v))

# 2) Repo yerlestir (D: varsa D:, yoksa E:\LOCAL alti)
if (Test-Path "D:\HYPEORBIT_Doc") { $repoDst = "D:\HYPEORBIT_Doc\07_PROJELER\Hybrit_HypeOrbit_v12.1" }
else { New-Item -ItemType Directory -Force -Path "E:\LOCAL" | Out-Null; $repoDst = "E:\LOCAL\Hybrit_HypeOrbit_v12.1" }
if (-not (Test-Path "$repoDst\Gemini_Carbon\setup\windows\FAZ5_gamer_worker.ps1")) {
    New-Item -ItemType Directory -Force -Path (Split-Path $repoDst) | Out-Null
    Copy-Item "$pk\Hybrit_HypeOrbit_v12.1" $repoDst -Recurse -Force
    Write-Host "[2] repo kopyalandi -> $repoDst"
} else { Write-Host "[2] repo zaten var -> $repoDst" }

# 3) Token (yoksa MONSTER ekranindan yapistir - chat'e YAZILMAZ)
$tok = [Environment]::GetEnvironmentVariable("HYPEORBIT_WORKER_TOKEN", "User")
if (-not $tok) {
    $tok = Read-Host "HYPEORBIT_WORKER_TOKEN'i yapistir (MONSTER ekranindan oku; bos birakilirsa 401 alinir)"
    if ($tok.Length -lt 16) { throw "token cok kisa (>=16 karakter gerekli)" }
    [Environment]::SetEnvironmentVariable("HYPEORBIT_WORKER_TOKEN", $tok, "User")
    Write-Host "[3] token kaydedildi (uzunluk: $($tok.Length))"
} else { Write-Host "[3] token zaten var (uzunluk: $($tok.Length))" }
# bu oturumun env'ine de yansit (test icin)
$env:HYPEORBIT_WORKER_TOKEN = [Environment]::GetEnvironmentVariable("HYPEORBIT_WORKER_TOKEN", "User")

# 4) FAZ5 (worker_agent + HypeOrbitWorker gorevi)
Set-Location "$repoDst\Gemini_Carbon\setup\windows"
Write-Host "[4] FAZ5 calistiriliyor..."
powershell -NoProfile -ExecutionPolicy Bypass -File ".\FAZ5_gamer_worker.ps1" -MonsterUrl $monsterUrl

# 5) 1 donguluk elle test + gorevi baslat
$env:MONSTER_URL = [Environment]::GetEnvironmentVariable("MONSTER_URL", "User")
if (-not $env:MONSTER_URL) { $env:MONSTER_URL = $monsterUrl }
$env:RENDER_MODE = "simulated"
Write-Host "[5] elle test (1 dongu): node worker_agent.mjs --once"
node "E:\LOCAL\worker_agent\worker_agent.mjs" --once
Write-Host "[5] HypeOrbitWorker gorevi baslatiliyor..."
Start-ScheduledTask -TaskName "HypeOrbitWorker" -ErrorAction SilentlyContinue
Start-Sleep -Seconds 3
Write-Host "=== DURUM ==="
Write-Host ("Gorev: " + (Get-ScheduledTask -TaskName "HypeOrbitWorker").State)
Write-Host ("MONSTER_URL: " + [Environment]::GetEnvironmentVariable("MONSTER_URL", "User"))
Write-Host "KURULUM TAMAM - panelde GAMER pill'i yesile donmeli (heartbeat <= 60 sn icinde)."
Write-Host "Dogrulama: panel GAMER rozeti + D:\ veya E:\...\logs\gamer_sync.log satirlari."
