<#
 OPENCODE_KUR.ps1 v3 -- OpenCode CLI kurulumu + proje-disi HERMES/OPENCODE iskeleti (MONSTER)
 Kullanim (YONETICI penceresi):
   powershell -NoProfile -ExecutionPolicy Bypass -File .\OPENCODE_KUR.ps1
 v3 duzeltmeleri:
   - Native komutlar (npm/opencode) icin EAP korumali Exec yardimcisi
     (npm uyarilari / stderr NativeCommandError ile script'i oldurmaz)
   - Bozuk opencode shim'lerini tespit + otomatik temizlik + taze kurulum
 Yapilan: node/npm kontrol -> opencode kurulum/onarim -> 99_PROJE_DISI klasorleri
          -> persona dosyalari (opencode.md) -> NVIDIA model listesi -> kesif + rapor.
#>
$ErrorActionPreference = "Stop"
$report = New-Object System.Collections.Generic.List[string]
function Log([string]$s) { Write-Host $s; $script:report.Add($s) }

# Native komut calistirici: stderr'i oldurucu hataya cevirmez, cikti + exit code dondurur
function Exec([string]$cmd, [string[]]$argv) {
    $eap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
        $out = (& $cmd @argv 2>&1 | Out-String)
        $code = $LASTEXITCODE
    } finally { $ErrorActionPreference = $eap }
    return @{ out = $out.Trim(); code = $code }
}

# KURAL: npm/opencode yazmalari yalnizca C:\HYPEORBIT_System altina.
# Makine env'i baska bir koku (orn. C:\AI) gosterse bile bu surece gecerli.
$env:npm_config_prefix     = "C:\HYPEORBIT_System\tools\npm-global"
$env:npm_config_cache      = "C:\HYPEORBIT_System\cache\npm"
$env:npm_config_userconfig = "C:\HYPEORBIT_System\config\npmrc"
$env:XDG_CONFIG_HOME       = "C:\HYPEORBIT_System\config"
$env:XDG_DATA_HOME         = "C:\HYPEORBIT_System\data"
$env:XDG_CACHE_HOME        = "C:\HYPEORBIT_System\cache"

Log "=== OPENCODE_KUR v3 basliyor: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ==="

# --- 1) node/npm ---
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "node bulunamadi - once tools\node PATH'e eklenmeli" }
$nv = Exec "node" @("--version"); $npmv = Exec "npm" @("--version")
Log "[1] node: $($nv.out)  npm: $($npmv.out)"

# --- 2) opencode: var mi, calisiyor mu? -> bozuksa temizle + taze kur ---
function Test-Oc {
    $c = Get-Command opencode -ErrorAction SilentlyContinue
    if (-not $c) { return @{ ok = $false; why = "komut yok" } }
    $r = Exec "opencode" @("--version")
    if ($r.code -eq 0 -and $r.out -and $r.out -notmatch "bulamad") { return @{ ok = $true; ver = $r.out; src = $c.Source } }
    return @{ ok = $false; why = "calismiyor (exit $($r.code)): $($r.out)" }
}
$st = Test-Oc
if (-not $st.ok) {
    Log "[2] opencode kullanilamaz: $($st.why)"
    Log "[2] eski shim/ kalintilar temizleniyor + taze kurulum..."
    Exec "npm" @("uninstall", "-g", "opencode-ai") | Out-Null
    $prefix = (Exec "npm" @("config", "get", "prefix")).out
    if ($prefix) {
        Get-ChildItem $prefix -Filter "opencode*" -ErrorAction SilentlyContinue | ForEach-Object {
            Remove-Item $_.FullName -Force -ErrorAction SilentlyContinue
            Log "[2] kalinti silindi: $($_.FullName)"
        }
    }
    Log "[2] npm install -g opencode-ai (1-3 dk)..."
    $ins = Exec "npm" @("install", "-g", "opencode-ai")
    if ($ins.code -ne 0) { Log "[2] npm ciktisi:"; Log $ins.out; throw "npm kurulum hatasi (exit $($ins.code))" }
    $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User") + ";$prefix"
    $st = Test-Oc
    if (-not $st.ok) { Log "[2] kurulum sonrasi hala calismiyor: $($st.why)"; throw "opencode onarilamadi - ciktiyi raporla" }
}
Log "[2] opencode OK: $($st.ver)  [$($st.src)]"

# --- 3) proje-disi klasorler ---
$base = "D:\HYPEORBIT_Doc\99_PROJE_DISI"
foreach ($d in @("HERMES", "OPENCODE")) { New-Item -ItemType Directory -Force -Path (Join-Path $base $d) | Out-Null }
Log "[3] klasorler hazir: $base\{HERMES,OPENCODE}"

# --- 4) persona dosyalari (opencode.md) ---
$hermesMd = @'
# HERMES - Kisisel Asistan (Proje Disi Oturum)
Sen HERMES'sin: OZKAN'in gunluk asistani. Kibar, net, Turkce konusursun.

## Kaynaklar (proje ici ile AYNI kutuphane)
- Vault: D:\HYPEORBIT_Doc\01_VAULT (okuma serbest)
- Skill'ler: C:\HYPEORBIT_System\skills_shared (salt-okunur)
- Kanit arsivi: D:\HYPEORBIT_Doc\08_ARSIV_KANIT (okuma)

## Kurallar (MIMARI_KURALLAR + PROJE_DISI_KULLANIM.md)
- Yazma: YALNIZCA bu klasor (99_PROJE_DISI\HERMES).
- Vault'a kalici yazma veya silme: YOK - her zaman OZKAN onayi.
- Proje sistem dosyalarina (core, broker, sentinel, config): DOKUNMA.
- Proje isine dair talebin varsa: D:\HYPEORBIT_Doc\02_MAILBOX_IN icine tek dosya birak.
- Sirlar (anahtar/sifre/token) asla dosyaya, nota veya loga YAZMAZSIN.
- Kapatiste: kisa ozet raporunu bu klasore yaz (OZKAN okur).
'@
Set-Content -Path (Join-Path $base "HERMES\opencode.md") -Value $hermesMd -Encoding UTF8

$opMd = @'
# OPENCODE - Usta (Proje Disi Oturum)
Sen OPENCODE'sun: teknik tamir, kod ve agir teknik islerin ustasi'sin.

## Kaynaklar
- Vault (okuma): D:\HYPEORBIT_Doc\01_VAULT
- Skill'ler (salt-okunur): C:\HYPEORBIT_System\skills_shared

## Kurallar (MIMARI_KURALLAR §5 + PROJE_DISI_KULLANIM.md)
- Yazma: YALNIZCA bu klasor (99_PROJE_DISI\OPENCODE).
- Kalici karar, silme, proje config degisikligi: YOK - her zaman OZKAN onayi.
- Is bitince IS_RAPORU_<tarih>.md ile kisa rapor birak; son karar OZKAN'in.
- Sirlar asla dosyaya YAZILMAZ.
'@
Set-Content -Path (Join-Path $base "OPENCODE\opencode.md") -Value $opMd -Encoding UTF8
Log "[4] persona dosyalari yazildi: opencode.md (HERMES + OPENCODE)"

# --- 5) NVIDIA model listesi (sadece id'ler; anahtar hicbir yere yazilmaz) ---
$k = [Environment]::GetEnvironmentVariable("NVIDIA_API_KEY", "User")
if (-not $k) { $k = [Environment]::GetEnvironmentVariable("NVIDIA_API_KEY", "Machine") }
if (-not $k) { $k = $env:NVIDIA_API_KEY }
$models = @()
if ($k) {
    try {
        $resp = Invoke-RestMethod "https://integrate.api.nvidia.com/v1/models" -Headers @{ Authorization = "Bearer $k" } -TimeoutSec 15
        $models = @($resp.data | ForEach-Object { $_.id }) | Sort-Object
        Log "[5] NVIDIA model sayisi: $($models.Count)"
    } catch { Log "[5] NVIDIA listeleme HATASI: $($_.Exception.Message)" }
} else { Log "[5] NVIDIA_API_KEY tanimli degil - listeleme atlandi" }
$nemotron = @($models | Where-Object { $_ -match "nemotron" })
Log ("[5] nemotron onerileri: " + $(if ($nemotron.Count) { $nemotron -join ", " } else { "yok" }))

# --- 6) opencode kesif ciktisi ---
Log "[6] opencode --help (ilk 25 satir):"
$help = (Exec "opencode" @("--help")).out
($help -split "`n" | Select-Object -First 25) | ForEach-Object { Write-Host ("    " + $_) }

# --- 7) rapor ---
$rd = Join-Path $base ("opencode_kurulum_raporu_" + (Get-Date -Format "yyyyMMdd") + ".txt")
$report + @("", "--- opencode --help (tam) ---", $help, "--- NVIDIA model id'leri (" + $models.Count + ") ---") + $models | Set-Content -Path $rd -Encoding UTF8

Log "=== TAMAM ==="
Log "Rapor: $rd"
Log "KULLANIM: cd $base\HERMES  sonra: opencode   (OPENCODE ayni, klasoru degistir)"
Log "SONRAKI ADIM: model secimi (OZKAN onayi) + NVIDIA provider baglamasi + test."
