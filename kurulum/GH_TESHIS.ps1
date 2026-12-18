<#
 GH kurulum teşhisi (salt okunur + tek seferlik PATH denemesi)
 Kullanim: powershell -NoProfile -ExecutionPolicy Bypass -File .\GH_TESHIS.ps1
#>
Write-Host "--- 1) gh.exe nerede? ---"
$exe = Get-ChildItem "C:\HYPEORBIT_System\tools\gh" -Recurse -Filter "gh.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
if ($exe) { Write-Host "BULUNDU: $exe" } else { Write-Host "tools\gh ALTINDA YOK" }
if (-not $exe) {
    $exe = Get-ChildItem "C:\HYPEORBIT_System\tools" -Recurse -Filter "gh.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
    if ($exe) { Write-Host "tools icinde baska yerde: $exe" }
}
if (-not $exe) {
    Write-Host "gh_extract artigi:"
    Get-ChildItem "$env:TEMP\gh_extract" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 5 -ExpandProperty FullName
}
Write-Host "--- 2) User PATH gh girdileri ---"
[Environment]::GetEnvironmentVariable("Path", "User") -split ';' | Where-Object { $_ -like "*gh*" } | ForEach-Object { Write-Host "[$_]" }
if (-not $exe) { Write-Host "TEŞHIS: gh.exe hic yok - kurulum tasinmadi; indirme tekrar gerekli." ; exit 1 }
Write-Host "--- 3) bu pencerede dene ---"
$bin = Split-Path $exe
$env:Path = "$env:Path;$bin"
Write-Host "PATH'e eklendi: $bin"
& $exe --version
if ($LASTEXITCODE -eq 0 -or -not $LASTEXITCODE) { Write-Host "TEŞHIS SONUC: gh CALIŞIYOR - artik 'gh auth login' dene (yeni pencere acmak gerekmez)." }
