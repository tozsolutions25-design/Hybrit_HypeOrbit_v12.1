# ORTAK SKILL KURULUM SIRASI — V1 (Onaylı Paket)

> **Onay:** OZKAN, 2026-12-15 — bu paket `registry_skills.json` / `mcp_registry.json` değişikliği için onay sayılır.
> **Uygulayıcı:** OpenCode (Windows). **Talimat:** aşağıdaki "Master Prompt".
> **Ortak kaynak:** `C:\HYPEORBIT_System\skills_shared\` (bkz. `docs/OPENCODE_AGENTS.md` madde 1).
> Vault `00_Ortak_Skills` klasörünün sabit yapısı V3 gereği DEĞİŞMEZ; dışarıdan gelen skill'ler oraya değil, shared alana kurulur.

## 0. Doğrulanan repo tablosu (2026-12-15, GitHub API ile kontrol edildi)

| # | Kullanıcının verdiği ad | DOĞRU repo | Tür |
|---|---|---|---|
| 1 | affan/ecc | `github.com/affaan-m/ECC` | skill seti (harness optimizasyonu; OpenCode destekli) |
| 2 | opra/superpowers | `github.com/obra/superpowers` | skill seti |
| 3 | nextlevelbuilder/ui-ux-pro-max-skill | `github.com/nextlevelbuilder/ui-ux-pro-max-skill` | skill |
| 4 | mattpocock/skills | `github.com/mattpocock/skills` | skill seti |
| 5 | anthropic skills | `github.com/anthropics/skills` (**"s" ile — `anthropic/skills` 404**) | skill seti |
| 6 | mvanhorn/last30days-skill | `github.com/mvanhorn/last30days-skill` | skill |
| 7 | kajisho5/ffmpeg-skill | `github.com/kajisho5/ffmpeg-skill` | skill |
| 8 | Postiz | MCP: `github.com/antoniolg/postiz-mcp` · platform: `github.com/gitroomhq/postiz-app` | MCP + self-host platform |
| 9 | Agent-Reach | `github.com/Panniantong/Agent-Reach` | CLI + skill |
| 10 | Impeccable | `github.com/pbakaus/impeccable` | skill |
| 11 | stitch-skills | `github.com/google-labs-code/stitch-skills` | skill seti (Stitch MCP gerektirir) |
| 12 | AgentShield | `github.com/affaan-m/agentshield` | güvenlik tarayıcı (CLI) |
| 13 | MarkItDown | `github.com/microsoft/markitdown` | araç (pip) |
| 14 | Firecrawl | `github.com/firecrawl/firecrawl` (mendableai taşındı) | araç/MCP (API anahtarı ister) |
| 15 | Playwright | `github.com/microsoft/playwright` | araç (npx) |
| 16 | Crawl4AI | `github.com/unclecode/crawl4ai` | araç (pip) |
| 17 | Framer Motion / Remotion | Motion: `github.com/framer/motion` (npm `framer-motion`) · Remotion: `github.com/remotion-dev/remotion` | framework (npm) |

**Kural:** 1–2, 4, 6, 10 → doğrudan skill klasörü. 3, 5, 11 → depodaki `skills/` altındaki alt klasörleri tek tek kopyala. 13–17 → **depoyu skill'e klonlama**; `tools/` altına ince rehber `SKILL.md` yaz + aracı gerektiğinde `npx`/`pip` ile kur. 7, 9, 12 → skill + CLI. 8 → MCP (platform ayrı karar).

## 1. Hedef yapı

```
C:\HYPEORBIT_System\skills_shared\
  <skill-ad>\SKILL.md          ← tüm skill'ler burada (ad = tablodaki kısa ad)
  _TOOLS\                      ← araç rehberleri (MarkItDown, Firecrawl, Playwright, Crawl4AI, Motion, Remotion)
registry_skills.json           ← kayıt listesi (proje kökü, madde 2 onayı bu paketle verildi)
```

Hermes'in de görmesi için (yönetici yetkisiyle, bir kez):

```cmd
mklink /J "D:\HYPEORBIT_Doc\99_PROJE_DISI\HERMES\.agents\skills\_shared" "C:\HYPEORBIT_System\skills_shared"
```

## 2. Kurulum fazları (sıra değişmez)

| Faz | İçerik | Neden önce |
|---|---|---|
| F0 | `skills_shared` klasörü + git kontrolü | altyapı |
| F1 | ECC · superpowers · anthropics/skills · mattpocock · last30days | agent disiplini önce (diğer her şey bu kurallarla kullanılacak) |
| F2 | ui-ux-pro-max · impeccable · stitch-skills | tasarım becerileri (GAMER/UI işleri için) |
| F3 | Agent-Reach · Firecrawl · Crawl4AI · Playwright · MarkItDown | veri erişimi/kazıma |
| F4 | ffmpeg-skill · Remotion · Framer Motion | medya üretimi |
| F5 | Postiz (MCP) · AgentShield | yayın + güvenlik (API/hosting kararı OZKAN'a) |
| F6 | registry kaydı + iki agent'ta test | doğrulama |

## 3. Master Prompt — OpenCode'a aynen verilecek

```text
Görev: Ortak skill alanına onaylı paketi kur. Önce docs/SKILL_KURULUM_SIRA_V1.md dosyasını oku ve
tablodaki DOĞRU repo adlarını kullan (verdiğim adlarla repo adları farklı olabilir; dosyadaki tablo esastır).

Kurallar:
1. Kök: C:\HYPEORBIT_System\skills_shared\ — yoksa oluştur. Skill'ler: <ad>\SKILL.md biçiminde.
2. Sıra: dosyadaki F0→F6 fazları birebir uygula; faz atlama yok.
3. Skill tipi kaynakları (1,2,4,6,7,9,10 + 3,5,11'in skills/ alt klasörleri): git clone --depth 1 ile geçici
   klasöre çek, sadece skill klasörünü/mk.md dosyalarını skills_shared altına taşı, geçici klasörü sil.
4. Araç tipi kaynakları (13,14,15,16,17): repo KOPYALAMA. skills_shared\_TOOLS\<ad>\SKILL.md olarak kısa
   rehber yaz (ne işe yarar, kurulum komutu, 3 örnek kullanım). Aracı sadece rehberdeki komutla kur.
5. ECC ve superpowers kurulumu kendi README'sindeki yolu izlesin; çakışan hook varsa hook'ları devre dışı
   bırak, skill'leri tut.
6. registry_skills.json dosyasına her skill için {ad, kaynak_repo, yol, faz, durum:"kuruldu"} ekle.
   mcp_registry.json'a sadece Postiz MCP'yi {ad:"postiz", durum:"bekliyor-anahtar"} olarak ekle.
7. Postiz platformu (postiz-app) KURMA; Firecrawl API anahtarı KURMA — ikisi de OZKAN kararıyla bekler.
8. Hermes için bir kez: mklink /J "D:\HYPEORBIT_Doc\99_PROJE_DISI\HERMES\.agents\skills\_shared"
   "C:\HYPEORBIT_System\skills_shared" (junction varsa tekrarlama).
9. Bitirince rapor ver: faz başına kurulan/adı geçen/atabilen skill sayısı, hatalar, bekleyenler (anahtar
   isteyenler). Raporda hiçbir adımı atladığını tek tek yaz.

Bu kurulum OZKAN onayıyla yapılır (2026-12-15 paket onayı).
```

## 4. Hermes tarafı — kurulumdan sonraki tek cümle

```text
Bu klasördeki AGENTS.md'yi oku, buna göre çalış. Ortak skill'ler .agents\skills\_shared altında;
önce onları gör, sonra görevi al.
```

## 5. Test (F6)

1. OpenCode: `skills_shared` içindeki 3 rastgele skill'i sor → isim + ne işe yaradığını söylemeli.
2. Hermes Desktop: aynı 3 skill'i sor →junction üzerinden görmeli.
3. AgentShield'ı bir skill klasöründe çalıştır → rapor al.
4. Playwright rehberinden tek bir `npx playwright` komutu çalıştır → araç iniyor mu bak.
5. Bekleyenler listesi (Postiz anahtarı, Firecrawl anahtarı) raporda açık duruyor mu?

## 6. Riskler / özel durumlar

- **ECC** hook/memory sistemleri taşır — başka harness hook'u varsa F1'de çakışma raporla, susturma.
- **stitch-skills** Stitch MCP olmadan sadece metin rehberidir; MCP'yi OZKAN isterse ayrı ekleriz.
- **Agent-Reach** CLI kurulumu platform bağımlı; Windows'da npm paketini dene, olmazsa raporla.
- **Çok büyük depolar** (remotion, playwright) asla skill klasörüne klonlanmaz — kural 4.
- Vault `00_Ortak_Skills` içeriği V3 Bölüm 0'daki sabit listeyle sınırlıdır; bu paket oraya dokunmaz.
