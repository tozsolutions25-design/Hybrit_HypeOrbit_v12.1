# Proje Dışı Kullanım Kılavuzu — HERMES & OPENCODE (MONSTER)
**Durum: OZKAN ONAYINA SUNULDU (2026-12-16)**
Makine-okunur karşılığı: `config_master.json → hybrid_model + shared_layer`
İlgili: MIMARI_KURALLAR §5 (hibrit model) ve §6 (ortak katman).

---

## 0. "Proje dışı" ne demek?

Panel (HypeOrbit uygulaması) **kapalıyken** MONSTER'dan HERMES ve OPENCODE'u
kendi işlerin için kullanmak. **Farklı bağlam, aynı kütüphane:** vault, skill'ler
ve MCP kuralları proje içiyle **birebir aynı** — ikinci kopya, ikinci gerçeklik yok.

## 1. Kimlikler ve roller

| Kimlik | Rol | Ne zaman kullanılır |
|---|---|---|
| **HERMES_DESKTOP** | Günlük asistan | Okuma, özet, araştırma, taslak, rapor, not |
| **OPENCODE** | Usta | Kod yazma/düzeltme, teknik çözüm, ağır iş, izole deneme |

**Öneri (onayınıza):** İkisi de **OpenCode CLI** ile çalışsın — tek kurulum,
iki ajan tanımı (`hermes` ve `opencode`), modeller router_config'teki
NVIDIA endpoint'inden. (§6.2'deki açık sorunun cevabı.)

## 2. Nereden başlatılır (kurulum sonrası)

- **HERMES:** terminal → çalışma dizini `D:\HYPEORBIT_Doc\99_PROJE_DISI\HERMES`
- **OPENCODE:** terminal → çalışma dizini `D:\HYPEORBIT_Doc\99_PROJE_DISI\OPENCODE`

**Çalışır komut (canlı cevapla kanıtlandı — 2026-12-17):**

```powershell
Set-Location "D:\HYPEORBIT_Doc\99_PROJE_DISI\HERMES"
opencode run -m "opencode/hy4-flash-free" "mesajın"
```

- **Model:** `opencode/hy4-flash-free` — opencode'un ücretsiz host edilmiş
  modeli, **anahtar gerekmez** (kanıt: tek cümlelik canlı cevap alındı).
- TUI istenirse: aynı dizinde `opencode` yazmak yeterli.
- NVIDIA (`local.*`) ve Groq sağlayıcıları: NVIDIA anahtarı canlı (doğrudan
  chat OK); opencode içi `local` model çözümlemesi ve Groq anahtarı (401,
  ölü) — tamamlanacaklar, §7'de `opencode/hy4-flash-free` ile yürünür.
- Her oturumda persona dosyası (`opencode.md`) çalışma dizininden okunur.

## 3. Kaynak erişim tablosu (proje dışı)

| Kaynak | HERMES_DESKTOP | OPENCODE |
|---|---|---|
| `D:\HYPEORBIT_Doc\01_VAULT` (tüm notlar, firma bilgisi) | ✅ OKU | ✅ OKU |
| `C:\HYPEORBIT_System\skills_shared` (skill'ler) | ✅ OKU (MCP `ho-readonly-shared`) | ✅ OKU (aynı MCP) |
| `C:\HYPEORBIT_System\mcp` (kurallar/registry) | ✅ OKU | ✅ OKU |
| `D:\HYPEORBIT_Doc\08_ARSIV_KANIT` (kanıtlar) | ✅ OKU | ✅ OKU |
| `99_PROJE_DISI\HERMES` | ✅ YAZ (kendi alanı) | ❌ |
| `99_PROJE_DISI\OPENCODE` | ❌ | ✅ YAZ (kendi alanı) |
| Proje sistem dosyaları (`core`, `broker`, `sentinel`, `models_router`...) | ❌ YOK | ❌ YOK |
| Proje config değişikliği (`config_master` vb.) | ❌ YOK | ❌ YOK |

## 4. Projeyle iletişim — tek kapı

Proje-dışı oturum **proje işine** dokunmak isterse → yalnızca
`D:\HYPEORBIT_Doc\02_MAILBOX_IN`'e talep yazar (HERMES_DESKTOP). Proje tarafındaki HERMES
talebi değerlendirir; **karar ve onay yine sende.** OPENCODE mailbox'a
yazmaz — işi bittiğinde kendi alanında rapor bırakır, sen HERMES'e
iletirsin.

## 5. Onay modeli (proje dışı)

| İşlem | Onay |
|---|---|
| Okuma (vault / skill / MCP / kanıt) | Serbest |
| Kendi çalışma alanına yazma | Serbest |
| Vault'a kalıcı yazma / değişiklik | **OZKAN onayı** |
| Proje sistemine dokunma | Yapılamaz (yetki yok) |
| Silme (her yerde, her zaman) | **OZKAN** |

## 6. Güvenlik sınırları

- **KILL-SWITCH** yalnız HypeOrbit projesini durdurur; proje-dışı oturumu
  etkilemez (kapsam ayrımı).
- **n8n** proje-dışı oturumda yoktur — o yalnız proje iş akışı motoru.
- **Sırlar** (anahtar/şifre) ortam değişkenidir; dosyaya, nota, log'a
  asla yazılmaz.
- Proje-dışı oturum, proje **audit zincirine** (anchors/audit.jsonl) karışmaz;
  kendi işini kendi alanında tutar.

## 7. Test senaryosu (kurulumdan sonra — 5 madde)

1. **Vault okuma:** "D:\...\01_VAULT içindeki X firmasının notunu bul ve özetle"
2. **Skill kullanımı:** `skills_shared`'den bir skill oku ve talimatını uygula
3. **Kendi alana yazma:** `99_PROJE_DISI\HERMES` içine bir rapor kaydet
4. **Mailbox:** proje işi için tek talep yaz (`02_MAILBOX_IN`)
5. **OPENCODE provası:** `99_PROJE_DISI\OPENCODE` içinde küçük bir kod/düzeltme işi

**Durum: 5/5 PASS — 2026-12-17, model `opencode/hy4-flash-free`.**

Kanıt dosyaları: `HERMES_TEST_RAPORU_20261217.txt` (HERMES alanı),
`02_MAILBOX_IN\TEST_TALEP_20261217.md`, `99_PROJE_DISI\OPENCODE\merhaba.txt`.

Notlar: çalışma dizini dışına Read/Write için `opencode run --auto` gerekir
(non-interactive'te dış dizin otomatik reddedilir — güvenlik davranışıdır;
günlük TUI kullanımında izin sorulur). Ripgrep cache bozulursa:
`Remove-Item "C:\HYPEORBIT_System\cache\opencode\bin\ripgrep-*" -Recurse -Force`
(eski kök `C:\AI\cache` — 2026-12-17'de `C:\HYPEORBIT_System` altına taşındı).

## 8. Ne YAPILAMAZ (sınır örnekleri)

- `config_master.json` değiştiremez (proje-dışı oturum bile — §4 değişiklik kuralı)
- Vault'taki eski bir notu **silemezsin** (onay + geri alma kanıtı gerekir)
- Kill-switch'i kapatamazsın — yalnızca OZKAN
- Mailbox dışında **proje adına** hiçbir yere yazamazsın
- Proje kanıt dosyalarına (`08_ARSIV_KANIT`) proje-dışı iş kanıtı **koyamazsın**
  (kanıt yalnız proje FAZ'ları için — kendi kanıtın kendi alanında)

## 9. Kurulum sırası (onay sonrası)

1. OpenCode CLI kurulumu — `C:\HYPEORBIT_System\tools\opencode` (tools penceresi)
2. İki ajan tanımı: `hermes` (asistan) + `opencode` (usta) — NVIDIA provider bağlanır
3. `99_PROJE_DISI\{HERMES,OPENCODE}` klasörlerinin oluşturulması
4. MCP client ayarları (`ho-readonly-shared`, `ho-submit-mailbox`)
5. §7 test senaryosu → sonuç KANIT + SHA-256
