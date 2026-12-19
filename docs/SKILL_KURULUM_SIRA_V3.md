# ORTAK SKILL KURULUM SIRASI — V3 (ClawHub→GitHub Doğrulama + Ücretli Temizlik)

> **Onay:** OZKAN, 2026-12-15. V1/V2'ye ekler; çelişkide bu dosya esastır.
> **Karar 1 — Ücretli sistem kullanılmaz:** V1/V2 listelerinden çıkarıldı; kurulu rehber/registry kayıtları da temizlenir (madde H1).
> **Karar 2 — ClawHub paketleri:** yalnız GitHub orijinali doğrulanana kadar kurulur; bulunamayanla uğraşılmaz (elendi sayılır).

## A. ClawHub → GitHub doğrulama tablosu (2026-12-15, GitHub API)

### A1. KURULACAK (GitHub + SKILL.md doğrulandı ✓)

| ClawHub adı | DOĞRU GitHub repo | Kanıt |
|---|---|---|
| @shreefentsar/remotion-video-toolkit | `github.com/shreefentsar/remotion-video-toolkit` | kök `SKILL.md` + `rules/` |
| @tomstools11/prompt-engineering-expert | `github.com/S3LabsAI/prompt-engineering-expert` (301 taşındı) | `SKILL.md` + `references/` |
| @pskoett/self-improving-agent | `github.com/pskoett/self-improving-agent` | `self-improving-agent/SKILL.md` + hooks/scripts |
| @jacky1n7/openclaw-tavily-search | `github.com/Jacky1n7/openclaw-skill-tavily-search` | `tavily-search/SKILL.md` + scripts |
| @matrixy/agent-browser-clawdbot | `github.com/MaTriXy/agent-browser-skill` | `skills/agent-browser-clawdbot/` (+ `agent-browser`) |
| @cellcog/image-generation-cellcog | `github.com/CellCog/skills` | `skills/` altında 40 skill; `image-generation-cellcog` ✓ |
| @panniantong/agent-reach | `github.com/Panniantong/Agent-Reach` | **KURULU (V1 F3)** — tekrar kurulmaz |
| (opsiyonel ek) | `github.com/wlshlad85/agent-skills` | 15+ genel mühendislik skill'i — ClawHub'deki "superpowers" karşılığı DEĞİL, ayrı paket |

### A2. ELENEN (GitHub'sı bulunamadı — ClawHub'de kalmış; uğraşma yok)

`mpociot/superdesign` · `xobi667/ui-ux-pro-max` · `byungkyu/youtube-api-skill` · `mahmoudadelbghany/ffmpeg-video-editor` · `steipete/obsidian` · `steipete/notion` · `maximeprades/auto-updater` · `matagul/desktop-control` · `kowl64/n8n-workflow-automation` · `ide-rea/baidu-search` · `jaaneek/x-search` · `michaelgathara/youtube-watcher` · `isainazar/openclaw-find-skills` · `biostartechnology/humanizer` · `zlc000190/using-superpowers` · `wlshlad85/superpowers`

**Mükerrer notları:** ui-ux-pro-max → `nextlevelbuilder/ui-ux-pro-max-skill` ZATEN kurulu (V1 F2) · superpowers → `obra/superpowers` ZATEN kurulu (V1 F1) · ffmpeg → `kajisho5/ffmpeg-skill` ZATEN kurulu (V1 F4) · agent-reach → kurulu (A1).

## B. Fazlar

| Faz | İçerik |
|---|---|
| H1 | **Ücretli temizlik:** `_TOOLS\firecrawl`, `_TOOLS\postiz`, `_TOOLS\openmontage`, `_TOOLS\videolingo`, `_TOOLS\hyperframes` rehberleri (varsa) sil · `registry_skills.json`'dan bu isimli kayıtları kaldır · `mcp_registry.json`'dan `postiz` kaydını kaldır. KALANLAR: mcp-gsc, eGEOagents, agent-reach (ücretsiz). |
| H2 | **Yeni skill'ler (A1):** her repoyu `git clone --depth 1` → içindeki skill klasörünü/SKILL.md'i `skills_shared\<ad>\` altına taşı → geçici klasörü sil. `CellCog/skills` için yalnız `skills/image-generation-cellcog/` (istediğin diğerleri ayrı talep). |
| H3 | `registry_skills.json`'a A1 kayıtları (owner: OPENCODE, status: ACTIVE) — mevcut kayıtlara dokunma. |
| H4 | Entegrasyon: junction script'i (Aşağıda) + OpenCode `@` / Hermes `/skills` testi. |

## C. Entegrasyon Junction Script'i (PowerShell — H4)

```powershell
$pool = "C:\HYPEORBIT_System\skills_shared"
$targets = @("$env:USERPROFILE\.config\opencode\skills",
             "D:\HYPEORBIT_Doc\99_PROJE_DISI\HERMES\.agents\skills",
             "$env:LOCALAPPDATA\hermes\skills")
$skills = Get-ChildItem $pool -Recurse -Directory | Where-Object { Test-Path (Join-Path $_.FullName "SKILL.md") }
foreach ($t in $targets) { New-Item -ItemType Directory -Force $t | Out-Null }
$made=0; $skip=0
foreach ($s in $skills) { foreach ($t in $targets) {
  $link = Join-Path $t $s.Name
  if (Test-Path $link) { $skip++; continue }
  New-Item -ItemType Junction -Path $link -Target $s.FullName | Out-Null; $made++
}}
"Junction: $made · atlandı: $skip · skill: $($skills.Count)"
```

Not: OpenCode `@` keşif yolları `.opencode\skills\`, `.claude\skills\`, `%USERPROFILE%\.config\opencode\skills\`, `~\.claude\skills\` (first-party `skill` aracı var). Hermes `/skills`: proje `.agents\skills` + `%LOCALAPPDATA%\hermes\skills`. **Hermes Desktop → Settings → Project directory = `D:\HYPEORBIT_Doc\99_PROJE_DISI\HERMES` olmalı.**

**Rev-3 düzeltme (2026-12-19, OpenCode V3 raporu bulguları — gerçek dizinler):**
- OpenCode (v2.6.4): `XDG_CONFIG_HOME=C:\HYPEORBIT_System\config` → gerçek küresel config **`C:\HYPEORBIT_System\config\opencode\skills`** (yukarıdaki 1. hedef `%USERPROFILE%\.config\opencode\skills` bu ortamda TARANMIYOR; OPENCODE dizininde `@` 3 builtin gördü).
- Hermes: `HERMES_HOME=C:\HypeOrbit\hermes-home` → gerçek yerel skill dizini **`C:\HypeOrbit\hermes-home\skills`** (3. hedef `%LOCALAPPDATA%\hermes\skills` okunmuyor). Proje kipi ayrıca `.git` + `skills.trusted_project_dirs` ister (HERMES dizininde `.git` yok) → **yerel dizine junction bu engeli gereksiz kılar.**
- Katalog (v12.1a) haritası: **MONSTER** = `C:\HYPEORBIT_System` + `D:\HYPEORBIT_Doc` · **TOZ-GAMER** = `E:\LOCAL` (onaylı kök) + `E:\Toz_Local` (kişisel, sistem dışı). `C:\AI`, `D:\HypeOrbit` YOK (17.12.2026 taşındı). GAMER işleri Monster'dan planlanır, üretim GAMER'da (local ComfyUI/LTX2.5/Z-Image Turbo).
- Onay sonrası yapılacak: junction hedef listesine bu iki gerçek dizin eklenir (+2 hedef: `C:\HYPEORBIT_System\config\opencode\skills` ve `C:\HypeOrbit\hermes-home\skills`).

## D. Master Prompt — OpenCode'a (V1+V2'den sonra)

```text
Görev: V3 paketi — ücretli temizlik + doğrulanmış ClawHub→GitHub skill'leri. Önce
docs/SKILL_KURULUM_SIRA_V3.md dosyasını oku; V1/V2 (Rev-2) kuralları geçerlidir.

1. H1: Ücretli temizliği yap — _TOOLS rehberleri, registry kayıtları ve mcp_registry'den postiz kaydı
   (listede adı geçenler: firecrawl, postiz, openmontage, videolingo, hyperframes). mcp-gsc ve
   eGEOagents'e dokunma (ücretsiz).
2. H2: A1 tablosundaki repo adlarıyla kur (Mükerrer/A1-Agent-Reach hariç). Yalnız skill dosyaları
   taşınır; depolar geçici klasöre klonlanır ve silinir. CellCog'dan yalnız image-generation-cellcog.
3. H3: registry kayıtları — mevcut kayıtlar silinmez.
4. H4: junction script'ini çalıştır; sonra OpenCode'da @ ve Hermes'de /skills ile test et.
5. Elenen (A2) listesinden HİÇBİRİ kurulmaz; istek gelirse OZKAN'a sor.
6. Rapor: H1 kaldırılanlar, H2 kurulanlar, H4 junction sayısı + test kanıtı; kanıt dosyası yaz.
```

## E. Test

1. OpenCode'da `@` → A1 skill'leri görünmeli (özellikle tavily-search, agent-browser-clawdbot).
2. Hermes `/skills` → aynı isimler görünmeli (Project directory doğruysa).
3. `registry_skills.json` → H1 kayıtları gitmiş, H3 kayıtları gelmiş, eskiler duruyor.
4. `mcp_registry.json` → postiz yok, mcp-gsc + ho-* duruyor.
