<#
 FAZ 1 - On kontrol, klasor agaci, ag/ping testi.
 Kullanim (MONSTER):   .\FAZ1_klasor_agi.ps1 -Role Monster -GamerHost <TOZ-GAMER-hostname-veya-IP> -DryRun -SandboxRoot C:\HO_DRYRUN
 Kullanim (TOZ-GAMER): .\FAZ1_klasor_agi.ps1 -Role Gamer   -MonsterHost <MONSTER-hostname-veya-IP>
 -DryRun + -SandboxRoot: canli kok dizinlere dokunmadan test.
 GamerHost/MonsterHost VERILMEZSE ag testi atlanir ve "EKSIK_BILGI" yazilir (uydurma yok).
#>
param(
    [Parameter(Mandatory = $true)][ValidateSet('Monster', 'Gamer')][string]$Role,
    [string]$GamerHost = '',
    [string]$MonsterHost = '',
    [string]$SandboxRoot = '',
    [switch]$DryRun
)
. "$PSScriptRoot\HypeOrbit.Common.ps1"
$setup = Split-Path $PSScriptRoot -Parent
$tree = Get-HoTree -SetupDir $setup
$lines = @()
$fail = 0
if ($DryRun -and -not $SandboxRoot) { throw 'DryRun icin -SandboxRoot zorunlu (canli dizine yazilmaz).' }

$rootKeys = if ($Role -eq 'Monster') { @('SYSTEM', 'DOC') } else { @('LOCAL') }
foreach ($k in $rootKeys) {
    $root = Resolve-HoRoot -Tree $tree -Key $k -SandboxRoot $SandboxRoot
    $drive = [System.IO.Path]::GetPathRoot($root)
    if (-not $SandboxRoot) {
        if (Test-Path $drive) {
            $d = Get-PSDrive -Name $drive.Substring(0, 1) -ErrorAction SilentlyContinue
            $free = if ($d) { [math]::Round($d.Free / 1GB, 1) } else { 'bilinmiyor' }
            $lines += "[OK] surucu $drive erisilebilir, bos alan GB: $free"
        } else { $lines += "[FAIL] surucu $drive YOK"; $fail++ }
    }
    New-Item -ItemType Directory -Force -Path $root | Out-Null
    foreach ($d in $tree.dirs.$k) {
        if (-not (Test-Ascii $d)) { $lines += "[FAIL] ASCII disi klasor adi: $d"; $fail++; continue }
        New-Item -ItemType Directory -Force -Path (Join-Path $root $d) | Out-Null
    }
    $missing = @($tree.dirs.$k | Where-Object { -not (Test-Path (Join-Path $root $_)) })
    if ($missing.Count -eq 0) { $lines += "[OK] $k : $($tree.dirs.$k.Count) klasor mevcut ($root)" }
    else { $lines += "[FAIL] $k eksik klasorler: $($missing -join ', ')"; $fail++ }
    # Yapilandirma tohumlari (mevcutlari ASLA ezmez)
    if ($k -eq 'SYSTEM') {
        $seeds = @{
            'config\config_master.json' = 'core\config_master.json'
            'config\router_config.json' = 'models_router\router_config.json'
            'config\mcp_registry.json' = 'mcp\mcp_registry.json'
            'config\registry_skills.json' = 'skills_shared\registry_skills.json'
        }
        foreach ($s in $seeds.GetEnumerator()) {
            $dst = Join-Path $root $s.Value
            if (-not (Test-Path $dst)) { Copy-Item (Join-Path $setup $s.Key) $dst; $lines += "[OK] tohum kopyalandi: $($s.Value)" }
            else { $lines += "[OK] mevcut korundu: $($s.Value)" }
        }
        Copy-Item -Recurse -Force -ErrorAction SilentlyContinue (Join-Path $setup 'skills\core_skills\*') (Join-Path $root 'skills_shared\core_skills')
        foreach ($f in @('logs\audit.jsonl', 'logs\anchors.txt', 'logs\gamer_sync.log', 'logs\error.log')) {
            $p = Join-Path $root $f
            if (-not (Test-Path $p)) { New-Item -ItemType File -Path $p | Out-Null }
        }
    }
}

# Ag testi
$peer = if ($Role -eq 'Monster') { $GamerHost } else { $MonsterHost }
$peerName = if ($Role -eq 'Monster') { 'TOZ-GAMER' } else { 'MONSTER' }
if ([string]::IsNullOrWhiteSpace($peer)) {
    $lines += "[EKSIK_BILGI] $peerName hostname/IP verilmedi; ping/ag testi YAPILMADI"
} else {
    $ok = Test-Connection -ComputerName $peer -Count 4 -Quiet
    if ($ok) { $lines += "[OK] ping $peerName ($peer) basarili" } else { $lines += "[FAIL] ping $peerName ($peer) basarisiz"; $fail++ }
    $addr = try { [System.Net.Dns]::GetHostAddresses($peer) | ForEach-Object { $_.IPAddressToString } } catch { @() }
    $lines += "[INFO] $peer cozumlenen adres(ler): $($addr -join ', ')  (sabit IP/DHCP reservation modemde ayrica dogrulanmali)"
}
$lines += "SONUC: " + $(if ($fail -eq 0) { 'FAZ 1 PASS (EKSIK_BILGI maddeleri haric)' } else { "FAZ 1 FAIL ($fail hata)" })

$docRoot = if ($Role -eq 'Monster') { Resolve-HoRoot -Tree $tree -Key 'DOC' -SandboxRoot $SandboxRoot } else { Join-Path (Resolve-HoRoot -Tree $tree -Key 'LOCAL' -SandboxRoot $SandboxRoot) 'logs_local' }
$dev = if ($Role -eq 'Monster') { 'MONSTER' } else { 'TOZ-GAMER' }
$name = if ($Role -eq 'Monster') { 'KANIT_FAZ1_KLASOR_AG.txt' } else { 'KANIT_FAZ1_GAMER_KLASOR_AG.txt' }
$evDir = if ($Role -eq 'Monster') { Join-Path $docRoot '08_ARSIV_KANIT' } else { $docRoot }
Write-HoEvidence -EvidenceDir $evDir -Name $name -Lines $lines -Device $dev | Out-Null
$lines | ForEach-Object { Write-Host $_ }
if ($fail -gt 0) { exit 1 }
