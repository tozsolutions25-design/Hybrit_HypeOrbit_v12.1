# VAULT BÖLÜM ŞABLONLARI (Sablon_Bolum.md)

Ne: Vault `01_VAULT` içindeki **her bölüme (birime) özel** entegrasyon şablonu.
Bir dosya vault'a girerken (VAULT_INTEGRASYON_STANDART V1 Bölüm 7):
  1. **Tür şablonu** (00_Ortak: Sablon_Vault/Skill/Prompt/n8n/AlanRehberi) uygulanır,
  2. ardından **hedef bölümün `Sablon_Bolum.md` alanları** doldurulur,
  3. köşeli parantezli yer tutucular silinir, gerçek içerik yazılır.

Başlık bloğu zorunlu (V3 Bölüm 5): Firma / Dijital marka / ALAN / Tür / Hazırlayan.
Şifre, token, API anahtarı hiçbir şablona yazılmaz (Standart §3).

Kurulum (Monster, yönetici): cevap mesajındaki SABLON KUR bloğu.
Güncelleme: repo `kurulum/vault_sablonlari/` → `git pull` → varsa dosyalar EZİLMEZ.
İlgili standart: docs/VAULT_INTEGRASYON_STANDART_V1.txt (Bölüm 7 ADIM B / Rev-8).
