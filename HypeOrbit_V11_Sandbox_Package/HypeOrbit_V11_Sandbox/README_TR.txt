HYPEORBIT V11 - IZOLЕ SANAL DOGRULAMA PAKETI

BU PAKET CANLI KURULUM DEGILDIR.
- C:\HYPEORBIT_System, D:\HYPEORBIT_Doc veya E:\LOCAL dizinlerine yazmaz.
- Fiziksel Monster/TOZ-GAMER agina, GPU'ya, ComfyUI/Ollama'ya veya API'lere baglanmaz.
- Yedi V-test senaryosunun referans davranisini yerel Python simülasyonunda sinar.

GEREKSINIM: Python 3.10+ (harici paket gerektirmez).

CALISTIRMA:
1. Bu klasoru herhangi bir gecici klasore cikartin.
2. PowerShell veya CMD ile klasore girin.
3. python -m unittest discover -s tests -v
4. Kanit dosyalarini olusturmak icin:
   python -c "from pathlib import Path; from src.hypeorbit_sim import run_simulation; print(run_simulation(Path('evidence')))"

Olusan kanitlar:
- evidence/KANIT_SANAL_SIMULASYON_V11.txt
- evidence/KANIT_SANAL_SIMULASYON_V11.json
- evidence/KANIT_SANAL_SIMULASYON_V11.sha256

ONEMLI: Bu simülasyondaki PASS, gerçek Windows ACL, LAN, GPU, model/API veya servis entegrasyonunun PASS oldugu anlamina gelmez.
