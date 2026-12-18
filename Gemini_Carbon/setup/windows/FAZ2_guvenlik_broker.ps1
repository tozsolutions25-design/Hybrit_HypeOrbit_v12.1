<#
 FAZ 2 - audit/anchors baslatma, ACL ile yazma siniri, sir izolasyonu, sizinti taramasi.
 Kullanim: .\FAZ2_guvenlik_broker.ps1 [-ApplyAcl] [-PromptSecrets] [-SandboxRoot C:\HO_DRYRUN]
 -ApplyAcl     : icacls ile korunan klasorlere 'HYPEORBIT_AGENTS' grubu icin YAZMA REDDI uygular (OZKAN onayi gerekir: guvenlik/kok degisikligi).
 -PromptSecrets: NVIDIA_API_KEY degerini guvenli istemle alir, YALNIZCA kullanici ortam degiskenine yazar (dosya/log'a yazilmaz).
 ACL satirlari Linux sanal ortamda TEST EDILEMEDI (DOGRULANAMADI); canlida kanit dosyasina gercek cikti yazilir.
#>
param([switch]$ApplyAcl, [switch]$PromptSecrets, [string]$SandboxRoot = '', [string]$AgentGroup = 'HYPEORBIT_AGENTS')
. "$PSScriptRoot\HypeOrbit.Common.ps1"
$setup = Split-Path $PSScriptRoot -Parent
$tree = Get-HoTree -SetupDir $setup
$sys = Resolve-HoRoot -Tree $tree -Key 'SYSTEM' -SandboxRoot $SandboxRoot
$doc = Resolve-HoRoot -Tree $tree -Key 'DOC' -SandboxRoot $SandboxRoot
$lines = @(); $fail = 0

# 1) audit/anchors baslatma
# audit.jsonl'in TEK yazari Broker uygulamasidir (zincir DB ile 1:1). Bu betik audit.jsonl'e satir YAZMAZ; yalniz dosyalari olusturur ve anchors.txt'e kurulum capasi koyar.
New-Item -ItemType Directory -Force -Path (Join-Path $sys 'logs') | Out-Null
foreach ($f in @('audit.jsonl', 'anchors.txt')) { $p = Join-Path $sys "logs\$f"; if (-not (Test-Path $p)) { New-Item -ItemType File -Path $p | Out-Null } }
Add-Content -Path (Join-Path $sys 'logs\anchors.txt') -Value ("{0} FAZ2_INIT device=MONSTER" -f (Get-Date).ToUniversalTime().ToString('o')) -Encoding ASCII
$lines += "[OK] audit.jsonl ve anchors.txt hazir; ilk zincir satiri uygulama (Broker) ilk acilista yazar"

# 2) ACL siniri (yalnizca -ApplyAcl)
$protected = @('core', 'broker', 'sentinel', 'mcp', 'skills_shared', 'models_router', 'logs')
if ($ApplyAcl) {
    foreach ($p in $protected) {
        $path = Join-Path $sys $p
        icacls $path /deny "${AgentGroup}:(OI)(CI)(W,WD,AD,DC)" | Out-Null
        $lines += "[INFO] icacls deny-write uygulandi: $path -> grup $AgentGroup (exit=$LASTEXITCODE)"
        if ($LASTEXITCODE -ne 0) { $fail++ }
    }
    $vault = Join-Path $doc '01_VAULT'
    icacls $vault /deny "${AgentGroup}:(OI)(CI)(W,WD,AD,DC)" | Out-Null
    $lines += "[INFO] icacls deny-write uygulandi: $vault (exit=$LASTEXITCODE)"
    # Yetkisiz yazma testi: grup uyesi bir hesapla 'runas' ile denenmelidir (OZKAN elle yapar).
    $lines += "[DOGRULANAMADI] Yetkisiz dogrudan yazma testi bu betikle otomatik yapilamaz: AGENT hesabiyla 'echo x > <korunan>\t.txt' denemesi sonucu elle kanita eklenmeli"
} else {
    $lines += "[ATLANDI] -ApplyAcl verilmedi; ACL degisikligi OZKAN onayi olmadan uygulanmaz"
}

# 3) Sir izolasyonu
if ($PromptSecrets) {
    $sec = Read-Host -AsSecureString 'NVIDIA_API_KEY'
    $plain = [System.Net.NetworkCredential]::new('', $sec).Password
    [Environment]::SetEnvironmentVariable('NVIDIA_API_KEY', $plain, 'User')
    $plain = $null
    $lines += "[OK] NVIDIA_API_KEY kullanici ortam degiskenine yazildi (deger kaydedilmedi/yazdirilmadi)"
} else {
    $has = [bool][Environment]::GetEnvironmentVariable('NVIDIA_API_KEY', 'User')
    $lines += $(if ($has) { '[OK] NVIDIA_API_KEY ortam degiskeni tanimli' } else { '[DOGRULANAMADI] NVIDIA_API_KEY tanimli degil' })
}
Set-Content -Path (Join-Path $sys 'models_router\secrets_ref\SECRETS_REF.txt') -Encoding ASCII -Value @('# Yalnizca degisken ADLARI. Deger yazilmaz.', 'NVIDIA_API_KEY', 'HYPEORBIT_WORKER_TOKEN', 'HYPEORBIT_OWNER_TOKEN')

# 4) Sizinti taramasi
$patterns = @('nvapi-[A-Za-z0-9_\-]{16,}', 'sk-[A-Za-z0-9]{20,}', 'Bearer\s+[A-Za-z0-9._\-]{24,}', '-----BEGIN [A-Z ]*PRIVATE KEY-----')
$hits = @()
# Uc taraf kodlari (tools, node_modules, .git) tarama DISI: bunlar bizim sirti yuzeyimiz
# degil; PEM/Bearer/sk- format ornekleri barindirdikleri icin yalnizca yanlis pozitif uretirler.
$skip = @('\tools\', '\node_modules\', '\.git\')
$scanned = 0
foreach ($root in @($sys, $doc)) {
    Get-ChildItem -Path $root -Recurse -File -ErrorAction SilentlyContinue | Where-Object {
        $f = $_.FullName
        $_.Length -lt 5MB -and -not ($skip | Where-Object { $f -like "*$_*" })
    } | ForEach-Object {
        $scanned++
        foreach ($pt in $patterns) { if (Select-String -Path $_.FullName -Pattern $pt -Quiet) { $hits += "$($_.FullName) <- $pt" } }
    }
}
$lines += "[INFO] tarama kapsami: tools/node_modules/.git HARIC ($scanned dosya tarandi)"
if ($hits.Count -eq 0) { $lines += '[OK] sir sizinti taramasi: bulgu yok' } else { $lines += "[FAIL] sizinti: $($hits -join '; ')"; $fail++ }
$lines += "SONUC: " + $(if ($fail -eq 0) { 'FAZ 2 PASS (DOGRULANAMADI maddeleri haric)' } else { "FAZ 2 FAIL ($fail)" })
Write-HoEvidence -EvidenceDir (Join-Path $doc '08_ARSIV_KANIT') -Name 'KANIT_FAZ2_GUVENLIK_BROKER.txt' -Lines $lines -Device 'MONSTER' | Out-Null
$lines | ForEach-Object { Write-Host $_ }
if ($fail -gt 0) { exit 1 }
