# HypeOrbit V12.1 — Mimari Kurallar (OZKAN onayli)

Bu belge, sistemin calisma bicimini belirleyen OZKAN kurallarini toplar.
Makine-okunur karsiligi: `Gemini_Carbon/setup/config/config_master.json`
(ve C:\HYPEORBIT_System\core\config_master.json).

## 1. Karar hiyerarsisi

| Katman | Rol | Yetki |
|---|---|---|
| **OZKAN** | Nihai insan otoritesi (A2) | Son onay; `final_authority` |
| **HERMES** | Tek CEO / orkestrator (A1) | Koordinasyon ve karar; sahiyet onayi YOK (`can_approve_for_owner: false`) |
| **BIRIM-01..06** | Uzman birimler (A0) | Kendi uzmanlik katmaninda karar; param_lock + approvals sinirlari icinde |
| STATE / LOGS / AUDIT | Destek katmani | **Karar vermez, onay yerine gecmez** |

Ikinci CEO / orkestrator kavrami sistemde yoktur (V99 Teknik Dokuman, md. 212).

## 2. Otomasyon motoru kurali (n8n) — OZKAN, 2026-12-16

> **Hermes karar veren CEO, n8n ise is akislarini yuruten otomasyon motoru olmali.
> n8n, Hermes'in yerine gecmemeli ve uzman birimlerin kendi karar mekanizmasini
> kontrolsuz sekilde ele almamali.**

Teknik karsiligi (`config_master.json → automation_engine`):

- `name: "n8n"`, `role: "workflow_executor"`
- `decides: false` — n8n karar veremez
- `approves: false` — onay veremez (onay yalnizca OZKAN/HERMES kapisinda)
- `replaces_orchestrator: false` — HERMES'in yerine gecemez
- `controls_unit_decisions: false` — birimlerin karar mekanizmasini ele alamaz
- `write_scope`: yalnizca tanimli `write_zones` icinde; BROKER / approvals /
  param_lock disiplini n8n icin de gecerlidir
- `status`: `not_installed` (n8n kurulumu yapilinca guncellenir)

**Ozet:** HERMES karar verir, n8n calistirir. Karar yetkisi hicbir zaman
otomasyon aracina gecmez.

## 3. Kurulum ve dosya yeri kurali — OZKAN, 2026-12-16

- **C: surucu** (program / araclar): `C:\HYPEORBIT_System` altinda uygun yer
  (ornek: `C:\HYPEORBIT_System\tools\node`, `...\tools\PostgreSQL\17`).
  `C:\Program Files` altina kurulum YOK.
- **D: surucu** (dokuman / evrak / kayit / firma bilgileri / vault / skill):
  `D:\HYPEORBIT_Doc` altinda ilgili klasor (proje klasor agi ile ayni).
- `E:\LOCAL` yalnizca GAMER'da (simdi MONSTER'da yok).

Bu kural `folder_tree.json` (roots + `tools` klasoru) ile de tanimlidir.

## 4. Degisiklik kurali

Bu belgedeki ve `automation_engine` bloklarindaki yetki sinirlari
**OZKAN onayi olmadan degistirilemez**; degisiklik KANIT + SHA-256 ile kayda gecer.

---

## 5. Hibrit calisma modeli — HERMES ic / OPENCODE dis mudahale
### (ONAYLI — OZKAN, 2026-12-16)

> OZKAN yonergesi: "Sistem icinde hibrit calisacak: kurulumu Hermes; disaridan
> mudahale edecek, sorunlu ve sikintili zamanlarda Opencode."

### 5.1 HERMES — ic operasyon (sürekli)
- Sistem içinde çalışır: birim koordinasyonu, kuyruk, onay akışı, kanıt yazımı.
- Karar vermez (A1 teklif eder); nihai karar OZKAN (A2); uzman kararları BIRIM-01..06 (A0).
- Yazma yalnızca `write_zones` + broker / approvals / param_lock disiplini içinde.

### 5.2 OPENCODE — dış müdahale (eşikli)
Devreye girme eşikleri (her biri OZKAN tetiklemesi veya OZKAN'ın önceden onayladığı olay):
1. KILL-SWITCH sonrası kurtarma incelemesi
2. HERMES'in aynı işi 2 kez üst üste başarısız olması (timeout/hata)
3. Quarantine'a düşen dosya/param incelemesi
4. OZKAN'ın doğrudan "OPENCODE'a ver" demesi

Sınırlar:
- OPENCODE kalıcı karar **YAZMAZ**; bulguyu `opencode_ops/active_tickets` +
  `test_proofs` ile sunar; onay OZKAN'ın.
- Yazma yalnız `opencode_ops/*`; `skills_shared` / `mcp` salt-okunur (MCP: `ho-readonly-shared`).
- İş bitince ticket kapatılır → HERMES devralır → **kapanış onayı OZKAN'ın**.

### 5.3 Devir teslim
- Görev durumu: `weekly-note` (HERMES defteri) + `active_tickets` (OPENCODE).
- Hiçbir durumda ikinci CEO / orkestrator oluşmaz (§1).

## 6. Ortak erişim katmanı — proje içi + proje dışı
### (ONAYLI — OZKAN, 2026-12-16; proje-dışı CLI seçimi: OpenCode CLI ÖNERİSİ onayınız bekleniyor — bkz. kurulum/PROJE_DISI_KULLANIM.md)

### 6.1 Tek kaynak (her iki bağlam aynı veriyi okur)
| Kaynak | Yol |
|---|---|
| Vault | `D:\HYPEORBIT_Doc` |
| Skills | `C:\HYPEORBIT_System\skills_shared` |
| MCP | `C:\HYPEORBIT_System\mcp` |
| Kanıt | `D:\HYPEORBIT_Doc\08_ARSIV_KANIT` |

### 6.2 Taraflar ve yetkiler
| Taraf | Proje içi (HypeOrbit) | Proje dışı (MONSTER'dan doğrudan) |
|---|---|---|
| HERMES | Orchestrator (uygulama) | CLI oturumu: aynı vault/skill/mcp — salt-okunur + mailbox |
| OPENCODE | İzole müdahale (zone'lar) | CLI oturumu: `sandbox_work` + salt-okunur |
| OZKAN | Onay kapıları | Her ikisine de doğrudan komut |

Açık soru (kurulum öncesi onay): HERMES'in proje-dışı çalışma kabuğu (hangi CLI/ürün).

### 6.3 Kurulum sırası (onay sonrası)
1. MCP taslaklarının onaylanması (`status` → `ACTIVE`)
2. Proje-dışı CLI iskeleti (ortak context: vault yolu, skill keşfi, MCP config)
3. Tools: n8n (`workflow_executor`) + OpenCode CLI — `C:\HYPEORBIT_System\tools`
4. Test senaryosu: proje-dışı vault okuma + mailbox'a tek yazma + §5.2 eşiği 1 provası

## 7. KESİN DİZİN KURALI (2026-12-20 · OZKAN · MUTLAK)

Monster üzerinde HypeOrbit projesine ait **hiçbir** dosya/klasör yalnızca şunların **altında** bulunur:

- `C:\HYPEORBIT_System\` ve alt klasörleri
- `D:\HYPEORBIT_Doc\` ve alt klasörleri

Bu iki kökün dışında (C:\ veya D:\ herhangi bir yerde) proje dosyası bulundurulamaz.
İstisna (proje dosyası değildir = dokunma sınıfı): Program Files 3. taraf araçları (Adobe, Google, WinRAR, VSCode, resmi Tailscale kurulumu vb.), kişisel altyapı `.ssh`, Windows sistem dosyaları.
Yakalanan ihlal sırası: (1) doğru köke taşı, (2) taşınmıyorsa sil + güncel komutla yeniden kur.
Denetim: `kurulum/POLITIKA_TARAMA.ps1` → hedef **VIOLATION=0**.

### 7.1 SINIR - mutlak (2026-12-20 · OZKAN · tekrar teyit)

`C:\HYPEORBIT_System` ve `D:\HYPEORBIT_Doc` disinda -- bir daha asla, hicbir zaman --
yalnizca OZKAN'in verdigi net gorevler disinda HICBIR islem yapilmaz (tasima, silme,
olusturma, degistirme, okuma-yazma dahil). Kural hem dosyanin yeri hem agent'in islemi
icin gecerlidir. ihlalde: islem durdurulur, OZKAN'a bildirilir, gerekiyorsa geri alinir.

Vaka kaydi (2026-12-20): Desktop'tan 129.139 dosya (Obsidian_Vault_Graphify_ozkan =
129.130 + HO_PreClean_Audit = 9) izinsiz tasindi -> OZKAN kesin talimati -> geri alma
komutu verildi (Desktop'a iade + D: kopyasi silinir) -> kural 7.1 ile mutlak hale getirildi.
