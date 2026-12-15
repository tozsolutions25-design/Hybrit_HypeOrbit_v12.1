# HYPEORBIT V11 - SIRI KURULUM DOSYALARI
# Hazirlayan: @TozSolutions | Nihai otorite: OZKAN
# Tarih: 2026-12-13

Bu dizin HypeOrbit V11 Hibrit sisteminin **kanonik yapilandirma dosyalaridir**.
Canli kurulumda (FAZ 1 - FAZ 6) bu dosyalar kopyalanir, test edilir ve her biri
icin SHA-256 ozeti KANIT dosyasina yazilir.

| Dosya | GOREV | Kurulum hedefi |
|---|---|---|
| `config_master.json` | Sistem kimligi, cihazlar, broker yazma/kilit listesi, kuyruk durumlari, kill-switch | `C:\HYPEORBIT_System\core\config_master.json` |
| `router_config.json` | Model rotalama: NVIDIA NIM/Nemotron (hizli-acik-ucretsiz), derin muhakeme, yerel GPU | `C:\HYPEORBIT_System\models_router\router_config.json` |
| `mcp_registry.json` | Ortak MCP sunucu kaydi + erisim modlari (Desktop salt-okunur) | `C:\HYPEORBIT_System\mcp\mcp_registry.json` |
| `registry_skills.json` | Core/custom skill kaydi, Cuma onay adaylari, OZKAN gate'leri | `C:\HYPEORBIT_System\skills_shared\registry_skills.json` |
| `HYPEORBIT_TREE.ps1` | Tum klasor agacini ASCII standartta olusturan PowerShell betigi | MONSTER + TOZ-GAMER |
| `env.example` | Gizli anahtar ISIMLERI (deger degil) | `C:\HYPEORBIT_System\models_router\secrets_ref\env.example` |

## Kurulum sirasi (faz-kilitli)

1. `HYPEORBIT_TREE.ps1` calistir -> FAZ 1 kaniti yazilir.
2. Broker / sentinel / audit altyapisi -> FAZ 2 kaniti.
3. Router + MCP + skills + HERMES 6-birim -> FAZ 3 kaniti.
4. Dashboard / WebUI 4 ekran -> FAZ 4 kaniti.
5. TOZ-GAMER worker_agent + kuyruk -> FAZ 5 kaniti.
6. TEST-01..07 canli dogrulama -> FAZ 6 kaniti.

**Kural:** Her faz PASS olmadan sonraki faza GECILMEZ. Her kanit dosyasina
tarih/saat, cihaz adi, islem, cikti ozeti ve SHA-256 yazilir.

## Guvenlik

- Gercek API anahtari hicbir dosyaya, loga veya Vault'a yazilmaz;
  yalnizca `env.example` icindeki **degisken isimleri** referans alinir.
- Cekirdek klasorlere dogrudan yazma yetkisi hicbir ajanda yoktur;
  tum yazma islemleri Broker uzerinden SHA-256 + audit.jsonl ile gecer.
