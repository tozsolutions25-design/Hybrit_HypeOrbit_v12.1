# ORTAK SKILL KURULUM SIRASI — V2 (SEO + VIDEO PAKETİ)

> **Onay:** OZKAN, 2026-12-15 — bu paket de `registry_skills.json` / `mcp_registry.json` onayı sayılır (V1'in devamı).
> **Uygulayıcı:** OpenCode (Windows). **Kural dosyaları:** V1 (`SKILL_KURULUM_SIRA_V1.md`) + bu dosya.
> **Ortak kaynak:** `C:\HYPEORBIT_System\skills_shared\` · MCP kaydı: `C:\HYPEORBIT_System\mcp\mcp_registry.json`.
> **Paylaşım:** `mcp_registry.json` içindeki `allowed_clients: [HERMES, HERMES_DESKTOP, OPENCODE]` alanı sayesinde kayıtlı her MCP/skill **dahil+dış OpenCode ve Hermes (masaüstü)** tarafından ortak okunur. V1'deki Hermes junction'ı (`_shared`) bu paket için de geçerlidir.

## A. SEO — doğrulanan tablo (2026-12-15, GitHub API)

| # | Kullanıcının verdiği ad | DOĞRU repo | Tür / durum |
|---|---|---|---|
| S1 | search console mcp | `github.com/AminForou/mcp-gsc` (2.4k★) | MCP · **Google API anahtarı ister → OZKAN adımı** |
| S1a | (alternatif) | `github.com/iannuttall/seo` (CLI+MCP, GSC+GA4+Bing) | MCP/CLI · anahtar ister |
| S1b | (alternatif) | `github.com/crawlseo/crawlseo` (MIT, self-host, read-only MCP) | MCP · yerel dashboard |
| S2 | openseo | `github.com/TahaHachana/OpenSEO` (390★, Rust+Tauri URL denetleyici) | masaüstü/CLI · **%100 ücretsiz** |
| S2a | (skill sarmalayıcı) | `github.com/every-app/seo-party-skills` | OpenSEO için skill seti |
| S2b | (alternatif) | `github.com/theshajha/OpenSEO` (kapsamlı SEO API suite) | API suite |
| S3 | claudeseo | `github.com/AgriciDaniel/claude-seo` (**"claudeseo" mirror'u değil — 200 doğrulandı**) | SEO agent skill · ücretsiz |
| S3a | geo optimiser | `github.com/mverab/eGEOagents` (GEO/AEO — CLI + Claude Code + **MCP**) | GEO optimiser · ücretsiz |
| S3b | (alternatif GEO) | `github.com/onvoyage-ai/gtm-engineer-skills` (AEO/GEO, 16 kontrol) | skill · ücretsiz |

## B. VIDEO & MOTION — doğrulanan tablo (ekli liste kontrol edildi)

| # | Araç | DOĞRU repo | Maliyet |
|---|---|---|---|
| V1 | Cinecode | `github.com/sarpstar/cinecode` | **%100 ücretsiz** (MIT; Node 22+Python 3.9+FFmpeg+Chrome ile yerel render) |
| V2a | MotionForge (skill) | `github.com/aykutucesai/motionforge` | **%100 ücretsiz** (MIT) |
| V2b | MotionForge (SDK) | `github.com/codedbytahir/motionforge` | **%100 ücretsiz** (MIT) |
| V3 | OpenMontage | `github.com/OpenMontageInc/OpenMontage` | Çekirdek ücretsiz (AGPL-3.0) / **API boru hatları ücretli** — yerel sağlayıcı seçilmeli |
| V3x | (taşınmış) | `calesthio/OpenMontage` → **301, kullanılmayacak** | — |
| V4 | Lemo-Opuscar | `github.com/lemomo-ai/lemo-opuscar` | **%100 ücretsiz** (99 kod-tabanlı film stili; `plugin/skills/lemo-opuscar/` kopyalanır) |
| V5 | VideoLingo | `github.com/Huanshere/VideoLingo` | Çekirdek ücretsiz (Apache-2.0) / **varsayılan API'ler ücretli** → yerel WhisperX+Ollama+Edge-TTS ile ücretsiz |
| V5a | VideoLingo-MLX | `github.com/shog86/VideoLingo-MLX` | Apple Silicon için (bizde Windows → opsiyonel) |
| V6 | HyperFrames | `github.com/heygen-com/hyperframes` | Yerel CLI+skill ücretsiz (Apache-2.0) / **Studio Pro $25/ay ve bulut modelleri ücretli — kurulmaz** |
| V7 | pyVideoTrans (alternatif) | `github.com/jianchang512/pyvideotrans` | **%100 ücretsiz yerel çeviri/dublaj** |
| V8 | KrillinAI (alternatif) | `github.com/krillinai/KrillinAI` | **%100 ücretsiz** tek-binary CLI çeviri/dublaj |
| V9 | Manim (alternatif) | `github.com/ManimCommunity/manim` | **%100 ücretsiz** (programatik animasyon; pip) |

**Kural (V1 ile aynı):** skill seti olanlar (V1, V2a, V4, S2a, S3, S3a, S3b) → skill klasörü olarak klonla. Araçlar (V6, V7, V8, V9, S1, S2) → `_TOOLS` altına ince rehber SKILL.md + gerektiğinde `npx`/`pip`; depoyu skill'e KOPYALAMA. Ücretli bulut özellikleri (HeyGen Pro, OpenMontage API, VideoLingo varsayılan API) **kurulmaz** — rehberde "ücretli, OZKAN onayıyla" notu durur.

## C. Fazlar (V1'in F0–F6'sından sonra gelir)

| Faz | İçerik |
|---|---|
| G0 | `skills_shared\_SEO` ve `skills_shared\_VIDEO` alt klasörleri + V1 junction kontrolü |
| G1 | **mcp-gsc** skill+MCP kaydı (durum: `bekliyor-anahtar`) · alternatif olarak iannuttall/seo veya crawlseo (OZKAN seçer) |
| G2 | OpenSEO + seo-party-skills · claude-seo · eGEOagents (+ gtm-engineer-skills) |
| G3 | Cinecode · MotionForge (×2) · Lemo-Opuscar · HyperFrames rehberi |
| G4 | OpenMontage (yerel sağlayıcı moduyla) · VideoLingo (yerel mod) · pyVideoTrans · KrillinAI |
| G5 | Manim (pip) · FFmpeg zaten V1 F4'te |
| G6 | `registry_skills.json` + `mcp_registry.json` güncelleme + test raporu |

## D. Master Prompt — OpenCode'a V1'den SONRA verilecek

```text
Görev: V2 paketini (SEO + Video) kur. Önce docs/SKILL_KURULUM_SIRA_V1.md sonra
docs/SKILL_KURULUM_SIRA_V2.md dosyalarını oku. V1'deki kurallar (doğrulanmış repo tablosu esastır,
araç depoları skill'e kopyalanmaz, ücretli bulut özellikleri kurulmaz) bu paket için de geçerlidir.

1. Sıra: G0→G6 fazları birebir uygula; V1 kurulumunun bozulmadığını önce doğrula (skills_shared ve
   Hermes junction yerinde mi?).
2. Her yeni skill'i registry_skills.json'a ekle: {id, file:"_SEO/..." veya "_VIDEO/...", owner:"OPENCODE",
   status:"ACTIVE"}. V1 kayıtlarını silme/değiştirme.
3. mcp-gsc için mcp_registry.json'a sunucu ekle: {id:"mcp-gsc", description:"Google Search Console MCP",
   access:"read", scopes:["gsc"], status:"BEKLIYOR-ANAHTAR",
   allowed_clients:["HERMES","HERMES_DESKTOP","OPENCODE"]} — anahtar/OAuth adımı OZKAN'a aittir,
   credential DOSYASI ekleme, sadece kayıt ve kurulum rehberini yaz.
4. eGEOagents MCP varsa aynı allowed_clients üçlüsüyle kaydet.
5. Ücretli kalemleri (OpenMontage API, HeyGen Studio Pro, VideoLingo varsayılan API) KURMA; rehberine
   "ücretli — OZKAN onayıyla" yaz.
6. Lemo-Opuscar için repodaki plugin/skills/lemo-opuscar/ klasörünü skills_shared altına taşı.
7. Bitirince V1+Faz G raporunu ver: kurulan, bekleyen (anahtar isteyen), atlanan her madde tek tek.
   Ayrıca "dahil/dış OpenCode ve Hermes bu skill'leri okuyabilir mi?" sorusuna registry dosyalarındaki
   allowed_clients ve junction üzerinden kanıtla EVET de.
```

## E. Test (G6)

1. OpenCode (dış) ve OpenCode (iç): `_VIDEO/cinecode` ve `_SEO/claude-seo` skill'ini sor → isim + görev.
2. Hermes Desktop: junction üzerinden aynı iki skill'i sor → aynı cevap.
3. `mcp_registry.json` → `mcp-gsc` kaydı `allowed_clients` üçlüsünü içeriyor mu? (kanıt)
4. Cinecode ile tek karelik test render'ı (FFmpeg varsa) → yerel üretim kanıtı.
5. Bekleyenler listesi: mcp-gsc anahtarı, OpenMontage API, VideoLingo API → açıkça "OZKAN kararı".

## F. Lisans notları

- **AGPL-3.0 (OpenMontage):** yerel/özel kullanım serbest; dağıtımda kaynak açma yükümlülüğü var — panel'e gömülmez, skill olarak kalır.
- MIT/Apache (Cinecode, MotionForge, HyperFrames, VideoLingo, Manim, claude-seo, eGEOagents): sorun yok.
