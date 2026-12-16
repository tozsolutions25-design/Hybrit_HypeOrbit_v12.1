# HypeOrbit V11 - ortak yardimci fonksiyonlar (ASCII). Dot-source ile kullanilir:  . .\HypeOrbit.Common.ps1
# NOT: Bu betikler yazim asamasinda Linux sanal ortaminda CALISTIRILAMADI (PowerShell yok). Ilk calistirmada -DryRun kullanin.
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Get-HoTree {
    param([string]$SetupDir)
    $p = Join-Path $SetupDir 'config\folder_tree.json'
    if (-not (Test-Path $p)) { throw "folder_tree.json bulunamadi: $p" }
    return (Get-Content $p -Raw | ConvertFrom-Json)
}

# -SandboxRoot verilirse canli kok dizinler yerine o klasorun altinda calisilir (kuru-calistirma).
function Resolve-HoRoot {
    param($Tree, [string]$Key, [string]$SandboxRoot)
    $r = $Tree.roots.$Key
    if ($SandboxRoot) { return (Join-Path $SandboxRoot $r.sandbox) }
    return $r.windows
}

function Test-Ascii {
    # NOT: PS 5.1 (.NET Framework) regex'i Turkce kulturde yanlis eslestiriyordu
    # (or. "I" harfi kucultulunce 305 -> ASCII disi saniliyordu). Karakter kodu
    # dongusu ile kulture bagimsiz, kanitlanabilir test.
    param([string]$Text)
    foreach ($c in $Text.ToCharArray()) { if ([int]$c -gt 127) { return $false } }
    return $true
}

function Write-HoEvidence {
    param([string]$EvidenceDir, [string]$Name, [string[]]$Lines, [string]$Device)
    New-Item -ItemType Directory -Force -Path $EvidenceDir | Out-Null
    $stamp = (Get-Date).ToUniversalTime().ToString('o')
    $header = @("HYPEORBIT KANIT DOSYASI", "dosya : $Name", "zaman : $stamp", "cihaz : $Device", ('-' * 70))
    $path = Join-Path $EvidenceDir $Name
    Set-Content -Path $path -Value ($header + $Lines) -Encoding ASCII
    $hash = (Get-FileHash -Path $path -Algorithm SHA256).Hash.ToLower()
    Set-Content -Path "$path.sha256" -Value "$hash  $Name" -Encoding ASCII
    Write-Host "KANIT: $path"
    Write-Host "SHA-256: $hash"
    return $hash
}
