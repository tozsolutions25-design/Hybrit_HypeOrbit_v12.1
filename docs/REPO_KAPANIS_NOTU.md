# Repo-only kapanış notu

## Kapsam

Bu PR yalnız repository kodunu, testlerini, build altyapısını ve dokümantasyonu ilgilendirir. MONSTER veya GAMER üzerinde servis, scheduled task, firewall, Tailscale, DHCP, restart veya gerçek render değişikliği yapılmadı.

## Bu PR ile kapatılan repo işleri

- Production worker tick'i ayrı `realWorkerTick` yoluna geçirildi; panel tick'i GAMER heartbeat'i oluşturamaz.
- Gerçek render modunda desteklenmeyen bir aşama simüle artefakt'a dönmez; `REAL_RENDER_UNSUPPORTED_STAGE` ile fail-closed davranır.
- `gamer.op=online` API isteği sahte heartbeat yerine `GAMER_ONLINE_MANUAL_BLOCKED` döndürür.
- Paneldeki sahte “Gamer'ı Aç / Kapat” kontrolleri kaldırıldı; ONLINE durumu yalnız gerçek worker heartbeat'inden okunur.
- Google Fonts build sırasında dış ağa bağımlılığı kaldırıldı; Inter, JetBrains Mono ve Space Grotesk fontsource variable paketleriyle yerel olarak bağlandı.
- `workerPolicy` regression testleri ve `npm test` scripti eklendi.

## Sandbox doğrulaması

- `npm test`: 3/3 PASS.
- `npm run typecheck`: PASS.
- `npm run lint`: 0 error; mevcut 5 warning (`<img>` ve kullanılmayan eslint-disable directive).
- `DATABASE_URL=postgresql://user:pass@127.0.0.1:5432/hypeorbit_build npm run build`: PASS. Değer yalnız build için kullanılan dummy bağlantı dizesidir.
- İzole embedded PostgreSQL + `drizzle-kit push` + `runFullSimulation`: **11/11 PASS** (V-TEST-01..08 ve X-01..03). Test sandbox'ı ve geçici PostgreSQL verisi temizlendi.

## Bu PR ile kapanmayan canlı işler

Panelin MONSTER'daki başlatma/kök nedeni, gerçek GAMER/ComfyUI/Ollama ve video üretimi, config/env değerlerinin sahibi tarafından onaylanması, Tailscale/ACL, GAMER firewall/DHCP, skills/vault kararları ve ajan otomasyonu canlı doğrulama/onay gerektirir. Bu nedenle PR merge'i projenin %100 tamamlandığı anlamına gelmez.

## Deploy notu

PR merge'i yalnız GitHub `main`'i günceller. Canlı klonda güncel commit'in pull edilmesi, `npm run build`, servis restart'ı ve health kontrolü ayrı bir deploy adımıdır.
