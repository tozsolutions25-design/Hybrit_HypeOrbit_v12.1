<#
 FAZ 4 - Dashboard'u MONSTER'da servis olarak kur (Zamanlanmis Gorev).
 Kullanim: .\FAZ4_dashboard_servisi.ps1 -Port <PORT> -BindAddress <MONSTER-LAN-IP> -LanSubnet <ornek 192.168.1.0/24> [-WhatIf]
 Port ve IP UYDURULMAZ: parametre zorunlu (oneri portu: 8710). Guvenlik/port degisikligi OZKAN onayi gerektirir.
 On kosul: proje (bu repo) MONSTER'da bir klasore kopyalanmis, Node 20+ kurulu, PostgreSQL erisilebilir (DATABASE_URL).
#>
param(
    [Parameter(Mandatory = $true)][int]$Port,
    [Parameter(Mandatory = $true)][string]$BindAddress,
    [Parameter(Mandatory = $true)][string]$LanSubnet,
    [string]$AppDir,
    [switch]$WhatIf
)
# PS 5.1'de param varsayilanlari $PSScriptRoot'u BOG görebilir; cozum: govdede cozumle.
if (-not $AppDir) {
    if (-not $PSScriptRoot) { throw 'AppDir verilmedi ve $PSScriptRoot bos. -AppDir ile Gemini_Carbon yolunu gecin.' }
    $AppDir = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
}
if (-not $env:HYPEORBIT_OWNER_TOKEN -and -not [Environment]::GetEnvironmentVariable('HYPEORBIT_OWNER_TOKEN', 'User')) {
    throw 'HYPEORBIT_OWNER_TOKEN tanimli degil. Dashboard kimliksiz acilmaz. Once: [Environment]::SetEnvironmentVariable("HYPEORBIT_OWNER_TOKEN","<uzun-rastgele>","User")'
}
$cmd = "cmd.exe"
$args = "/c cd /d `"$AppDir`" && npm run build && npx next start -H $BindAddress -p $Port"
Write-Host "Gorev komutu: $cmd $args"
if ($WhatIf) { Write-Host '[WhatIf] gorev ve guvenlik duvari kurali olusturulmadi'; exit 0 }
$action = New-ScheduledTaskAction -Execute $cmd -Argument $args
$trigger = New-ScheduledTaskTrigger -AtLogOn
Register-ScheduledTask -TaskName 'HypeOrbitDashboard' -Action $action -Trigger $trigger -Description 'HypeOrbit V11 Dashboard' -Force | Out-Null
New-NetFirewallRule -DisplayName 'HypeOrbit Dashboard (LAN)' -Direction Inbound -Protocol TCP -LocalPort $Port -RemoteAddress $LanSubnet -Action Allow -Profile Private | Out-Null
Write-Host "Kuruldu. Erisim: http://${BindAddress}:${Port}/  (yalnizca $LanSubnet)"
Write-Host 'Dogrulama: Invoke-RestMethod http://<IP>:<PORT>/api/health  -> {"ok":true}'
