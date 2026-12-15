# HYPEORBIT V11 - KLASOR AGACI BETIGI (MONSTER / TOZ-GAMER)
# Hazirlayan: @TozSolutions | Otorite: OZKAN
# Windows PowerShell 5.1+ | ASCII standart (Turkce karakter kullanilmaz)
# Kullanim: powershell -ExecutionPolicy Bypass -File .\HYPEORBIT_TREE.ps1

$ErrorActionPreference = "Stop"

$C = "C:\HYPEORBIT_System"
$D = "D:\HYPEORBIT_Doc"
$E = "E:\LOCAL"

$dirs = @(
  # --- MONSTER: sistem ---
  "$C\core\hermes_orchestrator",
  "$C\core\queue_manager",
  "$C\core\webui_dashboard",
  "$C\broker\broker_service",
  "$C\broker\quarantine",
  "$C\broker\approvals_state",
  "$C\broker\param_locks",
  "$C\sentinel\health_checks",
  "$C\sentinel\kill_switch",
  "$C\sentinel\alerts",
  "$C\mcp\servers",
  "$C\skills_shared\core_skills",
  "$C\skills_shared\custom_skills",
  "$C\models_router\secrets_ref",
  "$C\opencode_ops\active_tickets",
  "$C\opencode_ops\sandbox_work",
  "$C\opencode_ops\test_proofs",
  "$C\logs",
  "$C\backups_sys\snapshots",
  "$C\backups_sys\manifests",

  # --- MONSTER: dokuman ---
  "$D\01_VAULT\00_Haftalik_Not_Defterleri\ARSIV",
  "$D\01_VAULT\01_Icerik_Medya_Marka",
  "$D\01_VAULT\02_Web_SEO_GEO_SaaS",
  "$D\01_VAULT\03_Pazar_B2B_Eticaret_POD",
  "$D\01_VAULT\04_Istihbarat_Trend_Analiz",
  "$D\01_VAULT\05_Yerel_GPU_Medya_Uretimi",
  "$D\01_VAULT\06_Guvenlik_KPI_Sistem",
  "$D\01_VAULT\90_EGITIM",
  "$D\02_MAILBOX_IN\projeler",
  "$D\02_MAILBOX_IN\firmalar",
  "$D\02_MAILBOX_IN\egitim",
  "$D\02_MAILBOX_IN\kararsiz",
  "$D\03_OUTBOX_AJAN",
  "$D\04_INBOX_ONAY",
  "$D\05_GRAPH",
  "$D\06_MEDYA_VE_VERI\ham_karantina",
  "$D\06_MEDYA_VE_VERI\taslak_lowres",
  "$D\06_MEDYA_VE_VERI\final_highres",
  "$D\06_MEDYA_VE_VERI\transkript_analiz",
  "$D\07_PROJELER",
  "$D\08_ARSIV_KANIT",

  # --- TOZ-GAMER ---
  "$E\worker_agent",
  "$E\ollama",
  "$E\comfyui\app",
  "$E\comfyui\workflows_locked",
  "$E\comfyui\models_checkpoints",
  "$E\gpu_models",
  "$E\gpu_work\incoming_jobs",
  "$E\gpu_work\stage1_lowres",
  "$E\gpu_work\stage2_highres",
  "$E\gpu_work\outbox_verified",
  "$E\logs_local"
)

$created = 0
foreach ($d in $dirs) {
  if (-not (Test-Path $d)) {
    New-Item -ItemType Directory -Path $d -Force | Out-Null
    $created++
    Write-Host "[OLUSTURULDU] $d"
  }
}

# Baslangic dosyalari
$files = @{
  "$C\logs\audit.jsonl"              = ""
  "$C\logs\anchors.txt"              = "# HYPEORBIT ANCHOR ZINCIRI (SHA-256)`n"
  "$C\logs\gamer_sync.log"           = ""
  "$C\logs\error.log"                = ""
  "$C\broker\approvals_state\state.json" = "{`"kill_switch`":`"ARMED`",`"gamer_mode`":`"auto_pull`"}"
}
foreach ($k in $files.Keys) {
  if (-not (Test-Path $k)) {
    Set-Content -Path $k -Value $files[$k] -Encoding ascii
    Write-Host "[DOSYA] $k"
  }
}

Write-Host "=========================================================="
Write-Host "HYPEORBIT AGACI HAZIR: $created yeni klasor, $($dirs.Count) hedef"
Write-Host "KANIT: $D\08_ARSIV_KANIT\KANIT_FAZ1_KLASOR_AG.txt"
Write-Host "=========================================================="
