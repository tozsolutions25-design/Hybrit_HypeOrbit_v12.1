# HypeOrbit V11 precheck template. Read-only: does not create or modify live roots.
$ErrorActionPreference = 'Stop'
$roots = @('C:\HYPEORBIT_System', 'D:\HYPEORBIT_Doc', 'E:\LOCAL')
Write-Output "HOST: $env:COMPUTERNAME"
Write-Output "USER: $env:USERNAME"
foreach ($root in $roots) {
  $drive = [System.IO.Path]::GetPathRoot($root).TrimEnd('\')
  $exists = Test-Path -LiteralPath $drive
  Write-Output ("ROOT={0} DRIVE_AVAILABLE={1} ROOT_EXISTS={2}" -f $root, $exists, (Test-Path -LiteralPath $root))
  if ($exists) {
    $disk = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='$drive'"
    if ($disk) { Write-Output ("DRIVE={0} FREE_GB={1:N2} SIZE_GB={2:N2}" -f $drive, ($disk.FreeSpace/1GB), ($disk.Size/1GB)) }
  }
}
Write-Output 'NOTE: This script performs read-only prechecks only. It does not test Monster-to-Gamer connectivity or install anything.'
