# HypeOrbit V99 — Mimari & Politika

## Roller
| Kod | Ad | Yetki |
|---|---|---|
| A2 | OZKAN | **Nihai onay mercii.** Onay/red yalnızca bu hesapla. Durumu kilitli. |
| A1 | HERMES | Görev koordinasyonu, atama ve izleme. Onay veremez. |
| BIRIM-01 | İçerik/Medya/Marka | İçerik görevleri |
| BIRIM-02 | Web/SEO/SaaS | Web işleri |
| BIRIM-03 | Ticaret/Pazarlama/Büyüme | Ticaret, büyüme, müşteri ve talepler |
| BIRIM-04 | Yerel AI/GPU | Yerel model/GPU koordinasyonu |
| BIRIM-05 | Teknik Güvenlik | Güvenlik, durdurma, denetim |

## Politika Katmanı (API)
1. **A2-only onay:** `api/approvals.js` PUT, token sahibinin e-postasında `ozkan` arar; değilse 403.
2. **Onay olmadan dış etki yok:** `requires_approval=true` görev `PENDING_APPROVAL` + `IN_REVIEW` olur; COMPLETED işaretlenemez.
3. **Retry ≤ 3:** `api/tasks.js` retry eylemi `retry_count >= 3` ise 400 döner.
4. **Enum doğrulama:** Sonuç yalnızca `PASS, FAIL, BLOCKED, REVISION_REQUIRED, PENDING_APPROVAL, NOT_APPLICABLE`.
5. **Append-only log:** `activity_logs` silinemez (API DELETE → 403).
6. **Kilitli ayar:** `a2_only_approval` kapatılamaz; `max_retries` 3’e sabitlenir.

## Veri Modeli (PostgreSQL / Supabase)
- `agents` — kod, birim, durum, yetenekler, yetki bayrakları (can_approve/can_coordinate/can_stop_all), yük
- `tasks` — kod, başlık, atanan ajan, durum yaşam döngüsü, sonuç enum, ilerleme, retry, onay bayrağı
- `approvals` — talep, risk, durum, decided_by (OZKAN A2), karar notu
- `activity_logs` — aktör, eylem, seviye, mesaj (denetim)
- `health_checks` — bileşen durumu: OK / WARN / DOWN / NOT_CONFIGURED / UNVERIFIED
- `app_settings` — politika ayarları (kilitli olanlar işaretli)
- `policies` — REQUIRE_APPROVAL / DENY / ALLOW_WITH_LOG kuralları
- `vault_notes` — Obsidian `.md` aynası (path, klasör, içerik, etiketler, sync durumu)

## PostgreSQL ⇄ Obsidian Yaklaşımı
PostgreSQL işlemsel ve denetim kaydıdır (görev/onay/log). Obsidian Vault insan-okunur bilgi katmanıdır (`.md` dosyaları). Yerel kurulumda her `vault_notes` satırı aynı path’li bir `.md` dosyasına karşılık gelir. Bulut önizlemede dosya sistemine erişim olmadığından satırlar `DB_MIRROR` / `VAULT_NOT_CONNECTED` olarak dürüstçe işaretlenir.

## Dürüstlük İlkesi
Bağlı olmayan entegrasyon (GPU, Ollama, harici API, SMTP, gerçek Vault dosyaları) “çalışıyor” gibi gösterilmez; Sistem Sağlığı’nda `NOT_CONFIGURED` veya `UNVERIFIED` olarak listelenir. Yalnızca veritabanı canlı sorguyla doğrulanır.
