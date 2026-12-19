# ORTAK SKILL KURULUM SIRASI — V1 (Rev-2)

> **Onay:** OZKAN, 2026-12-15 — bu paket `registry_skills.json` / `mcp_registry.json` değişikliği için onay sayılır.
> **Rev-2 (2026-12-15):** Ücretli araçlar paketten ÇIKARILDI (Postiz, Firecrawl) — OZKAN kararı: ücretli sistem kullanılmayacak.
> **Uygulayıcı:** OpenCode (Windows). **Ortak kaynak:** `C:\HYPEORBIT_System\skills_shared\`.
> Vault `00_Ortak_Skills` klasörünün sabit yapısı V3 gereği DEĞİŞMEZ.

## 0. Doğrulanan repo tablosu (Rev-2: 15 kaynak)

| # | Kullanıcının verdiği ad | DOĞRU repo | Tür |
|---|---|---|---|
| 1 | affan/ecc | `github.com/affaan-m/ECC` | skill seti (OpenCode destekli) |
| 2 | opra/superpowers | `github.com/obra/superpowers` | skill seti |
| 3 | nextlevelbuilder/ui-ux-pro-max-skill | `github.com/nextlevelbuilder/ui-ux-pro-max-skill` | skill |
| 4 | mattpocock/skills | `github.com/mattpocock/skills` | skill seti |
| 5 | anthropic skills | `github.com/anthropics/skills` ("s" ile) | skill seti |
| 6 | mvanhorn/last30days-skill | `github.com/mvanhorn/last30days-skill` | skill |
| 7 | kajisho5/ffmpeg-skill | `github.com/kajisho5/ffmpeg-skill` | skill |
| 8 | Agent-Reach | `github.com/Panniantong/Agent-Reach` | CLI + skill |
| 9 | Impeccable | `github.com/pbakaus/impeccable` | skill |
| 10 | stitch-skills | `github.com/google-labs-code/stitch-skills` | skill seti |
| 11 | AgentShield | `github.com/affaan-m/agentshield` | güvenlik tarayıcı (CLI) |
| 12 | MarkItDown | `github.com/microsoft/markitdown` | araç (pip) |
| 13 | Playwright | `github.com/microsoft/playwright` | araç (npx) |
| 14 | Crawl4AI | `github.com/unclecode/crawl4ai` | araç (pip) |
| 15 | Framer Motion / Remotion | npm `framer-motion` · `github.com/remotion-dev/remotion` | framework (npm) |

**Çıkarılanlar (ücretli — listeye geri alınmaz):** Postiz (MCP+platform), Firecrawl (API anahtarı).
**Kural:** 1, 2, 4, 6, 9 → doğrudan skill klasörü. 3, 5, 10 → depodaki `skills/` altındaki alt klasörleri tek tek kopyala. 12–15 → **depoyu skill'e klonlama**; `tools/` altına ince rehber `SKILL.md` yaz + aracı gerektiğinde `npx`/`pip` ile kur. 7, 8, 11 → skill + CLI.

## 1. Hedef yapı

```
C:\HYPEORBIT_System\skills_shared\
  <skill-ad>\SKILL.md          ← tüm skill'ler burada
  _TOOLS\                      ← araç rehberleri (MarkItDown, Playwright, Crawl4AI, Motion, Remotion)
registry_skills.json           ← kayıt listesi (proje kökü)
```

Hermes görünürliği için (bir kez): `mklink /J "D:\HYPEORBIT_Doc\99_PROJE_DISI\HERMES\.agents\skills\_shared" "C:\HYPEORBIT_System\skills_shared"`

## 2. Kurulum fazları (sıra değişmez)

| Faz | İçerik | Neden önce |
|---|---|---|
| F0 | `skills_shared` klasörü + git/node kontrolü | altyapı |
| F1 | ECC · superpowers · anthropics/skills · mattpocock · last30days | agent disiplini önce |
| F2 | ui-ux-pro-max · impeccable · stitch-skills | tasarım becerileri |
| F3 | Agent-Reach · Crawl4AI · Playwright · MarkItDown | veri erişimi/kazıma |
| F4 | ffmpeg-skill · Remotion · Framer Motion rehberi | medya üretimi |
| F5 | AgentShield | güvenlik |
| F6 | registry kaydı + iki agent'ta test | doğrulama |

## 3. Master Prompt — OpenCode'a aynen verilecek

```text
Görev: Ortak skill alanına onaylı V1 paketini kur. Önce docs/SKILL_KURULUM_SIRA_V1.md (Rev-2) dosyasını
oku ve tablodaki DOĞRU repo adlarını kullan.

1. Kök: C:\HYPEORBIT_System\skills_shared\ — yoksa oluştur. Skill'ler: <ad>\SKILL.md biçiminde.
2. Sıra: F0→F6 fazları birebir uygula; faz atlama yok.
3. Skill tipi kaynakları (1,2,4,6,9 + 3,5,10'un skills/ alt klasörleri): git clone --depth 1 geçici
   klasöre çek, sadece skill dosyalarını taşı, geçici klasörü sil.
4. Araç tipi kaynakları (12,13,14,15): repo KOPYALAMA. skills_shared\_TOOLS\<ad>\SKILL.md olarak
   kısa rehber yaz (ne işe yarar, kurulum komutu, 3 örnek kullanım). Aracı sadece rehberdeki komutla kur.
5. ECC ve superpowers kendi README yolunu izlesin; çakışan hook varsa hook devre dışı, skill'ler kalır.
6. registry_skills.json'a her skill için kayıt ekle (V1 şeması); mevcut kayıtları silme/değiştirme.
7. Hermes junction bir kez: mklink /J "D:\HYPEORBIT_Doc\99_PROJE_DISI\HERMES\.agents\skills\_shared"
   "C:\HYPEORBIT_System\skills_shared" (junction varsa tekrarlama).
8. ÜCRETLİ MADDE EKLEME (Postiz, Firecrawl çıkarıldı — OZKAN kararı); istek gelirse OZKAN'a sor.
9. Bitirince rapor: faz başına kurulan/atlanan, hatalar; adımları tek tek yaz.
Bu kurulum OZKAN onayıyla yapılır (2026-12-15).
```

## 4. Test (F6)

1. OpenCode: 3 rastgele skill'i sor → isim + ne işe yaradığını söylemeli.
2. Hermes: aynı 3 skill → junction üzerinden görmeli.
3. AgentShield bir skill klasöründe çalıştır → rapor al.
4. `npx playwright --version` → araç iniyor mu.
5. Bekleyenler: GSC anahtarı (ücretsiz Google hesabı adımı) — raporda açık dursun.

## 5. Riskler

- **ECC** hook/memory taşır — çakışan hook devre dışı, skill'ler kalır.
- **stitch-skills** Stitch MCP olmadan metin rehberidir; MCP ayrı karar.
- Çok büyük depolar (remotion, playwright) skill klasörüne klonlanmaz — kural 4.
- Vault `00_Ortak_Skills` içeriği V3 Bölüm 0 sabit listesiyle sınırlıdır.
