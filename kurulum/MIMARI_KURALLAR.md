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
- `status`: `not_installed` (FAZ 5'te kurulunca guncellenir)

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
