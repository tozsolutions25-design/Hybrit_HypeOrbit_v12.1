# =====================================================================
# HO_FAZ3_DOGRULAMA.ps1 -- HypeOrbit V12.1 FAZ 3: Model/MCP/Skill/Ajan dogrulamasi
# Salt-okunur (yalniz KANIT dosyasina yazar). Cikis: 0 = PASS, 1 = FAIL.
# Kullanim: powershell -NoProfile -ExecutionPolicy Bypass -File .\HO_FAZ3_DOGRULAMA.ps1
# =====================================================================
$ErrorActionPreference = "Continue"
$lines = New-Object System.Collections.Generic.List[string]
$fail = 0
function L([string]$s) { Write-Host $s; $script:lines.Add($s) }
function OK([string]$s) { L "[OK] $s" }
function FL([string]$s) { L "[FAIL] $s"; $script:fail++ }
function INFO([string]$s) { L "[INFO] $s" }
function DOG([string]$s) { L "[DOGRULANAMADI] $s" }

$sys = "C:\HYPEORBIT_System"
$doc = "D:\HYPEORBIT_Doc"

L "FAZ 3 - MODELLER / MCP / SKILLS / AJANLAR (V12.1)"
L ("Tarih: " + (Get-Date -Format "yyyy-MM-dd HH:mm:ss") + "  Cihaz: $env:COMPUTERNAME")

# 1) Kanonik JSON gecerliligi + SHA-256
$cfgs = @(
  @("config_master.json",  "$sys\core\config_master.json"),
  @("router_config.json",   "$sys\models_router\router_config.json"),
  @("mcp_registry.json",    "$sys\mcp\mcp_registry.json"),
  @("registry_skills.json", "$sys\skills_shared\registry_skills.json")
)
foreach ($c in $cfgs) {
  if (-not (Test-Path -LiteralPath $c[1])) { FL "$($c[0]) BULUNAMADI: $($c[1])"; continue }
  try {
    $null = Get-Content -LiteralPath $c[1] -Raw -Encoding UTF8 | ConvertFrom-Json
    $sha = (Get-FileHash -LiteralPath $c[1] -Algorithm SHA256).Hash
    OK "$($c[0]) JSON gecerli -- SHA-256 $sha"
  } catch { FL "$($c[0]) JSON HATASI: $($_.Exception.Message)" }
}

# 2) Icerik sayimlari
$reg = $null
try {
  $reg = Get-Content "$sys\skills_shared\registry_skills.json" -Raw -Encoding UTF8 | ConvertFrom-Json
  INFO ("registry_skills: " + @($reg.skills).Count + " kayit")
} catch { FL "registry_skills okunamadi" }
$diskSkills = @(Get-ChildItem "$sys\skills_shared" -Recurse -Filter "skill.md" -File -ErrorAction SilentlyContinue)
INFO ("diskte klasor skill paketi (skill.md): " + $diskSkills.Count + " (V11 mirasi - registry disi, V12.1 uygulamasi tarafindan okunmaz)")
if ($null -ne $reg) {
    # Dogru metrik: registry'deki TUM skill dosyalari diskte mevcut mu (configcheck SKILL_FILES ile ayni mantik)
    $missing = @(@($reg.skills) | Where-Object { -not (Test-Path -LiteralPath (Join-Path "$sys\skills_shared" $_.file)) })
    if ($missing.Count -eq 0) { OK ("registry " + @($reg.skills).Count + " skill dosyasinin hepsi mevcut") }
    else { FL ("registry eksik skill dosyalari: " + (($missing | ForEach-Object { $_.file }) -join ", ")) }
}
try {
  $router = Get-Content "$sys\models_router\router_config.json" -Raw -Encoding UTF8 | ConvertFrom-Json
  $tierNames = @($router.tiers.PSObject.Properties.Name) -join ", "
  INFO ("router: " + @($router.routes).Count + " rota | tier'lar: $tierNames | default: $($router.default_tier)")
  if (@($router.routes).Count -ge 1) { OK "model rotalama kayitli" } else { FL "router rota yok" }
} catch { FL "router_config okunamadi" }
try {
  $mcp = Get-Content "$sys\mcp\mcp_registry.json" -Raw -Encoding UTF8 | ConvertFrom-Json
  INFO ("mcp servers: " + @($mcp.servers).Count + " kayit")
  OK "mcp_registry okundu"
} catch { FL "mcp_registry okunamadi" }
try {
  $cm = Get-Content "$sys\core\config_master.json" -Raw -Encoding UTF8 | ConvertFrom-Json
  INFO ("units: " + @($cm.units).Count + " | final_authority: $($cm.final_authority) | orchestrator: $($cm.orchestrator.name)")
  INFO ("dashboard_port: $($cm.network.dashboard_port) (durum: $($cm.network.dashboard_port_status))")
  if (@($cm.units).Count -eq 6) { OK "6 birim kayitli" } else { FL "birim sayisi 6 degil" }
  # Otomasyon motoru siniri (OZKAN kurali): n8n = yurutucu, karar verici degil
  if ($cm.PSObject.Properties.Name -contains "automation_engine") {
    $ae = $cm.automation_engine
    if ($ae.name -eq "n8n" -and $ae.decides -eq $false -and $ae.replaces_orchestrator -eq $false -and $ae.controls_unit_decisions -eq $false) {
      OK "automation_engine: n8n = workflow_executor (karar YOK, HERMES'i degistiremez, birim kararina mudahale etmez)"
    } else { FL "automation_engine politikasi hatali (name/decides/replaces_orchestrator/controls_unit_decisions)" }
  } else { FL "config_master'da automation_engine BLOKU YOK -- n8n siniri tanimli degil (ekleme komutu verildi)" }
} catch { FL "config_master okunamadi" }

# 3) Model API anahtari (gercek anahtar yazdirilmaz)
$hasKey = [bool][Environment]::GetEnvironmentVariable("NVIDIA_API_KEY", "User")
if ($hasKey) { OK "NVIDIA_API_KEY kullanici ortam degiskeni tanimli" }
else { DOG "NVIDIA_API_KEY yok -- Nemotron saglik cagrisi yapilamaz (OZKAN anahtar temini)" }

# 4) HERMES / OPENCODE / Sentinel altyapi
foreach ($p in @(
  "$sys\opencode_ops\sandbox_work",
  "$sys\opencode_ops\test_proofs",
  "$sys\sentinel\kill_switch",
  "$sys\broker\approvals_state",
  "$sys\broker\param_locks",
  "$sys\broker\quarantine",
  "$sys\models_router\secrets_ref"
)) {
  if (Test-Path -LiteralPath $p) { OK "klasor: $p" } else { FL "klasor eksik: $p" }
}
$statePath = "$sys\broker\approvals_state\state.json"
if (Test-Path -LiteralPath $statePath) {
  try {
    $st = Get-Content -LiteralPath $statePath -Raw -Encoding UTF8 | ConvertFrom-Json
    INFO ("state.json: kill_switch=$($st.kill_switch) gamer_mode=$($st.gamer_mode)")
  } catch { FL "state.json bozuk" }
} else { INFO "state.json yok (FAZ2/ilk acilista olusur)" }

# 5) Kanit
$evDir = "$doc\08_ARSIV_KANIT"
if (-not (Test-Path -LiteralPath $evDir)) { New-Item -ItemType Directory -Force -Path $evDir | Out-Null }
$name = "KANIT_FAZ3_MODELLER_AJANLAR.txt"
$path = Join-Path $evDir $name
$stamp = (Get-Date).ToUniversalTime().ToString("o")
$header = @(
  "HYPEORBIT KANIT DOSYASI",
  "dosya   : $name",
  "zaman   : $stamp",
  "cihaz   : MONSTER",
  "faz     : FAZ 3",
  ("-" * 70)
)
[System.IO.File]::WriteAllLines($path, ($header + $lines), (New-Object System.Text.UTF8Encoding($false)))
$sha = (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash
[System.IO.File]::WriteAllText(($path + ".sha256"), ($sha + "  " + $name + "`n"), (New-Object System.Text.UTF8Encoding($false)))
L ("SONUC: " + $(if ($fail -eq 0) { "FAZ 3 PASS (DOGRULANAMADI maddeleri ayrica raporlandi)" } else { "FAZ 3 FAIL ($fail hata)" }))
L "KANIT: $path"
L "SHA-256: $sha"
if ($fail -gt 0) { exit 1 }
exit 0
