# AGENTS.md — HypeOrbit (tozsolutions25-design)

## KESİN DİZİN KURALI (2026-12-20 · OZKAN · MUTLAK — asla unutulmaz)

Monster üzerinde HypeOrbit projesine ait hiçbir dosya/klasör yalnızca şunların altında bulunur:

- `C:\HYPEORBIT_System\` (ve alt klasörleri)
- `D:\HYPEORBIT_Doc\` (ve alt klasörleri)

Bu iki kökün dışında (C:\ veya D:\ herhangi bir yerde) proje dosyası bulundurulamaz.
İstisna (proje dosyası değildir = dokunma sınıfı): Program Files 3. taraf araçları (Adobe,
Google, WinRAR, VSCode, resmi Tailscale kurulumu vb.), kişisel altyapı `.ssh`, Windows sistem
dosyaları. İhlalde sıra: (1) doğru köke taşı, (2) taşınmıyorsa sil + güncel komutla yeniden kur.
Denetim: `kurulum/POLITIKA_TARAMA.ps1` → hedef **VIOLATION=0**.

Ayrıntı: `kurulum/MIMARI_KURALLAR.md` §7 · `docs/AGENTS_HypeOrbit_Kural_Duzen_V3.md`.

## SINIR - mutlak (2026-12-20 · OZKAN · tekrar teyit)

`C:\HYPEORBIT_System` ve `D:\HYPEORBIT_Doc` disinda -- bir daha asla, hicbir zaman --
yalnizca OZKAN'in verdigi net gorevler disinda HICBIR islem yapilmaz (tasima, silme,
olusturma, degistirme, okuma-yazma dahil). ihlalde: islem durdurulur, OZKAN'a bildirilir,
gerekiyorsa geri alinir.
Vaka (2026-12-20): Desktop'tan 129.139 dosya izinsiz tasindi -> geri alma komutu verildi
-> kural mutlak hale getirildi.

Ortam bulgulari (kurulum bicimi, yollar, surumler) CANLI kayda yazilir:
`docs/ORTAM_ENVANTERI.md` — unutma onlemi; her onemli bulgu aninda PR ile guncellenir.

## ANAYASA - DOGRUDAN YAZIM = YOK (2026-12-22 - OZKAN)

Korumali bolgelere (01_VAULT, skills_shared, mcp, core, broker, sentinel,
models_router, logs) HICBIR ajan (Hermes, OpenCode, harici) dogrudan dosya
olusturamaz veya degistiremez. Sapma = A1 dersi: junction yerine gercek kopya
dogar, sistem ikiye bolunur. Tespit = gunluk HO-Skill-Denetim gorevi.

Yeni skill / arac / paket akisi:
1) Ihtiyac OZKAN'a iletilir ("indir", "onay var mi" seklinde).
2) OZKAN ayri ayri onaylar (toplu onay gecersiz).
3) Icerik `C:\HYPEORBIT_System\skills_shared\<skill>\SKILL.md` olarak yazilir
   + `hermes-home\skills` altina JUNCTION koprusu kurulur (New-Item -ItemType
   Junction); opencode zaten kopru uzerinden gorur.
4) Audit + kanitli rapor.

Pip/paket kurulumu: yalniz `C:\HYPEORBIT_System\tools\.venv` icine ve yalnizca
OZKAN onayiyla (or: markitdown==0.1.10 KURULU, 22.12 IMPORT OK - tekrar kurma).

Okuma kanali: bu dosya + `99_PROJE_DISI\{HERMES,OPENCODE}\AGENTS.md` her iki
ajannin kalici kuralidir; dis prompt ile tekrar tekrar anlatilmaz.
