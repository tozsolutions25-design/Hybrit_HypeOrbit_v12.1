# === KOMUT NIM-403-PROBE BASLADI ===
# Amac: "Prompt Gelistir" HTTP 403'un gercek sebebini ogrenmek (OZKAN makinesi, tek calistirma).
# Cikti: konsol + C:\HYPEORBIT_System\logs\NIM_403_PROBE.log
# PS 5.1, ASCII. Yanlis pano gelirse Ctrl+C + taze kopya.
$ErrorActionPreference='Continue'
$log='C:\HYPEORBIT_System\logs\NIM_403_PROBE.log'
$key=$env:NVIDIA_API_KEY
if(-not $key){$key=[Environment]::GetEnvironmentVariable('NVIDIA_API_KEY','User')}
$base='https://integrate.api.nvidia.com/v1'
$out=@()
$out += 'KEY: ' + $(if($key){'VAR len='+$key.Length+' bas='+$key.Substring(0,7)}else{'YOK'})
# 1) Nemotron model listesi (hangi id'ler key'de gorunur)
try{
  $m=Invoke-RestMethod -Uri "$base/models" -Headers @{authorization="Bearer $key"} -TimeoutSec 20
  $nem=@($m.data | Where-Object { $_.id -like '*nemotron*' } | ForEach-Object { $_.id })
  $out += 'NEMOTRON-SAYI='+$nem.Count
  $nem | ForEach-Object { $out += '  M: '+$_ }
}catch{ $out += 'MODELS-HATA: '+$_.Exception.Message }
# 2) Chat probe (403 govdesi - asil kanit)
$body=@{model='nvidia/nemotron-3.5-lightning-30b-a3b';messages=@(@{role='user';content='merhaba'});max_tokens=20;chat_template_kwargs=@{enable_thinking=$false}}|ConvertTo-Json -Depth 5
try{
  $r=Invoke-WebRequest -UseBasicParsing -Uri "$base/chat/completions" -Method Post -Headers @{authorization="Bearer $key";'content-type'='application/json'} -Body $body -TimeoutSec 40
  $out += 'CHAT-OK '+$r.StatusCode
  $out += $r.Content.Substring(0,[Math]::Min(300,$r.Content.Length))
}catch{
  $resp=$_.Exception.Response
  if($resp){
    $sr=New-Object IO.StreamReader($resp.GetResponseStream())
    $txt=$sr.ReadToEnd()
    $out += 'CHAT-HATA HTTP='+[int]$resp.StatusCode
    $out += $txt.Substring(0,[Math]::Min(400,$txt.Length))
  }else{ $out += 'AG-HATA: '+$_.Exception.Message }
}
$out | Tee-Object -FilePath $log
Write-Host ('PROBE-RC=0 LOG='+$log)
# === KOMUT NIM-403-PROBE BITTI ===
