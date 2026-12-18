# =====================================================================
# HO_V12_1_PRECHECK.ps1 v2 -- HypeOrbit V12.1 Canli Durum On Kontrolu
# Salt-okunur: klasor/dosya DEGISTIRMEZ, SILMEZ, KURMAZ.
# Tek yazma: asagidaki KANIT rapor dosyasi.
# Kullanim:  powershell -NoProfile -ExecutionPolicy Bypass -File .\HO_V12_1_PRECHECK.ps1
# Duzeltmeler v2: Write-HO (r cakismasi yok), RootC/RootD (d cakismasi yok),
#                 $sw tanimi, node/python/obsidian/ust kurulum araci taramasi.
# =====================================================================

$ErrorActionPreference = "Continue"
$sw = [System.Diagnostics.Stopwatch]::StartNew()
$script:lines = New-Object System.Collections.Generic.List[string]
$script:cTAMAM = 0; $script:cYOK = 0; $script:cDOG = 0

function Write-HO([string]$k, [string]$v) {
  $s = ("[{0}] {1}" -f $k, $v)
  Write-Host $s
  $script:lines.Add($s)
  switch ($k) {
    "TAMAM" { $script:cTAMAM++ }
    "YOK"   { $script:cYOK++ }
    "DOG"   { $script:cDOG++ }
  }
}
function Section([string]$t) {
  $s = ("`n===== {0} =====" -f $t)
  Write-Host $s
  $script:lines.Add($s)
}
function Check-Path([string]$label, [string]$path) {
  if (Test-Path -LiteralPath $path) { Write-HO "TAMAM" ("{0} -> {1}" -f $label, $path) }
  else { Write-HO "YOK" ("{0} -> {1}" -f $label, $path) }
}
function Test-QuickPort([string]$ip, [int]$port, [int]$ms = 1200) {
  try {
    $c = New-Object System.Net.Sockets.TcpClient
    $t = $c.BeginConnect($ip, $port, $null, $null)
    $ok = $t.AsyncWaitHandle.WaitOne($ms, $false)
    $res = ($ok -and $c.Connected)
    try { $c.Close() } catch {}
    return $res
  } catch { return $false }
}
function Ping-Ok([string]$ip) {
  try {
    $p = New-Object System.Net.NetworkInformation.Ping
    $r = $p.Send($ip, 1200)
    return ($r.Status -eq "Success")
  } catch { return $false }
}

$RootC = "C:\HYPEORBIT_System"
$RootD = "D:\HYPEORBIT_Doc"

# ---------------------------------------------------------------- [1] HOST
Section "1. HOST BILGISI"
Write-HO "BILGI" ("HOSTNAME={0} USER={1}" -f $env:COMPUTERNAME, $env:USERNAME)
Write-HO "BILGI" ("TARIH={0} PS={1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $PSVersionTable.PSVersion.ToString())
if ($env:COMPUTERNAME -ieq "MONSTER") { Write-HO "TAMAM" "Beklenen cihaz adi ile eslesti: MONSTER" }
else { Write-HO "DOG" ("Beklenen: MONSTER -- gercek: " + $env:COMPUTERNAME) }

# ---------------------------------------------------------------- [2] AG
Section "2. AG (MONSTER)"
try {
  $nics = @(Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop |
    Where-Object { $_.IPAddress -notlike "127.*" } |
    Select-Object InterfaceAlias, IPAddress)
  foreach ($n in $nics) { Write-HO "BILGI" ("IPv4: {0} @ {1}" -f $n.IPAddress, $n.InterfaceAlias) }
  if (($nics | ForEach-Object { $_.IPAddress }) -contains "192.168.1.13") { Write-HO "TAMAM" "Beklenen IP mevcut: 192.168.1.13" }
  else { Write-HO "DOG" "Beklenen 192.168.1.13 GORUNMUYOR (DHCP farki olabilir)" }
} catch { Write-HO "DOG" ("IP okunamadi: {0}" -f $_.Exception.Message) }

try {
  $dns = Get-DnsClientServerAddress -AddressFamily IPv4 -ErrorAction Stop |
    Where-Object { $_.ServerAddresses } | ForEach-Object { "$($_.InterfaceAlias):$($_.ServerAddresses -join ',')" }
  Write-HO "BILGI" ("DNS: {0}" -f ($dns -join " | "))
  if (($dns -join " ") -match "94\.140\.14\.14") { Write-HO "TAMAM" "AdGuard DNS kayitli (94.140.14.14)" }
  else { Write-HO "DOG" "AdGuard DNS (94.140.14.14) eslesmedi -- DOGRULANAMADI" }
} catch { Write-HO "DOG" ("DNS okunamadi: {0}" -f $_.Exception.Message) }

try {
  $wlan = & netsh wlan show interfaces 2>&1
  $ssidLine = $wlan | Where-Object { $_ -match "^\s*SSID\s*:" } | Select-Object -First 1
  if ($ssidLine) { Write-HO "BILGI" ("WiFi: {0}" -f ($ssidLine -replace ".*:\s*", "")) }
  else { Write-HO "DOG" "SSID okunamadi (kablolu baglanti veya yerellestirme olabilir)" }
} catch { Write-HO "DOG" "netsh wlan calistirilamadi" }

if (Ping-Ok "192.168.1.1") { Write-HO "TAMAM" "Modem/ gateway 192.168.1.1 PING OK" }
else { Write-HO "YOK" "Modem/ gateway 192.168.1.1 PING FAIL" }

# ---------------------------------------------------------------- [3] DISK
Section "3. DISK ALANLARI"
foreach ($drive in @("C:", "D:", "E:")) {
  $disk = Get-CimInstance Win32_LogicalDisk -Filter ("DeviceID='{0}'" -f $drive) -ErrorAction SilentlyContinue
  if ($disk) {
    $free = [math]::Round($disk.FreeSpace / 1GB, 2)
    $size = [math]::Round($disk.Size / 1GB, 2)
    Write-HO "TAMAM" ("{0} VAR  BOS={1} GB / TOPLAM={2} GB" -f $drive, $free, $size)
    if ($free -lt 20) { Write-HO "YOK" ("{0} bos alan 20 GB altinda!" -f $drive) }
  } else {
    if ($drive -eq "E:") { Write-HO "BILGI" "E: YOK -- Monster'da zorunlu degil (GAMER disi)" }
    else { Write-HO "YOK" ("{0} diski GORUNMUYOR" -f $drive) }
  }
}

# ---------------------------------------------------------------- [4] KOK DIZINLER
Section "4. KOK DIZINLER"
Check-Path "KOK-C" $RootC
Check-Path "KOK-D" $RootD
if (Test-Path -LiteralPath "E:\LOCAL") { Write-HO "TAMAM" "E:\LOCAL mevcut (GAMER kopyasi olabilir)" }
else { Write-HO "BILGI" "E:\LOCAL yok -- beklendi (GAMER kapali)" }

# ---------------------------------------------------------------- [5] C AGACI (V12.1)
Section "5. C:\HYPEORBIT_System ALT AGACI (V12.1 standarti)"
$cDirs = @(
  "$RootC\core", "$RootC\broker", "$RootC\sentinel", "$RootC\mcp",
  "$RootC\skills_shared", "$RootC\automation_templates", "$RootC\automation_templates\n8n_templates",
  "$RootC\models_router", "$RootC\opencode_ops", "$RootC\opencode_ops\sandbox_work",
  "$RootC\logs", "$RootC\backups_sys",
  "$RootC\broker\broker_service", "$RootC\broker\quarantine", "$RootC\broker\approvals_state", "$RootC\broker\param_locks",
  "$RootC\sentinel\health_checks", "$RootC\sentinel\kill_switch", "$RootC\sentinel\alerts",
  "$RootC\skills_shared\00_Ortak_Skills", "$RootC\skills_shared\custom_skills",
  "$RootC\skills_shared\01_Icerik_Medya_Marka_Skills", "$RootC\skills_shared\02_Web_SEO_GEO_SaaS_Skills",
  "$RootC\skills_shared\03_Pazar_Ticaret_Buyume_Skills", "$RootC\skills_shared\04_Istihbarat_Arastirma_Skills",
  "$RootC\skills_shared\05_Yerel_AI_GPU_Skills", "$RootC\skills_shared\06_Guvenlik_Sentinel_Skills"
)
$missingC = 0
foreach ($p in $cDirs) {
  if (Test-Path -LiteralPath $p) { Write-HO "TAMAM" ("KLASOR: {0}" -f $p) }
  else { Write-HO "YOK" ("KLASOR: {0}" -f $p); $missingC++ }
}
Write-HO "OZET" ("C agacinda eksik klasor: {0} / {1}" -f $missingC, $cDirs.Count)

# ---------------------------------------------------------------- [6] D AGACI (V12.1)
Section "6. D:\HYPEORBIT_Doc ALT AGACI (V12.1 standarti)"
Check-Path "SISTEM-REHBERI" "$RootD\00_HypeOrbit_Sistem_Rehberi.md"
$dDirs = @(
  "$RootD\01_VAULT", "$RootD\01_VAULT\00_Ortak_Vault", "$RootD\01_VAULT\00_Haftalik_Not_Defterleri",
  "$RootD\01_VAULT\01_Icerik_Medya_Marka", "$RootD\01_VAULT\02_Web_SEO_GEO_SaaS",
  "$RootD\01_VAULT\03_Pazar_B2B_Eticaret_POD", "$RootD\01_VAULT\04_Istihbarat_Trend_Analiz",
  "$RootD\01_VAULT\05_Yerel_GPU_Medya_Uretimi", "$RootD\01_VAULT\06_Guvenlik_KPI_Sistem",
  "$RootD\01_VAULT\90_EGITIM",
  "$RootD\02_MAILBOX_IN", "$RootD\03_OUTBOX_AJAN", "$RootD\04_INBOX_ONAY",
  "$RootD\05_GRAPH", "$RootD\06_MEDYA_VE_VERI", "$RootD\07_PROJELER", "$RootD\08_ARSIV_KANIT"
)
$missingD = 0
foreach ($p in $dDirs) {
  if (Test-Path -LiteralPath $p) { Write-HO "TAMAM" ("KLASOR: {0}" -f $p) }
  else { Write-HO "YOK" ("KLASOR: {0}" -f $p); $missingD++ }
}
Write-HO "OZET" ("D agacinda eksik klasor: {0} / {1}" -f $missingD, $dDirs.Count)
$gFiles = @(
  "$RootD\05_GRAPH\00_GRAPH_RAPOR.md", "$RootD\05_GRAPH\01_Kopuk_Listesi.md",
  "$RootD\05_GRAPH\02_Tek_Yonlu_Listesi.md", "$RootD\05_GRAPH\03_Hub_Listesi.md",
  "$RootD\05_GRAPH\graph.json", "$RootD\05_GRAPH\graph.sha256"
)
foreach ($p in $gFiles) {
  if (Test-Path -LiteralPath $p) { Write-HO "TAMAM" ("GRAPH: {0}" -f (Split-Path $p -Leaf)) }
  else { Write-HO "YOK" ("GRAPH: {0}" -f (Split-Path $p -Leaf)) }
}
Check-Path "HAFTALIK-DEFTER-2026-W51" "$RootD\01_VAULT\00_Haftalik_Not_Defterleri\2026-W51"

# ---------------------------------------------------------------- [7] LOG / KANIT DOSYALARI
Section "7. LOG, AUDIT VE KANIT DOSYALARI"
$logFiles = @(
  "$RootC\logs\audit.jsonl", "$RootC\logs\anchors.txt", "$RootC\logs\error.log",
  "$RootC\logs\task_plan.md", "$RootC\logs\findings.md", "$RootC\logs\progress.md"
)
foreach ($p in $logFiles) {
  if (Test-Path -LiteralPath $p) {
    $len = (Get-Item -LiteralPath $p).Length
    Write-HO "TAMAM" ("DOSYA: {0} ({1} bayt)" -f $p, $len)
  } else { Write-HO "YOK" ("DOSYA: {0}" -f $p) }
}
if (Test-Path -LiteralPath "$RootC\logs\audit.jsonl") {
  try {
    $lc = (Get-Content -LiteralPath "$RootC\logs\audit.jsonl" | Measure-Object -Line).Lines
    Write-HO "BILGI" ("audit.jsonl satir sayisi: {0}" -f $lc)
    $h = (Get-FileHash -LiteralPath "$RootC\logs\audit.jsonl" -Algorithm SHA256).Hash
    Write-HO "BILGI" ("audit.jsonl SHA-256: {0}" -f $h)
  } catch { Write-HO "DOG" ("audit.jsonl okunamadi: {0}" -f $_.Exception.Message) }
}
$kanitlar = @(
  "$RootD\08_ARSIV_KANIT\KANIT_V12_1_VAULT_VE_AKIS.txt",
  "$RootD\08_ARSIV_KANIT\KANIT_V12_1_TAM_DURUM.txt",
  "$RootD\08_ARSIV_KANIT\00_FINAL_RAPOR.txt"
)
foreach ($p in $kanitlar) {
  if (Test-Path -LiteralPath $p) { Write-HO "TAMAM" ("KANIT: {0}" -f (Split-Path $p -Leaf)) }
  else { Write-HO "YOK" ("KANIT: {0}" -f (Split-Path $p -Leaf)) }
}

# ---------------------------------------------------------------- [8] SHA-256 DOGRULAMA
Section "8. SHA-256 DOGRULAMA (kayitli ozetlerle karsilastirma)"
$expected = @{
  "$RootD\08_ARSIV_KANIT\KANIT_V12_1_VAULT_VE_AKIS.txt" = "C7F0A5CB6414F3289AFCA8E503842E8E0FBE9177F0337087205761CCBDF777BD"
  "$RootD\08_ARSIV_KANIT\KANIT_V12_1_TAM_DURUM.txt"      = "3789F85F69DA18FE5AF995A61EFF971ACC4E60BCF65244919280DC6FB7C76583"
  "$RootD\08_ARSIV_KANIT\00_FINAL_RAPOR.txt"             = "13FD695E99D4B7BFF4DAE84538BDD2E3B523E5E22267F5B7A21114C6016BA65D"
}
foreach ($p in $expected.Keys) {
  $name = Split-Path $p -Leaf
  if (Test-Path -LiteralPath $p) {
    try {
      $h = (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToUpper()
      if ($h -eq $expected[$p]) { Write-HO "TAMAM" ("HASH ESLESTI: {0}" -f $name) }
      else {
        Write-HO "YOK" ("HASH ESLESMEYOR: {0}" -f $name)
        Write-HO "BILGI" ("  beklenen: {0}" -f $expected[$p])
        Write-HO "BILGI" ("  gercek  : {0}" -f $h)
      }
    } catch { Write-HO "DOG" ("HASH hesaplanamadi: {0} -- {1}" -f $name, $_.Exception.Message) }
  } else { Write-HO "DOG" ("HASH icin dosya yok: {0}" -f $name) }
}

# ---------------------------------------------------------------- [9] VAULT & SKILL SAYIMI
Section "9. VAULT / SKILL / REHBER SAYIMLARI"
if (Test-Path -LiteralPath "$RootD\01_VAULT") {
  $md = @(Get-ChildItem -LiteralPath "$RootD\01_VAULT" -Recurse -Filter *.md -File -ErrorAction SilentlyContinue)
  Write-HO "BILGI" ("01_VAULT icindeki .md dosyasi: {0} (kayit: 19+)" -f $md.Count)
  if ($md.Count -ge 19) { Write-HO "TAMAM" "Vault .md sayisi beklentiyi karsiliyor" }
  else { Write-HO "YOK" ("Vault .md sayisi 19'un altinda: {0}" -f $md.Count) }
} else { Write-HO "YOK" "01_VAULT yok -- sayim yapilamadi" }
$rehber = @(Get-ChildItem -LiteralPath $RootD -Recurse -Filter "00_Rehber_*.md" -File -ErrorAction SilentlyContinue)
Write-HO "BILGI" ("00_Rehber_<KLASOR>.md dosyasi: {0}" -f $rehber.Count)
if (Test-Path -LiteralPath "$RootC\skills_shared") {
  $skills = @(Get-ChildItem -LiteralPath "$RootC\skills_shared" -Recurse -Filter "skill.md" -File -ErrorAction SilentlyContinue)
  Write-HO "BILGI" ("skills_shared icindeki skill.md: {0} (kayit: 8 paket)" -f $skills.Count)
  if ($skills.Count -ge 8) { Write-HO "TAMAM" "8 skill paketi eslesiyor" }
  else { Write-HO "YOK" ("Skill paketi 8'in altinda: {0}" -f $skills.Count) }
}

# ---------------------------------------------------------------- [10] CONFIG JSON'LAR
Section "10. KANONIK CONFIG DOSYALARI"
$cfg = @(
  @("config_master.json", "$RootC\core\config_master.json"),
  @("router_config.json",  "$RootC\models_router\router_config.json"),
  @("mcp_registry.json",   "$RootC\mcp\mcp_registry.json"),
  @("registry_skills.json","$RootC\skills_shared\registry_skills.json")
)
foreach ($x in $cfg) { Check-Path $x[0] $x[1] }

# ---------------------------------------------------------------- [11] ARACLAR (derin tarama)
Section "11. GEREKLI ARACLAR (derin tarama)"
foreach ($name in @("python", "node", "npm", "git", "n8n", "winget", "scoop", "choco", "docker", "pwsh")) {
  $g = Get-Command $name -ErrorAction SilentlyContinue
  if ($g) {
    $ver = ""
    try { $ver = (& $name --version 2>&1 | Select-Object -First 1).ToString().Trim() } catch { $ver = "surum okunamadi" }
    Write-HO "TAMAM" ("{0} VAR -> {1}" -f $name, $ver)
  } else { Write-HO "YOK" ("{0} PATH'te YOK" -f $name) }
}
Write-HO "BILGI" "--- PATH disi olasi kurulum yerleri ---"
$known = @(
  @("node", "$env:ProgramFiles\nodejs\node.exe"),
  @("node", "$env:LOCALAPPDATA\Programs\nodejs\node.exe"),
  @("node", "$env:APPDATA\nvm\v6\node.exe"),
  @("node", "$env:LOCALAPPDATA\fnm_multishells"),
  @("node", "$env:LOCALAPPDATA\Volta\bin\node.exe"),
  @("node", "$env:LOCALAPPDATA\scoop\apps\nodejs\current\node.exe"),
  @("python","$env:ProgramFiles\Python314\python.exe"),
  @("python","$env:ProgramFiles\Python313\python.exe"),
  @("python","$env:ProgramFiles\Python312\python.exe"),
  @("python","$env:LOCALAPPDATA\Programs\Python\Python314\python.exe"),
  @("python","$env:LOCALAPPDATA\Programs\Python\Python312\python.exe"),
  @("obsidian","$env:LOCALAPPDATA\Obsidian\Obsidian.exe"),
  @("obsidian","$env:LOCALAPPDATA\Programs\Obsidian\Obsidian.exe"),
  @("obsidian","$env:ProgramFiles\Obsidian\Obsidian.exe"),
  @("pgadmin", "$env:ProgramFiles\pgAdmin 4\runtime\pgAdmin4.exe")
)
foreach ($k in $known) {
  if (Test-Path -LiteralPath $k[1]) { Write-HO "TAMAM" ("BULUNDU [{0}]: {1}" -f $k[0], $k[1]) }
}
$py = Get-Command py -ErrorAction SilentlyContinue
if ($py) {
  $pv = (& py -V 2>&1 | Select-Object -First 1).ToString().Trim()
  Write-HO "TAMAM" ("py baslatıcı VAR -> {0}" -f $pv)
}

# ---------------------------------------------------------------- [12] SERVIS / PORT
Section "12. SERVISLER VE DINLEYEN PORTLAR"
$svcs = Get-Service -ErrorAction SilentlyContinue | Where-Object { $_.Name -match "postgres|ollama|comfy|docker|mysql" }
if ($svcs) { $svcs | ForEach-Object { Write-HO "BILGI" ("SERVIS: {0} = {1}" -f $_.Name, $_.Status) } }
else { Write-HO "BILGI" "postgres/ollama/comfy/docker servisi YOK (kurulmamis olabilir)" }

try {
  $listen = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
    Where-Object { $_.LocalPort -in @(3000, 5173, 5432, 8188, 11434, 5080, 8080) } |
    Select-Object -ExpandProperty LocalPort -Unique | Sort-Object
  if ($listen) { Write-HO "BILGI" ("Dinleyen portlar: {0}" -f ($listen -join ", ")) }
  else { Write-HO "BILGI" "3000/5173/5432/8188/11434/5080/8080 portlarinda DINLEYEN YOK" }
} catch { Write-HO "DOG" ("Port taramasi okunamadi: {0}" -f $_.Exception.Message) }

# ---------------------------------------------------------------- [13] GAMER
Section "13. GAMER ON KONTROLU (su an KAPALI olmali)"
if (Ping-Ok "192.168.1.100") { Write-HO "TAMAM" "GAMER 192.168.1.100 PING OK (acik!)" }
else { Write-HO "BILGI" "GAMER 192.168.1.100 PING YOK -- BEKLENEN DURUM (kapali)" }
foreach ($port in @(5080, 8188, 11434)) {
  if (Test-QuickPort "192.168.1.100" $port) { Write-HO "TAMAM" ("GAMER port {0} ACIK" -f $port) }
  else { Write-HO "BILGI" ("GAMER port {0} KAPALI -- BEKLENEN DURUM" -f $port) }
}

# ---------------------------------------------------------------- [14] TEMIZLIK ADAYLARI
Section "14. TEMIZLIK ADAYLARI (sadece VAR/YOK -- HICBIR SEY SILINMEZ)"
$candidates = @(
  "C:\AI", "C:\HypeOrbit",
  "C:\Users\agents", "C:\Users\hobroker",
  "C:\Users\$env:USERNAME\Documents\apk",
  "C:\Users\$env:USERNAME\Documents\ChatGPT",
  "C:\Users\$env:USERNAME\Documents\Codex",
  "C:\Users\$env:USERNAME\Documents\Ozel Office Sablonlari",
  "C:\Users\$env:USERNAME\Documents\PowerShell",
  "C:\Program Files (x86)\MSBuild",
  "C:\Program Files\Perplexity"
)
foreach ($p in $candidates) {
  if (Test-Path -LiteralPath $p) { Write-HO "BILGI" ("ADAY VAR : {0}" -f $p) }
  else { Write-HO "BILGI" ("ADAY YOK: {0}" -f $p) }
}

# ---------------------------------------------------------------- [15] OZET + KANIT YAZIMI
Section "15. OZET"
Write-HO "OZET" ("TAMAM={0}  YOK={1}  DOGRULANAMADI={2}  sure={3} sn" -f $script:cTAMAM, $script:cYOK, $script:cDOG, [math]::Round($sw.Elapsed.TotalSeconds, 1))

$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$outDir = $null
if (Test-Path -LiteralPath "$RootD\08_ARSIV_KANIT") { $outDir = "$RootD\08_ARSIV_KANIT" }
elseif (Test-Path -LiteralPath $RootD) { $outDir = $RootD }
else { $outDir = "$env:USERPROFILE\Desktop" }
$outPath = Join-Path $outDir ("KANIT_V12_1_PRECHECK_{0}.txt" -f $stamp)
try {
  $header = @(
    "# HYPEORBIT V12.1 PRECHECK KANIT RAPORU (v2)",
    "# Cihaz: $env:COMPUTERNAME | Kullanici: $env:USERNAME",
    "# Tarih: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')",
    "# Betik: HO_V12_1_PRECHECK.ps1 v2 (salt-okunur, tek yazma bu rapordur)",
    ""
  )
  [System.IO.File]::WriteAllLines($outPath, ($header + $script:lines), (New-Object System.Text.UTF8Encoding($false)))
  $rh = (Get-FileHash -LiteralPath $outPath -Algorithm SHA256).Hash
  Write-HO "KANIT" ("Rapor yazildi: {0}" -f $outPath)
  Write-HO "KANIT" ("Rapor SHA-256: {0}" -f $rh)
  Write-Host ""
  Write-Host ("KANIT DOSYASI: {0}" -f $outPath)
  Write-Host ("KANIT SHA-256: {0}" -f $rh)
} catch {
  Write-HO "DOG" ("Rapor dosyasi yazilamadi: {0}" -f $_.Exception.Message)
}
Write-Host ""
Write-Host "SON: Bu ciktiyi (veya KANIT dosyasini) oldugu gibi ilet."
