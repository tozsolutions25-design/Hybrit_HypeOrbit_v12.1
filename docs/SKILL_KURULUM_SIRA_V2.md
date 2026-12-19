# ORTAK SKILL KURULUM SIRASI — V2 (SEO + VIDEO PAKETİ, Rev-2)

> **Onay:** OZKAN, 2026-12-15 (V1'in devamı).
> **Rev-2 (2026-12-15):** Ücretli/Platform araçları ÇIKARILDI — OpenMontage, VideoLingo (+MLX), HyperFrames/HeyGen. Karar: ücretli sistem kullanılmayacak; listeye ücretli madde eklenmez.
> **Uygulayıcı:** OpenCode (Windows). **Ortak kaynak:** `C:\HYPEORBIT_System\skills_shared\` · MCP: `C:\HYPEORBIT_System\mcp\mcp_registry.json`.
> **Paylaşım:** `allowed_clients: [HERMES, HERMES_DESKTOP, OPENCODE]` → kayıtlı her MCP/skill dahil+dış OpenCode ve Hermes tarafından ortak okunur.

## A. SEO — doğrulanan tablo (ücretsiz)

| # | Kullanıcının verdiği ad | DOĞRU repo | Tür / durum |
|---|---|---|---|
| S1 | search console mcp | `github.com/AminForou/mcp-gsc` (2.4k★) | MCP · **Google anahtarı ister → OZKAN adımı (ücretsiz)** |
| S1a | (alternatif) | `github.com/iannuttall/seo` | MCP/CLI · anahtar ister |
| S1b | (alternatif) | `github.com/crawlseo/crawlseo` (MIT) | self-host MCP |
| S2 | openseo | `github.com/TahaHachana/OpenSEO` (390★) | masaüstü/CLI · %100 ücretsiz |
| S2a | (skill sarmalayıcı) | `github.com/every-app/seo-party-skills` | skill seti |
| S2b | (alternatif) | `github.com/theshajha/OpenSEO` | API suite |
| S3 | claudeseo | `github.com/AgriciDaniel/claude-seo` | SEO agent skill · ücretsiz |
| S3a | geo optimiser | `github.com/mverab/eGEOagents` (CLI+MCP) | GEO · ücretsiz |
| S3b | (alternatif GEO) | `github.com/onvoyage-ai/gtm-engineer-skills` | skill · ücretsiz |

## B. VIDEO & MOTION — doğrulanan tablo (Rev-2: ücretli olanlar çıkarıldı)

| # | Araç | DOĞRU repo | Maliyet |
|---|---|---|---|
| V1 | Cinecode | `github.com/sarpstar/cinecode` | **%100 ücretsiz** (MIT; yerel render) |
| V2a | MotionForge (skill) | `github.com/aykutucesai/motionforge` | **%100 ücretsiz** (MIT) |
| V2b | MotionForge (SDK) | `github.com/codedbytahir/motionforge` | **%100 ücretsiz** (MIT) |
| V3 | Lemo-Opuscar | `github.com/lemomo-ai/lemo-opuscar` | **%100 ücretsiz** (99 film stili) |
| V4 | pyVideoTrans (alternatif) | `github.com/jianchang512/pyvideotrans` | **%100 ücretsiz yerel çeviri/dublaj** |
| V5 | KrillinAI (alternatif) | `github.com/krillinai/KrillinAI` | **%100 ücretsiz** tek-binary CLI |
| V6 | Manim (alternatif) | `github.com/ManimCommunity/manim` | **%100 ücretsiz** (pip) |

**Çıkarılanlar (Rev-2):** OpenMontage (AGPL + ücretli API'ler), VideoLingo (+MLX, varsayılan API'leri ücretli), HyperFrames (Studio Pro $25/ay + HeyGen bulut).

**Kural:** skill seti olanlar (V1, V2a, V3, S2a, S3, S3a, S3b) → skill klasörü olarak klonla. Araçlar (S1, S2, V4, V5, V6) → `_TOOLS` altına ince rehber SKILL.md + gerektiğinde `npx`/`pip`; depoyu skill'e KOPYALAMA. **Listeye ücretli madde eklenmez.**

## C. Fazlar (V1'in F0–F6'sından sonra)

| Faz | İçerik |
|---|---|
| G0 | `skills_shared\_SEO` ve `_VIDEO` alt klasörleri + V1 doğrulaması |
| G1 | **mcp-gsc** skill + MCP kaydı (durum: `bekliyor-anahtar`) |
| G2 | OpenSEO + seo-party-skills · claude-seo · eGEOagents + gtm-engineer-skills |
| G3 | Cinecode · MotionForge (×2) · Lemo-Opuscar |
| G4 | pyVideoTrans · KrillinAI rehberi |
| G5 | Manim (pip) · FFmpeg V1 F4'te |
| G6 | registry güncelleme + test raporu |

## D. Master Prompt — OpenCode'a V1'den SONRA

```text
Görev: V2 paketini (SEO + Video, Rev-2) kur. Önce docs/SKILL_KURULUM_SIRA_V1.md (Rev-2) sonra
docs/SKILL_KURULUM_SIRA_V2.md (Rev-2) dosyalarını oku. V1 kuralları bu paket için de geçerlidir.

1. Sıra: G0→G6; V1 kurulumu bozulmadan.
2. Her yeni skill'i registry_skills.json'a ekle (_SEO/... veya _VIDEO/..., owner OPENCODE, ACTIVE).
   V1 kayıtlarını silme/değiştirme.
3. mcp-gsc için mcp_registry.json: {id:"mcp-gsc", description:"Google Search Console MCP", access:"read",
   scopes:["gsc"], status:"BEKLIYOR-ANAHTAR", allowed_clients:["HERMES","HERMES_DESKTOP","OPENCODE"]} —
   credential dosyası EKLEME, yalnız rehber yaz.
4. eGEOagents MCP varsa aynı allowed_clients üçlüsüyle kaydet.
5. ÜCRETLİ/ÇIKARILMIŞ ARAÇ KURMA (OpenMontage, VideoLingo, HyperFrames, Firecrawl, Postiz çıkarıldı);
   listeye ücretli madde ekleme.
6. Lemo-Opuscar için plugin/skills/lemo-opuscar/ klasörünü skills_shared altına taşı.
7. Bitirince V1+V2 faz raporu + "dahil/dış OpenCode ve Hermes okuyabilir mi?" kanıtı (allowed_clients
   + junction üzerinden EVET).
```

## E. Test (G6)

1. OpenCode (dış/iç): `_VIDEO/cinecode` ve `_SEO/seo` → isim + görev.
2. Hermes: junction üzerinden aynı iki skill → aynı cevap.
3. `mcp-gsc` kaydı allowed_clients üçlüsünü içeriyor mu.
4. Cinecode ile tek karelik test render (FFmpeg kuruluysa).
5. Bekleyenler: GSC anahtarı → açıkça "OZKAN kararı".

## F. Lisans notları

- MIT/Apache (Cinecode, MotionForge, pyVideoTrans, Manim, claude-seo, eGEOagents): sorun yok.
- Çıkarılan AGPL-3.0 OpenMontage pakette değildir.
