<#
 OPENCODE_KUR.ps1 -- OpenCode CLI kurulumu + proje-disi HERMES/OPENCODE iskeleti (MONSTER)
 Kullanim (YONETICI penceresi):
   powershell -NoProfile -ExecutionPolicy Bypass -File .\OPENCODE_KUR.ps1
 Yapilan:
   1) node/npm kontrolu
   2) npm ile opencode-ai kurulumu (C:\Program Files'a dokunulmaz)
   3) D:\HYPEORBIT_Doc\99_PROJE_DISI\{HERMES,OPENCODE} klasorleri
   4) Persona dosyalari (opencode.md - opencode varsayilan contextPaths'inde okur)
   5) NVIDIA model listesi cekimi (sadece id'ler; anahtar chat'e/dosyaya YAZILMAZ)
   6) opencode --help kesfi + rapor dosyasi
 Kurulum sonrasi: model secimi OZKAN onayi ile tamamlanir (router_config model_id).
 Guvenlik: sadece okuma + kendi klasorlerine yazma; proje sistemine dokunulmaz.
#>
$ErrorActionPreference = "Stop"
$report = New-Object System.Collections.Generic.List[string]
function Log([string]$s) { Write-Host $s; $script:report.Add($s) }

Log "=== OPENCODE_KUR basliyor: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ==="

# --- 1) node/npm ---
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "node bulunamadi - once tools\node PATH'e eklenmeli (GAMER_KUR mantigi)" }
Log "[1] node: $(node -v)  npm: $(npm -v)"

# --- 2) opencode kurulumu ---
if (-not (Get-Command opencode -ErrorAction SilentlyContinue)) {
    Log "[2] opencode-ai kuruluyor (npm install -g opencode-ai) - 1-3 dk surebilir..."
    npm install -g opencode-ai
    if ($LASTEXITCODE -ne 0) { throw "npm kurulum hatasi (exit $LASTEXITCODE)" }
    $prefix = (npm config get prefix).ToString().Trim()
    $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User") + ";$prefix"
    if (-not (Get-Command opencode -ErrorAction SilentlyContinue)) { throw "kurulum yapti ama opencode bulunamadi - prefix: $prefix" }
    Log "[2] prefix PATH'e eklendi: $prefix"
}
$ocVer = (& opencode --version 2>&1 | Out-String).Trim()
Log "[2] opencode: $ocVer"

# --- 3) proje-disi klasorler ---
$base = "D:\HYPEORBIT_Doc\99_PROJE_DISI"
foreach ($d in @("HERMES", "OPENCODE")) { New-Item -ItemType Directory -Force -Path (Join-Path $base $d) | Out-Null }
Log "[3] klasorler hazir: $base\{HERMES,OPENCODE}"

# --- 4) persona dosyalari (opencode.md) ---
$hermesMd = @'
# HERMES - Kisisel Asistan (Proje Disi Oturum)
Sen HERMES'sin: OZKAN'in gunluk asistani. Kibar, net, Turkce konusursun.

## Kaynaklar (proje ici ile AYNI kütüphane)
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

# --- 5) NVIDIA model listesi (sadece id'ler rapora; anahtar hicbir yere yazilmaz) ---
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
$help = (& opencode --help 2>&1 | Out-String)
($help -split "`n" | Select-Object -First 25) | ForEach-Object { Write-Host ("    " + $_) }

# --- 7) rapor ---
$rd = Join-Path $base ("opencode_kurulum_raporu_" + (Get-Date -Format "yyyyMMdd") + ".txt")
$report + @("", "--- opencode --help (tam) ---", $help, "--- NVIDIA model id'leri (" + $models.Count + ") ---") + $models | Set-Content -Path $rd -Encoding UTF8

Log "=== TAMAM ==="
Log "Rapor: $rd"
Log "KULLANIM: cd $base\HERMES  sonra: opencode   (OPENCODE ayni, klasoru degistir)"
Log "SONRAKI ADIM: model secimi (OZKAN onayi) + NVIDIA provider baglamasi + test."
