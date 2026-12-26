# MONSTER NON-GAMER / NO-TAILSCALE READ-ONLY EVIDENCE RUN
# Yazma yalnizca C:\HYPEORBIT_System\_KANIT altindaki raporlardir.
# GAMER, Tailscale, restart, ACL/firewall, SSH, skill tasima, ENV ve guc degisikligi YOK.

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8

function Write-TextReport {
    param([string]$atPath, [string]$atText)
    $atParent = Split-Path -Parent $atPath
    if (-not (Test-Path -LiteralPath $atParent)) {
        New-Item -ItemType Directory -Path $atParent -Force | Out-Null
    }
    [IO.File]::WriteAllText($atPath, $atText, [Text.UTF8Encoding]::new($false))
}

function Get-HttpProbe {
    param([string]$atUrl)
    try {
        $atResponse = Invoke-WebRequest -Uri $atUrl -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
        $atBody = [string]$atResponse.Content
        if ($atBody.Length -gt 500) { $atBody = $atBody.Substring(0, 500) + '...' }
        $atResult = [pscustomobject]@{
            Url = $atUrl
            Ok = $true
            Status = [int]$atResponse.StatusCode
            Body = $atBody
            Error = ''
        }
    } catch {
        $atResult = [pscustomobject]@{
            Url = $atUrl
            Ok = $false
            Status = 0
            Body = ''
            Error = $_.Exception.Message
        }
    }
    return $atResult
}

function Get-RegularFiles {
    param([string]$atRoot)
    $atFiles = @()
    if (-not (Test-Path -LiteralPath $atRoot -PathType Container -ErrorAction SilentlyContinue)) { return $atFiles }
    $atStack = New-Object System.Collections.Stack
    $atStack.Push($atRoot)
    while ($atStack.Count -gt 0) {
        $atCurrent = $atStack.Pop()
        try { $atItems = @(Get-ChildItem -LiteralPath $atCurrent -Force -ErrorAction Stop) }
        catch { continue }
        foreach ($atItem in $atItems) {
            $atIsLink = (($atItem.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0)
            if ($atIsLink) { continue }
            if ($atItem.PSIsContainer) {
                $atStack.Push($atItem.FullName)
            } else {
                $atPrefix = $atRoot.TrimEnd([char]92) + '\'
                if ($atItem.FullName.StartsWith($atPrefix, [StringComparison]::OrdinalIgnoreCase)) {
                    $atRelative = $atItem.FullName.Substring($atPrefix.Length)
                } else {
                    $atRelative = $atItem.Name
                }
                $atFiles += [pscustomobject]@{
                    FullName = $atItem.FullName
                    RelativePath = $atRelative
                    Length = $atItem.Length
                }
            }
        }
    }
    return $atFiles
}

function Get-Sha256 {
    param([string]$atPath)
    try {
        $atHash = Get-FileHash -LiteralPath $atPath -Algorithm SHA256 -ErrorAction Stop
        return $atHash.Hash
    } catch {
        return ''
    }
}

$atRunStamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$atRunRoot = 'C:\HYPEORBIT_System'
$atRunEvidence = Join-Path $atRunRoot '_KANIT'
$atRunDir = Join-Path $atRunEvidence ('MONSTER_NON_GAMER_' + $atRunStamp)
$atRunSummary = @('MONSTER NON-GAMER / NO-TAILSCALE READ-ONLY RUN', 'DEGISIKLIK_YAPILMADI')

$atIsAdmin = $false
try {
    $atWindowsIdentity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $atWindowsPrincipal = [Security.Principal.WindowsPrincipal]::new($atWindowsIdentity)
    $atIsAdmin = $atWindowsPrincipal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
} catch {
    $atIsAdmin = $false
}
$atRunSummary += 'YONETICI=' + $atIsAdmin

# T9: panel BAT/log/process/listener/health; restart YOK.
$atPanelBat = 'C:\HYPEORBIT_System\tools\hypeorbit\HypeOrbitPanel.bat'
$atPanelLog = 'C:\HYPEORBIT_System\logs\PANEL_RESTART.log'
$atPanelReport = Join-Path $atRunDir 'T9_panel_rapor.txt'
$atPanelLines = @('T9_PANEL_RAPORU', 'DEGISIKLIK_YAPILMADI')
if (Test-Path -LiteralPath $atPanelBat) {
    $atPanelBatItem = Get-Item -LiteralPath $atPanelBat -Force -ErrorAction Stop
    $atPanelLines += "BAT=$($atPanelBatItem.FullName)"
    $atPanelLines += "BAT_LENGTH=$($atPanelBatItem.Length)"
    $atPanelLines += 'BAT_SHA256=' + (Get-Sha256 -atPath $atPanelBat)
    try {
        $atPanelBatText = Get-Content -LiteralPath $atPanelBat -Raw -ErrorAction Stop
        $atPanelBatLines = @($atPanelBatText -split '\r?\n' | Where-Object { $_ -match '(?i)(next start|taskkill|cd |8710|192\.168|HypeOrbit|PANEL)' } | ForEach-Object {
            if ($_ -match '(?i)(token|secret|password|api[_-]?key|database_url)') { '<MASKLI>' } else { $_ }
        })
        $atPanelLines += 'BAT_RELEVANT_LINES:'
        $atPanelLines += $atPanelBatLines
    } catch {
        $atPanelLines += 'BAT_READ_ERROR=' + $_.Exception.Message
    }
} else {
    $atPanelLines += 'BAT_YOK=' + $atPanelBat
}
if (Test-Path -LiteralPath $atPanelLog) {
    $atPanelLogItem = Get-Item -LiteralPath $atPanelLog -Force -ErrorAction Stop
    $atPanelLines += "LOG=$($atPanelLogItem.FullName)"
    $atPanelLines += "LOG_LAST_WRITE=$($atPanelLogItem.LastWriteTime)"
    $atPanelLines += "LOG_AGE_MINUTES=$([math]::Round(((Get-Date) - $atPanelLogItem.LastWriteTime).TotalMinutes, 2))"
    try {
        $atPanelLogText = Get-Content -LiteralPath $atPanelLog -Raw -ErrorAction Stop
        $atPanelLogSafe = @($atPanelLogText -split '\r?\n' | Select-Object -Last 100 | ForEach-Object {
            if ($_ -match '(?i)(token|secret|password|api[_-]?key|database_url)') { '<MASKLI>' } else { $_ }
        })
        $atPanelLines += 'LOG_CONTENT_LAST_100:'
        $atPanelLines += $atPanelLogSafe
    } catch {
        $atPanelLines += 'LOG_READ_ERROR=' + $_.Exception.Message
    }
} else {
    $atPanelLines += 'LOG_YOK=' + $atPanelLog
}
try {
    $atAllProcesses = @(Get-CimInstance Win32_Process -ErrorAction Stop)
    $atPanelProcesses = @($atAllProcesses | Where-Object { $_.CommandLine -match '(?i)(next start|HypeOrbitPanel|192\.168\.1\.13.*8710)' })
    $atPanelLines += "PANEL_PROCESS_COUNT=$($atPanelProcesses.Count)"
    foreach ($atPanelProcess in $atPanelProcesses) {
        $atPanelLines += "PROCESS PID=$($atPanelProcess.ProcessId) NAME=$($atPanelProcess.Name) PARENT=$($atPanelProcess.ParentProcessId) COMMAND=$($atPanelProcess.CommandLine)"
        $atPanelParent = @($atAllProcesses | Where-Object { $_.ProcessId -eq $atPanelProcess.ParentProcessId } | Select-Object -First 1)
        if ($atPanelParent.Count -gt 0) {
            $atPanelLines += "PARENT PID=$($atPanelParent[0].ProcessId) NAME=$($atPanelParent[0].Name) COMMAND=$($atPanelParent[0].CommandLine)"
        }
    }
} catch {
    $atPanelLines += 'PROCESS_ERROR=' + $_.Exception.Message
}
try {
    $atNetstatLines = @(& netstat.exe -ano -p tcp 2>&1 | Where-Object { "$_" -match ':8710|:9120' })
    $atPanelLines += 'NETSTAT_8710_9120:'
    $atPanelLines += $atNetstatLines
} catch {
    $atPanelLines += 'NETSTAT_ERROR=' + $_.Exception.Message
}
foreach ($atPanelUrl in @('http://192.168.1.13:8710/api/health', 'http://127.0.0.1:8710/api/health')) {
    $atPanelProbe = Get-HttpProbe -atUrl $atPanelUrl
    $atPanelLines += "HTTP $($atPanelProbe.Url) OK=$($atPanelProbe.Ok) STATUS=$($atPanelProbe.Status) BODY=$($atPanelProbe.Body) ERROR=$($atPanelProbe.Error)"
}
$atPanelLines += 'T9_DURUM=ACIK; log/process/listener/health kanitlari birlestirilmeli; otomatik restart YOK.'
Write-TextReport -atPath $atPanelReport -atText ($atPanelLines -join [Environment]::NewLine)
$atRunSummary += 'T9_RAPOR=' + $atPanelReport

# T11: yalniz gercek klasorleri karsilastir; junction'lara dokunma.
$atSkillLocal = 'C:\HYPEORBIT_System\hermes-home\skills'
$atSkillShared = 'C:\HYPEORBIT_System\skills_shared'
$atSkillReport = Join-Path $atRunDir 'T11_sapma_rapor.txt'
$atSkillCsv = Join-Path $atRunDir 'T11_sapma_rapor.csv'
$atSkillLines = @('T11_SKILLS_RAPORU', 'DEGISIKLIK_YAPILMADI')
$atSkillRows = @()
$atSkillJunction = 0
$atSkillBroken = 0
$atSkillReal = 0
if (-not (Test-Path -LiteralPath $atSkillLocal -PathType Container)) {
    $atSkillLines += 'LOCAL_SKILLS_YOK=' + $atSkillLocal
} else {
    try { $atSkillChildren = @(Get-ChildItem -LiteralPath $atSkillLocal -Force -ErrorAction Stop) }
    catch {
        $atSkillChildren = @()
        $atSkillLines += 'LOCAL_LIST_ERROR=' + $_.Exception.Message
    }
    foreach ($atSkillChild in $atSkillChildren) {
        $atSkillIsLink = (($atSkillChild.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0)
        if ($atSkillIsLink) {
            $atSkillJunction++
            if (-not (Test-Path -LiteralPath $atSkillChild.FullName -PathType Container -ErrorAction SilentlyContinue)) { $atSkillBroken++ }
            continue
        }
        if (-not $atSkillChild.PSIsContainer) { continue }
        $atSkillReal++
        $atSkillName = $atSkillChild.Name
        $atSkillLocalDir = $atSkillChild.FullName
        $atSkillSharedDir = Join-Path $atSkillShared $atSkillName
        $atSkillRow = [pscustomobject]@{
            Name = $atSkillName
            Type = 'GERCEK'
            LocalFiles = 0
            SharedFiles = 0
            Status = ''
            Differences = ''
        }
        $atSkillLocalFiles = @(Get-RegularFiles -atRoot $atSkillLocalDir)
        $atSkillRow.LocalFiles = $atSkillLocalFiles.Count
        if (-not (Test-Path -LiteralPath $atSkillSharedDir -PathType Container)) {
            $atSkillRow.Status = 'HEVAZ'
            $atSkillLines += "$atSkillName|HEVAZ|YEREL=$($atSkillLocalFiles.Count)|SHARED=0"
        } else {
            $atSkillSharedFiles = @(Get-RegularFiles -atRoot $atSkillSharedDir)
            $atSkillRow.SharedFiles = $atSkillSharedFiles.Count
            $atSkillLocalMap = @{}
            $atSkillSharedMap = @{}
            $atSkillAllPaths = @{}
            foreach ($atSkillFile in $atSkillLocalFiles) { $atSkillLocalMap[$atSkillFile.RelativePath] = $atSkillFile }
            foreach ($atSkillFile in $atSkillSharedFiles) {
                $atSkillSharedMap[$atSkillFile.RelativePath] = $atSkillFile
                $atSkillAllPaths[$atSkillFile.RelativePath] = $true
            }
            foreach ($atSkillPath in $atSkillLocalMap.Keys) { $atSkillAllPaths[$atSkillPath] = $true }
            $atSkillDiffs = @()
            foreach ($atSkillPath in $atSkillAllPaths.Keys) {
                $atSkillLocalFile = $atSkillLocalMap[$atSkillPath]
                $atSkillSharedFile = $atSkillSharedMap[$atSkillPath]
                if ($null -eq $atSkillLocalFile) {
                    $atSkillDiffs += "$atSkillPath|YOK_YEREL|SHARED_LENGTH=$($atSkillSharedFile.Length)"
                    continue
                }
                if ($null -eq $atSkillSharedFile) {
                    $atSkillDiffs += "$atSkillPath|YOK_SHARED|YEREL_LENGTH=$($atSkillLocalFile.Length)"
                    continue
                }
                $atSkillLocalHash = Get-Sha256 -atPath $atSkillLocalFile.FullName
                $atSkillSharedHash = Get-Sha256 -atPath $atSkillSharedFile.FullName
                if ($atSkillLocalHash -eq '' -or $atSkillSharedHash -eq '') {
                    $atSkillDiffs += "$atSkillPath|HASH_OKUMA_HATASI"
                    continue
                }
                if ($atSkillLocalHash -ne $atSkillSharedHash) { $atSkillDiffs += "$atSkillPath|HASH_FARKLI" }
            }
            $atSkillRow.Status = if ($atSkillDiffs.Count -eq 0) { 'AYNI' } else { 'FARKLI' }
            $atSkillRow.Differences = ($atSkillDiffs -join '; ')
            $atSkillLines += "$atSkillName|$($atSkillRow.Status)|YEREL=$($atSkillLocalFiles.Count)|SHARED=$($atSkillSharedFiles.Count)|FARK=$($atSkillDiffs.Count)"
            foreach ($atSkillDiff in $atSkillDiffs) { $atSkillLines += '  ' + $atSkillDiff }
        }
        $atSkillRows += $atSkillRow
    }
}
$atSkillSameRows = @($atSkillRows | Where-Object { $_.Status -eq 'AYNI' })
$atSkillDifferentRows = @($atSkillRows | Where-Object { $_.Status -eq 'FARKLI' })
$atSkillMissingRows = @($atSkillRows | Where-Object { $_.Status -eq 'HEVAZ' })
$atSkillLines += "GERCEK_KLASOR=$atSkillReal"
$atSkillLines += "JUNCTION_OK=$($atSkillJunction - $atSkillBroken)"
$atSkillLines += "JUNCTION_KIRIK=$atSkillBroken"
$atSkillLines += "AYNI=$($atSkillSameRows.Count)"
$atSkillLines += "FARKLI=$($atSkillDifferentRows.Count)"
$atSkillLines += "HEVAZ=$($atSkillMissingRows.Count)"
$atSkillLines += 'T11_DURUM=ACIK; kopya/junction degisikligi YOK; farklarin kaynagi karari ayri onay gerektirir.'
Write-TextReport -atPath $atSkillReport -atText ($atSkillLines -join [Environment]::NewLine)
if ($atSkillRows.Count -gt 0) {
    try {
        $atSkillRows | Export-Csv -LiteralPath $atSkillCsv -NoTypeInformation -Encoding UTF8 -ErrorAction Stop
        $atSkillLines += 'CSV=' + $atSkillCsv
        Write-TextReport -atPath $atSkillReport -atText ($atSkillLines -join [Environment]::NewLine)
    } catch {
        $atSkillLines += 'CSV_ERROR=' + $_.Exception.Message
        Write-TextReport -atPath $atSkillReport -atText ($atSkillLines -join [Environment]::NewLine)
    }
}
$atRunSummary += "T11_GERCEK=$atSkillReal JUNCTION_OK=$($atSkillJunction - $atSkillBroken) JUNCTION_KIRIK=$atSkillBroken AYNI=$($atSkillSameRows.Count) FARKLI=$($atSkillDifferentRows.Count) HEVAZ=$($atSkillMissingRows.Count)"
$atRunSummary += 'T11_RAPOR=' + $atSkillReport

# B0/ENV: degerleri yazdirmaz, yalniz VAR/YOK ve uzunluk raporlar.
$atEnvNames = @('OLLAMA_BASE_URL', 'OLLAMA_MODEL', 'TOZ_GAMER_BRIDGE_URL', 'HYPEORBIT_ROOT', 'HO_SEED_DEMO', 'HO_HMAC_SECRET', 'DATABASE_URL')
$atEnvFiles = @(
    'C:\HYPEORBIT_System\tools\_GAMER_PAKET\Hybrit_HypeOrbit_v12.1\Gemini_Carbon\.env',
    'D:\HYPEORBIT_Doc\07_PROJELER\Hybrit_HypeOrbit_v12.1\Gemini_Carbon\.env'
)
$atEnvReport = Join-Path $atRunDir 'env_sonuc.txt'
$atEnvLines = @('B0_ENV_RAPORU', 'DEGER_MASKLI; DEGISIKLIK_YAPILMADI')
foreach ($atEnvName in $atEnvNames) {
    $atEnvLine = $atEnvName
    foreach ($atEnvScope in @('Process', 'User', 'Machine')) {
        $atEnvValue = [Environment]::GetEnvironmentVariable($atEnvName, $atEnvScope)
        if ([string]::IsNullOrEmpty($atEnvValue)) { $atEnvLine += " | $atEnvScope=YOK" } else { $atEnvLine += " | $atEnvScope=VAR(len=$($atEnvValue.Length))" }
    }
    $atEnvLines += $atEnvLine
}
foreach ($atEnvFile in $atEnvFiles) {
    $atEnvLines += 'FILE=' + $atEnvFile
    if (-not (Test-Path -LiteralPath $atEnvFile -PathType Leaf)) {
        $atEnvLines += 'ENV_FILE_YOK'
        continue
    }
    try { $atEnvContent = Get-Content -LiteralPath $atEnvFile -Raw -ErrorAction Stop }
    catch {
        $atEnvLines += 'ENV_FILE_READ_ERROR=' + $_.Exception.Message
        continue
    }
    foreach ($atEnvName in $atEnvNames) {
        $atEnvPattern = '(?m)^\s*(?:export\s+)?' + [regex]::Escape($atEnvName) + '\s*=\s*(.*)$'
        $atEnvMatch = [regex]::Match($atEnvContent, $atEnvPattern)
        if ($atEnvMatch.Success) {
            $atEnvRawValue = $atEnvMatch.Groups[1].Value.Trim()
            $atEnvLines += "$atEnvName=VAR(len=$($atEnvRawValue.Length)) <MASKLI>"
        } else {
            $atEnvLines += "$atEnvName=YOK"
        }
    }
}
$atEnvLines += 'ENV_DURUM=ACIK; eksik degerler bu blokta otomatik yazilmaz.'
Write-TextReport -atPath $atEnvReport -atText ($atEnvLines -join [Environment]::NewLine)
$atRunSummary += 'ENV_RAPOR=' + $atEnvReport

# T12: guc/ag salt-okunur goruntusu; powercfg /change ve DHCP degisikligi YOK.
$atPowerReport = Join-Path $atRunDir 'T12_guc_raporu.txt'
$atPowerLines = @('T12_GUC_AG_RAPORU', 'DEGISIKLIK_YAPILMADI', 'YONETICI=' + $atIsAdmin)
try { $atPowerLines += (& powercfg.exe /a 2>&1) } catch { $atPowerLines += 'POWERCFG_A_ERROR=' + $_.Exception.Message }
try { $atPowerLines += (& powercfg.exe /waketimers 2>&1) } catch { $atPowerLines += 'POWERCFG_WAKE_ERROR=' + $_.Exception.Message }
try { $atPowerLines += (& powercfg.exe /query SCHEME_CURRENT SUB_SLEEP STANDBYAC 2>&1) } catch { $atPowerLines += 'POWERCFG_AC_ERROR=' + $_.Exception.Message }
try { $atPowerLines += (& powercfg.exe /query SCHEME_CURRENT SUB_SLEEP STANDBYDCS 2>&1) } catch { $atPowerLines += 'POWERCFG_DCS_ERROR=' + $_.Exception.Message }
try { $atPowerLines += (& powercfg.exe /query SCHEME_CURRENT SUB_SLEEP ALLOWREMOTEADMIN 2>&1) } catch { $atPowerLines += 'POWERCFG_REMOTE_ERROR=' + $_.Exception.Message }
try {
    $atPowerLines += (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop | Select-Object InterfaceAlias, IPAddress, PrefixLength | Format-Table -AutoSize | Out-String)
} catch {
    $atPowerLines += 'NET_IP_ERROR=' + $_.Exception.Message
}
try {
    $atPowerLines += (Get-DnsClientServerAddress -AddressFamily IPv4 -ErrorAction Stop | Select-Object InterfaceAlias, ServerAddresses | Format-Table -AutoSize | Out-String)
} catch {
    $atPowerLines += 'NET_DNS_ERROR=' + $_.Exception.Message
}
$atPowerLines += 'DHCP_REZERVASYONU=ROUTER_YONETIMI; bu blok degisiklik yapmaz.'
$atPowerLines += 'T12_DURUM=ACIK; explicit EVET + yonetici guard olmadan powercfg /change YOK.'
Write-TextReport -atPath $atPowerReport -atText ($atPowerLines -join [Environment]::NewLine)
$atRunSummary += 'T12_RAPOR=' + $atPowerReport

# Notebook cikarimi: manifest, dosya sayisi, error CSV ve ipynb JSON kontrolu; kod calistirma YOK.
$atNbRoot = 'D:\NB'
$atNbManifest = Join-Path $atNbRoot '01_raw_nb\nb_extract_manifest.csv'
$atNbReport = Join-Path $atRunDir 'notebook_raporu.txt'
$atNbLines = @('NOTEBOOK_CIKARIMI_RAPORU', 'DEGISIKLIK_YAPILMADI', 'KULLANICI_BIDIRIMI=Cikarilan:7307|Atlanan:0|YenidenAdlandirilan:0|Hata:0|Toplam:7307')
$atNbFiles = @()
$atNbManifestRows = @()
if (Test-Path -LiteralPath $atNbRoot -PathType Container) {
    $atNbFiles = @(Get-RegularFiles -atRoot $atNbRoot)
    $atNbLines += "DISK_FILES=$($atNbFiles.Count)"
    $atNbExtensions = @($atNbFiles | Group-Object { [IO.Path]::GetExtension($_.FullName).ToLowerInvariant() })
    foreach ($atNbExtension in $atNbExtensions) { $atNbLines += "EXT=$($atNbExtension.Name) COUNT=$($atNbExtension.Count)" }
    $atNbErrorCsv = @($atNbFiles | Where-Object { $_.FullName -match '(?i)(error|hata).*\.csv$' })
    $atNbLines += "ERROR_CSV_COUNT=$($atNbErrorCsv.Count)"
    foreach ($atNbErrorFile in $atNbErrorCsv) { $atNbLines += "ERROR_CSV=$($atNbErrorFile.FullName) LENGTH=$($atNbErrorFile.Length)" }
    if (Test-Path -LiteralPath $atNbManifest -PathType Leaf) {
        try {
            $atNbManifestRows = @(Import-Csv -LiteralPath $atNbManifest -ErrorAction Stop)
            $atNbLines += "MANIFEST_ROWS=$($atNbManifestRows.Count)"
            if ($atNbManifestRows.Count -gt 0) {
                $atNbHeaders = @($atNbManifestRows[0].PSObject.Properties.Name)
                $atNbLines += 'MANIFEST_COLUMNS=' + ($atNbHeaders -join ',')
                $atNbErrorColumns = @($atNbHeaders | Where-Object { $_ -match '(?i)(error|hata|status|durum)' })
                foreach ($atNbColumn in $atNbErrorColumns) {
                    $atNbNonEmpty = 0
                    foreach ($atNbRow in $atNbManifestRows) {
                        $atNbProperty = $atNbRow.PSObject.Properties[$atNbColumn]
                        if ($atNbProperty -and -not [string]::IsNullOrWhiteSpace([string]$atNbProperty.Value)) { $atNbNonEmpty++ }
                    }
                    $atNbLines += "MANIFEST_COLUMN=$atNbColumn NONEMPTY=$atNbNonEmpty"
                }
            }
        } catch {
            $atNbLines += 'MANIFEST_ERROR=' + $_.Exception.Message
        }
    } else {
        $atNbLines += 'MANIFEST_YOK=' + $atNbManifest
    }
    $atNbNotebookCount = 0
    $atNbInvalidNotebook = 0
    foreach ($atNbFile in $atNbFiles) {
        if ([IO.Path]::GetExtension($atNbFile.FullName) -ieq '.ipynb') {
            $atNbNotebookCount++
            try {
                $null = (Get-Content -LiteralPath $atNbFile.FullName -Raw -ErrorAction Stop | ConvertFrom-Json -ErrorAction Stop)
            } catch {
                $atNbInvalidNotebook++
                if ($atNbInvalidNotebook -le 25) { $atNbLines += "INVALID_IPYNB=$($atNbFile.FullName) ERROR_TYPE=$($_.Exception.GetType().FullName)" }
            }
        }
    }
    $atNbLines += "IPYNB_COUNT=$atNbNotebookCount"
    $atNbLines += "IPYNB_JSON_ERRORS=$atNbInvalidNotebook"

    # Python dosyalarini yalnizca AST ile parse eder; notebook/kod calistirma YOK.
    $atNbPython = 'C:\HYPEORBIT_System\tools\Python\python.exe'
    if (-not (Test-Path -LiteralPath $atNbPython -PathType Leaf)) {
        $atNbPythonCommand = Get-Command python.exe -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($null -ne $atNbPythonCommand) { $atNbPython = $atNbPythonCommand.Source }
    }
    if (Test-Path -LiteralPath $atNbPython -PathType Leaf) {
        $atNbPyList = Join-Path $atRunDir 'notebook_py_files.txt'
        $atNbAstScript = Join-Path $atRunDir 'notebook_ast_check.py'
        $atNbPyFiles = @($atNbFiles | Where-Object { [IO.Path]::GetExtension($_.FullName) -ieq '.py' } | ForEach-Object { $_.FullName })
        [IO.File]::WriteAllText($atNbPyList, ($atNbPyFiles -join [Environment]::NewLine), [Text.UTF8Encoding]::new($false))
        $atNbAstCode = @'
import ast
import sys

with open(sys.argv[1], "r", encoding="utf-8-sig") as handle:
    paths = [line.rstrip("\r\n") for line in handle if line.strip()]
count = 0
errors = []
for path in paths:
    count += 1
    try:
        with open(path, "r", encoding="utf-8-sig") as handle:
            source = handle.read()
        ast.parse(source, filename=path)
    except Exception as exc:
        errors.append((path, str(exc)))
print("PY_FILES=%d" % count)
print("PY_SYNTAX_ERRORS=%d" % len(errors))
for path, error in errors[:50]:
    print("PY_ERROR=%s :: %s" % (path, error))
'@
        [IO.File]::WriteAllText($atNbAstScript, $atNbAstCode, [Text.UTF8Encoding]::new($false))
        try { $atNbLines += (& $atNbPython $atNbAstScript $atNbPyList 2>&1) }
        catch { $atNbLines += 'PY_AST_ERROR=' + $_.Exception.Message }
    } else {
        $atNbLines += 'PYTHON_YOK=AST_KONTROLU_YAPILAMADI'
    }
} else {
    $atNbLines += 'NB_ROOT_YOK=' + $atNbRoot
}
$atNbLines += 'NOTEBOOK_DURUM=RAPOR_HAZIR; Python kodu calistirilmadi; yalniz AST parse yapildi.'
Write-TextReport -atPath $atNbReport -atText ($atNbLines -join [Environment]::NewLine)
$atRunSummary += 'NOTEBOOK_RAPOR=' + $atNbReport

$atRunSummary += 'KAPSAM=GAMER_YOK|TAILSCALE_YOK|SYSTEM_DEGISIKLIGI_YOK'
$atRunSummary += 'ONAY_GEREKTIREN=panel restart/root-cause kapatma, skill kopya/junction degisikligi, guc/DHCP, eksik ENV ve karar/UI isleri'
$atRunSummary += 'RAPOR_KLASORU=' + $atRunDir
Write-TextReport -atPath (Join-Path $atRunDir 'kontrol_ozeti.txt') -atText ($atRunSummary -join [Environment]::NewLine)
Write-Host ($atRunSummary -join [Environment]::NewLine)
