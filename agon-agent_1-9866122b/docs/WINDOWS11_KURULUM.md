# HypeOrbit V99 — Windows 11 Yerel Kurulum Kılavuzu

> Bu belge, uygulamadaki **Windows 11 Kurulum** sayfasının kaynak metnidir.
> Komutları kendi bilgisayarınızda, PowerShell’de (yönetici gerekmez) çalıştırın.

## 1) Ön Koşullar
- Node.js 20 LTS+ · Git for Windows · PostgreSQL 16+ **veya** Docker Desktop · Obsidian
- İsteğe bağlı: Ollama (yerel LLM) — yoksa sistem bunu “Yapılandırılmadı” gösterir.

```powershell
node --version; npm --version; git --version
```

## 2) Depoyu Alın
```powershell
git clone <BU-PROJENIN-GIT-ADRESI> HypeOrbit_V99
cd HypeOrbit_V99
```

## 3) Ortam Değişkenleri
```powershell
Copy-Item .env.example .env
notepad .env
```
`.env` dosyasını Git’e eklemeyin. `OBSIDIAN_VAULT_PATH` ve `LOCAL_LLM_URL` alanlarını kendi makinenize göre doldurun.

## 4) PostgreSQL
Docker yolu (önerilen):
```powershell
docker compose up -d
```
Native yol: PostgreSQL kurun, `hypeorbit` veritabanını oluşturun. Tablo adları: `agents, tasks, approvals, activity_logs, health_checks, app_settings, policies, vault_notes`.

## 5) Obsidian Vault
```powershell
New-Item -ItemType Directory -Force C:\HypeOrbit\Vault
```
Obsidian’da bu klasörü vault olarak açın; `00-Inbox, 10-Birimler, 20-Islemler, 30-Denetim, 40-Sablonlar` klasörlerini oluşturun.

**Model:** PostgreSQL = işlemsel + denetim gerçeği · Vault = insan-okunur `.md` bilgi katmanı. Bulut önizlemede Vault dosyalarına erişim yoktur; notlar `DB_MIRROR` olarak işaretlenir.

## 6) Kur ve Çalıştır
```powershell
npm install
npm run dev     # http://localhost:5173
npm run build   # üretim doğrulaması
```

## 7) Güvenlik
- Güçlü şifreler, BitLocker, güncel Windows.
- `SUPABASE_SERVICE_ROLE_KEY` yalnızca sunucuda; tarayıcıya koymayın.
- PostgreSQL’i yalnızca `127.0.0.1`’e bağlayın.
- OZKAN hesabını ayrı ve güçlü tutun. Rol kontrolünü e-postadan DB rolüne taşımak en iyi uygulamadır.

## 8) Bakım
```powershell
git pull; npm install; npm run build
pg_dump -U hypeorbit -d hypeorbit -Fc -f backup-hypeorbit.dump
```
Vault klasörünü de yedekleyin; ayda bir geri yükleme provası yapın.

## 9) Test & Doğrulama
- [ ] `npm run build` hatasız
- [ ] OZKAN ve sıradan hesap girişleri ayrı denendi
- [ ] Onay gerekli görev → `PENDING_APPROVAL` → Onay Merkezi
- [ ] Sıradan hesapla onay denemesi reddedildi
- [ ] OZKAN onayı → görev kuyruğu + log kaydı
- [ ] Retry en fazla 3 kez çalıştı
- [ ] Sistem Sağlığı’nda bağlı/bağlı olmayan bileşenler doğru işaretlendi

## 10) Genişletme
Yeni API: `api/<kaynak>.js` (db-client şablonuyla). Yeni entegrasyon önce `UNVERIFIED`, canlı kontrol sonrası `OK` işaretlenir. Yeni dış etkili işlemde önce `REQUIRE_APPROVAL` politikası tanımlayın.

## 11) Sorun Giderme
| Belirti | Çözüm |
|---|---|
| Veri gelmiyor | .env ve DB durumunu kontrol edin |
| Onay butonları kilitli | ozkan@… hesabıyla girin (bilinçli sınır) |
| npm hatası | Node 20 LTS kurun, terminali yenileyin |
| Port 5173 dolu | Eski süreci kapatın veya portu değiştirin |
