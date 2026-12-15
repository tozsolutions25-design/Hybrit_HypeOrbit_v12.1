# HYPEORBIT V11 - SANAL DOGRULAMA & FAZ-KILITLI KURULUM RUNBOOK'U
# Hazirlayan: @TozSolutions | Nihai otorite: OZKAN | Tarih: 2026-12-13
# Hedef: mimariyi hic bilmeyen bir AI ajan veya insan muhendis icin tam rehber

## 0. SIFIRDAN OZET
HypeOrbit, TozEcoSolutions icinde calisan hibrit bir otonom ofis mimarisidir.
Rroller: OZKAN (nihai insan otorite) -> HERMES (tek CEO/orkestrator) ->
BIRIM-01..06 (uzman birimler) -> OPENCODE (cagriya bagli teknik mudahale).
Tek kontrollu yazma kapisi BROKER, acil durdurma SENTINEL/STOP,
ortak katman skills_shared + mcp, model rotalama models_router.

## 1. ALTIN KURALLAR
1. Tek seferde yigma yasagi: once TAM SANAL SIMULASYON, sonra faz bolum bolum.
2. Kanit olmadan kapi acilmaz: her faz sonunda komut ciktisi + SHA-256 iceren
   KANIT dosyasi yazilmadan sonraki adima gecilmez.
3. Uydurma ve varsayim yasagi: dogrulanamayan her sey "DOGRULANAMADI" yazilir.
4. Nihai insan otoritesi: dis yayin, harcama, kritik silme, guvenlik/port/kok
   degisikligi, yeni skill/MCP/model canliya alimi, Cuma Vault/Skill onaylari ve
   FINAL_HIGHRES gecisi yalnizca OZKAN.

## 2. KLASOR AGACI
Kurulum betigi: `HYPEORBIT_TREE.ps1` (ASCII standart, Turkce karakter yok)
- C:\HYPEORBIT_System  -> core, broker, sentinel, mcp, skills_shared,
  models_router, opencode_ops, logs, backups_sys
- D:\HYPEORBIT_Doc     -> 01_VAULT, 02_MAILBOX_IN, 03_OUTBOX_AJAN,
  04_INBOX_ONAY, 05_GRAPH, 06_MEDYA_VE_VERI, 07_PROJELER, 08_ARSIV_KANIT
- E:\LOCAL (TOZ-GAMER) -> worker_agent, ollama, comfyui, gpu_models,
  gpu_work/{incoming_jobs,stage1_lowres,stage2_highres,outbox_verified}, logs_local

## 3. FAZ-KILITLI KURULUM (her faz PASS olmadan sonrakine GECILMEZ)
FAZ 1  Klasor agaci + ag/ping + disk          -> KANIT_FAZ1_KLASOR_AG.txt
FAZ 2  Broker, sentinel, karantina, audit, STOP -> KANIT_FAZ2_GUVENLIK_BROKER.txt
FAZ 3  Model router, MCP, skills, HERMES/OPENCODE -> KANIT_FAZ3_MODELLER_AJANLAR.txt
FAZ 4  4 ekranli Dashboard/WebUI               -> KANIT_FAZ4_DASHBOARD.txt
FAZ 5  TOZ-GAMER worker_agent + kuyruk         -> KANIT_FAZ5_GAMER_WORKER.txt
FAZ 6  Canli TEST-01..07 final dogrulama       -> KANIT_FAZ6_TEST_RAPORU.txt
Her kanita tarih/saat, cihaz adi, islem, cikti ozeti ve SHA-256 yazilir.

## 4. SANAL TEST PAKETI (ADIM 0.2 - bu ortamda calistirildi)
V-TEST-01  Emir -> Hermes -> Birim -> Outbox -> Onay -> Broker -> SHA-256 + audit
V-TEST-02  Gamer OFFLINE iken QUEUED + auto_pull ile devralma
V-TEST-03  DRAFT_LOWRES -> param_lock -> onay -> APPROVE_HIGHRES -> FINAL_HIGHRES
           (onaysiz terfi BLOCKED olmak zorunda)
V-TEST-04  Prompt injection iceren guvenilmeyen girdinin karantinada yakalanmasi
V-TEST-05  Harici Desktop: ortak katman okuma + cekirdek yazma siniri
V-TEST-06  Haftalik defter [VAULT_ADAY] -> Cuma kapisi -> Broker Vault -> Graphify
V-TEST-07  OPENCODE izole onarim kaniti + STOP kill-switch durdur/geri al
Cikti: D:\HYPEORBIT_Doc\08_ARSIV_KANIT\KANIT_SANAL_SIMULASYON_V11.txt (+ SHA-256)

## 5. IKI KADEMELI MEDYA URETIMI
ASAMA 1 DRAFT_LOWRES -> param_lock (prompt, sahne/hareket, seed, workflow,
       zamanlama/ses kilitlenir) -> ONAY KAPISI (WAITING_APPROVAL)
KARAR   APPROVE_HIGHRES | REVISE_DRAFT | REJECT_CANCEL | BYPASS_DRAFT (acikca)
ASAMA 2 FINAL_HIGHRES  -> ayni kilitli parametrelerle uretim -> SHA-256 dogrulama
       -> 06_MEDYA_VE_VERI/final_highres + 07_PROJELER

## 6. DASHBOARD / WEBUI 4 EKRAN
[1] Gorev/Emir   [2] Onay Kuyrugu (DRAFT_LOWRES onizleme + APPROVE_HIGHRES)
[3] Gamer & Kuyruk (ONLINE/OFFLINE, auto_pull/manual_release, sira)
[4] Log/Kanit (audit.jsonl, SHA-256, STOP acil durdurma)

## 7. GUVENLIK
- Cekirdek klasorlere dogrudan yazma YOK; tum yazma Broker + SHA-256 + audit.jsonl.
- API anahtari kod/log/vault'a YAZILMAZ; yalnizca env.example'daki degisken isimleri.
- Karantina hatti: guvenilmeyen girdi executed=false ile saklanir.
- KILL_SWITCH_STOP: otonom islemler durur, geri alim kontrolludur (OZKAN).

## 8. ORTAM NOTU (bu teslimde)
Bu teslim izole bir sandbox ortaminda uretildi. Canli Windows kopyalarina
(C:\, D:\, E:\) YAZMA YAPILMADI; ag/ping, disk, API anahtari ve gercek GPU
servisleri "DOGRULANAMADI" olarak raporlandi. Canli FAZ 1 kurulumu yalnizca
OZKAN onayindan sonra baslar.
