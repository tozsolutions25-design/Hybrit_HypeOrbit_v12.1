# OBSIDIAN SABLON SİSTEMİ — NET KARAR (2026-12-20, OZKAN onaylı sıra)

Araştırma: r/ObsidianMD + GitHub vault şablonları + .dev rehberleri (Templater vs core
Templates, folder templates, tek şablon klasörü, frontmatter contract).

## NET KARAR
1. **TEK ŞABLON KÖKÜ = `01_VAULT/99_SABLONLAR/`** (bilgi tekrarı yasak; başka yere
   şablon KOPYASI konmaz). Alt gruplar:
   - `Tur/`    → 5 tür şablonu (Bölüm 7 ADIM B): Vault, Skill, Prompt, n8n, AlanRehberi
   - `Bolum/`  → 8 bölüm şablonu (giren dosya hedef bölümün şablonuna entegre olur)
   - `Sistem/` → PostaKutusu, Outbox, Onay, HaftalikNot (02/03/04/00 akışları)
2. **Obsidian Core Templates** (gömülü, ücretsiz, Restricted Mode'da çalışır):
   Settings → Templates → Template folder location = `99_SABLONLAR`.
   Ekleme: Ctrl+P → "Templates: Insert template".
3. **Otomatik klasör uygulaması (folder template)** = Templater (topluluk eklentisi,
   Restricted Mode kapatılır) — SONRA, OZKAN onayıyla. Şimdilik manuel/agent uygulaması.
4. `99_SABLONLAR` dosyaları arama/grafikten hariç tutulur (Settings → Files & links →
   Excluded files) — şablonlar kendileri işlenmez.
5. Şablonda sadece core değişkenler: `{{title}} {{date}} {{time}}` (+format).
   Templater syntax (`<% %>`) YAZILMAZ (şimdilik) — eklenti yoksa metin olarak kalır.
6. Frontmatter = sabit sözleşme (firma/marka/tur/hazirlayan/tarih/durum); bölümler
   serbestçe gelişir. Şifre/token hiçbir şablona yazılmaz.

## Kurulum
SABLON KUR v2 bloğu (cevap mesajı) → 99_SABLONLAR altına kopyalar, bölüm içi
kopyalar silinir (tek kaynak), .obsidian/templates.json kontrolü yazdırılır.

## Dosyalar
- Tur/SABLON_Vault.md · SABLON_Skill.md · SABLON_Prompt.md · SABLON_n8n.md · SABLON_AlanRehberi.md
- Bolum/Sablon_Bolum_00..90 (8 adet)
- Sistem/SABLON_Posta_Kutusu.md · SABLON_Outbox_Ajan.md · SABLON_Onay.md · SABLON_Haftalik_Not_Defteri.md
