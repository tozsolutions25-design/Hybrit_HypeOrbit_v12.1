# HypeOrbit V11 - Kurulum Paketi ve Sanal Dogrulama Ortami

Bu depo, MASTER_V11 protokolunun **BOLUM 2 (ADIM 0: sanal simulasyon)** asamasini calisir halde teslim eder ve BOLUM 3 (canli FAZ 1-6) icin kurulum dosyalarini hazirlar.
**Okuma sirasi:** `docs/RAPOR_SANAL_DOGRULAMA_V11.md` (sonuclar, yorum, sorular, oneriler) -> bu dosya.

## Icerik

| Yol | Ne |
|---|---|
| `setup/config/*.json` | `folder_tree`, `config_master`, `router_config`, `mcp_registry`, `registry_skills` (tek dogruluk kaynagi) |
| `setup/skills/core_skills/` | Cekirdek skill dosyalari |
| `setup/windows/` | `FAZ1_klasor_agi.ps1`, `FAZ2_guvenlik_broker.ps1`, `FAZ4_dashboard_servisi.ps1`, `FAZ5_gamer_worker.ps1`, ortak fonksiyonlar (**Windows'ta henuz CALISTIRILMADI**) |
| `setup/gamer/worker_agent.mjs` | TOZ-GAMER worker (Node 20+); yerel sunucuya karsi test edildi, render SIMULE |
| `src/lib/ho/` | Motor: Broker/guard, audit zinciri, karantina, kuyruk, Hermes, haftalik defter/Graphify, OpenCode, Sentinel, sanal test paketi |
| `src/app/page.tsx` | Dashboard (4 ana ekran + Defter/OpenCode + Sanal Dogrulama) |
| `deliverables/kanit_sanal/` | Sanal simulasyon kaniti (`KANIT_SANAL_SIMULASYON_V11.txt` + `.sha256`), `audit.jsonl`, `anchors.txt`, `gamer_sync.log` |
| `runtime_sandbox/` | Sanal C:\ D:\ E:\ kokleri (uretilir; canli dizin DEGIL) |

FAZ3 ve FAZ6 icin ayri betik yoktur: FAZ3 icerigi (`router/mcp/skills` JSON'lari) FAZ1 betigince tohumlanir, model saglik cagrisi `Dashboard > Sanal Dogrulama > Yenile` ile yapilir; FAZ6 canli testleri asagidaki kontrol listesiyle elle kosulur ve kanit dosyasina islenir.

## Arayuz (UI/UX)

| Sekme | Ne yapar |
|---|---|
| **Birimler** | 6 birimin (BIRIM-01..06) **aynı anda** genel durumu: hazırlık skoru halkası, durum rozeti (AKTIF / CALISIYOR / ONAY_BEKLIYOR / BOS), emir/onay/vault sayaçları, 7 günlük hareket sparkline'ı, haftalık not varlığı, uyarı çipleri. Karta tıkla → sağdan **birim çekmecesi**: Özet / Emirler / Onaylar / Notlar / **Vault**. Ayrıca sayfada Vault Sağlığı (hash uyuşmazlığı, graph node/edge, onay oranı), bekleyen kararların birim dağılımı ve haftalık defter durumu. |
| **Vault** | Salt-okunur Vault tarayıcısı: 01_VAULT / 05_GRAPH / 07_PROJELER / 06_MEDYA / 04_INBOX_ONAY / 03_OUTBOX_AJAN kökleri, dizin ağacı, arama, her dosya için SHA-256 + Graph durumu (DOGRULANDI / UYUSMUYOR / GRAFTA_YOK), dosya önizleme, "Graph doğrula" ve "Graphify çalıştır". |
| Görev/Emir · Onay Kuyruğu · Gamer & Kuyruk · Log/Kanıt · Defter & OpenCode · Sanal Doğrulama | Önceki işlevler korunur; motion/kart tasarımına taşındı. |

Animasyonlar CSS ile yazıldı (framer-motion bağımlılığı yok), `prefers-reduced-motion` desteklenir.

## Sanal ortami calistirma

```bash
npm install
npx drizzle-kit push --force      # PostgreSQL tablolari (DATABASE_URL .env'de)
npm run build && npm run start    # panel: http://localhost:3000
```

Panelde **[6] Sanal Dogrulama -> "Tum testleri calistir"**: temiz-oda simulasyonu (DB + sandbox sifirlanir) V-TEST-01..07 ve X-01..03'u kosar, kaniti `08_ARSIV_KANIT/KANIT_SANAL_SIMULASYON_V11.txt` (+ `.sha256`) olarak yazar.
Ayni islem API ile: `curl -X POST localhost:3000/api/ho/sim-run -H 'content-type: application/json' -d '{}'`

Kanit dogrulama: `sha256sum -c deliverables/kanit_sanal/KANIT_SANAL_SIMULASYON_V11.txt.sha256`

## Ortam degiskenleri (deger asla dosyaya yazilmaz)

| Ad | Amac |
|---|---|
| `DATABASE_URL` | PostgreSQL |
| `HYPEORBIT_OWNER_TOKEN` | Doluysa panelin tum `/api/ho/*` cagrilari `x-owner-token` ister (panelde sag ustte token alani) |
| `HYPEORBIT_WORKER_TOKEN` | Doluysa `/api/worker/*` cagrilari `x-worker-token` ister |
| `NVIDIA_API_KEY` | NVIDIA NIM/Nemotron (yalniz saglik cagrisi icin okunur) |
| `HYPEORBIT_SANDBOX_ROOT` | (opsiyonel) sanal koklerin yeri |

## Worker'i (TOZ-GAMER) elle denemek

```bash
MONSTER_URL=http://<monster>:<port> HYPEORBIT_WORKER_TOKEN=... node setup/gamer/worker_agent.mjs --once
```
Panelde `[3] Gamer & Kuyruk`: mod secimi (auto_pull / manual_release), is listesi, "Baslat". Gercek worker yokken `Gamer'i ac` ve `Worker 1 is al/isle` dugmeleri simule eder.

## Canli kurulum (SADECE OZKAN "Canli Faz 1" onayindan sonra)

1. **FAZ 1** - Monster: `.\FAZ1_klasor_agi.ps1 -Role Monster -GamerHost <adres> -DryRun -SandboxRoot C:\HO_DRYRUN`, sorunsuzsa `-DryRun`'siz. Gamer: `-Role Gamer -MonsterHost <adres>`. Kanit: `KANIT_FAZ1_KLASOR_AG.txt`.
2. **FAZ 2** - `.\FAZ2_guvenlik_broker.ps1 [-PromptSecrets] [-ApplyAcl]`; ardindan AGENT hesabiyla elle yetkisiz yazma denemesi.
3. **FAZ 3** - Model/MCP/skill: S-03..S-05 yanitlari gelince `router_config.json` doldurulur, Nemotron saglik cagrisi kayda gecer.
4. **FAZ 4** - `.\FAZ4_dashboard_servisi.ps1 -Port <p> -BindAddress <ip> -LanSubnet <alt ag>` (token zorunlu).
5. **FAZ 5** - `.\FAZ5_gamer_worker.ps1 -MonsterUrl http://<ip>:<p>`.
6. **FAZ 6** - Canli TEST-01..07 (panelden): emir->onay->Broker; Gamer kapali/acik; DRAFT->APPROVE_HIGHRES->FINAL; enjeksiyonlu dosya; Desktop siniri; W50 defter/Cuma/Graphify; OpenCode + STOP. 7/7 PASS sart.

Her fazda: gercek komut ciktisi + SHA-256 iceren kanit dosyasi olusmadan sonraki faza gecilmez.

## Bilinen sinirlar (ozet)
Model cagrisi yok (HERMES kural tabanli), render simule, MCP sunuculari taslak kayit, PowerShell betikleri Windows'ta kosulmadi, ACL zorlamasi dogrulanamadi. Ayrinti: rapor Bolum 1, 3 ve 4.
