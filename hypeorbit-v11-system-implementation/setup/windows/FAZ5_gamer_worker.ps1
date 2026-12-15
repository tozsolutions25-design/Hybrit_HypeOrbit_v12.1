<#
 FAZ 5 - TOZ-GAMER uzerinde worker_agent kurulumu (E:\LOCAL\worker_agent).
 Kullanim: .\FAZ5_gamer_worker.ps1 -MonsterUrl http://<MONSTER-IP>:<PORT> [-RenderMode simulated] [-SandboxRoot ...]
 RenderMode: 'simulated' (varsayilan, GPU yok) | 'comfyui' (HENUZ UYGULANMADI - bkz. README, EKSIK_BILGI: ComfyUI URL/workflow)
 HYPEORBIT_WORKER_TOKEN kullanici ortam degiskeninde tanimli olmali (Monster ile ayni deger).
#>
param(
    [Parameter(Mandatory = $true)][string]$MonsterUrl,
    [ValidateSet('simulated', 'comfyui')][string]$RenderMode = 'simulated',
    [string]$SandboxRoot = '',
    [switch]$WhatIf
)
. "$PSScriptRoot\HypeOrbit.Common.ps1"
$setup = Split-Path $PSScriptRoot -Parent
$tree = Get-HoTree -SetupDir $setup
$local = Resolve-HoRoot -Tree $tree -Key 'LOCAL' -SandboxRoot $SandboxRoot
if (-not [Environment]::GetEnvironmentVariable('HYPEORBIT_WORKER_TOKEN', 'User')) { throw 'HYPEORBIT_WORKER_TOKEN tanimli degil.' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js bulunamadi (v20+ gerekli).' }
$dst = Join-Path $local 'worker_agent'
New-Item -ItemType Directory -Force -Path $dst | Out-Null
Copy-Item (Join-Path $setup 'gamer\worker_agent.mjs') $dst -Force
$cmd = 'node'
$args = "`"$dst\worker_agent.mjs`""
$envs = "MONSTER_URL=$MonsterUrl;RENDER_MODE=$RenderMode;WORK_DIR=$local\gpu_work"
Write-Host "Worker: $cmd $args   ($envs)"
if ($WhatIf) { exit 0 }
[Environment]::SetEnvironmentVariable('MONSTER_URL', $MonsterUrl, 'User')
[Environment]::SetEnvironmentVariable('RENDER_MODE', $RenderMode, 'User')
[Environment]::SetEnvironmentVariable('WORK_DIR', "$local\gpu_work", 'User')
$action = New-ScheduledTaskAction -Execute $cmd -Argument $args
Register-ScheduledTask -TaskName 'HypeOrbitWorker' -Action $action -Trigger (New-ScheduledTaskTrigger -AtLogOn) -Description 'HypeOrbit TOZ-GAMER worker' -Force | Out-Null
Write-Host 'Kuruldu. Elle test: node worker_agent.mjs --once'
