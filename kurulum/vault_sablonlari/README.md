# OBSIDIAN SABLON SISTEMI — NET KARAR (v2 · 2026-12-21)

- **v1** (2026-12-20): OZKAN onayli sira — arastirma: r/ObsidianMD + GitHub vault
  sablonlari + .dev rehberleri (Templater vs core Templates, folder templates,
  tek sablon klasei, frontmatter contract).
- **v2** (2026-12-21, OZKAN guncellemesi): **ASCII isimlendirme** (turkce karakter
  yok), **dosya adi + dosya turu belirleme kriterleri**, **Silinecekler akisi**
  eklendi; tum icerik ASCII Turkce'ye cevrildi; Bolum dosyalari `SABLON_` onekine
  hizalandi. Kaynaklar: Salon.md v1.4 · Graphify kararlari · 00_Ortak kurali ·
  folder_tree.json (panel tek gercegi).

## NET KARAR

1. **TEK SABLON KOKU = `01_VAULT/99_SABLONLAR/`** (bilgi tekrari yasak; baska yere
   sablon KOPYASI konmaz). Alt gruplar:
   - `Tur/`    → 5 tur sablonu (Bolum 7 ADIM B): Vault, Skill, Prompt, n8n, AlanRehberi
   - `Bolum/`  → 8 bolum sablonu (giren dosya hedef bolumun sablonuna entegre olur)
   - `Sistem/` → PostaKutusu, Outbox, Onay, HaftalikNot, Silinecekler (02/03/04/00 akislari)
2. **Obsidian Core Templates** (gogulu, ucretsiz, Restricted Mode'da calisir):
   Settings → Templates → Template folder location = `99_SABLONLAR`.
   Ekleme: Ctrl+P → "Templates: Insert template".
3. **Otomatik klasef uygulamasi (folder template)** = Templater (topluluk eklentisi,
   Restricted Mode kapatilir) — SONRA, OZKAN onayiyla. Simdilik manuel/agent uygulamasi.
4. `99_SABLONLAR` dosyalari arama/grafikten haric tutulur (Settings → Files & links →
   Excluded files) — sablonlar kendisi islenmez.
5. Sablonda sadece core degiskenler: `{{title}} {{date}} {{time}}` (+format).
   Templater syntax (`<% %>`) YAZILMAZ (simdilik) — eklenti yoksa metin olarak kalir.
6. Frontmatter = sabit sozlesme (firma/marka/tur/hazirlayan/tarih/durum); bolumler
   serbestce gelisir. Sifre/token hicbir sablona yazilmaz.
7. **00_Ortak iliskisi:** Salon.md kilitli `00_Ortak` birimi (6 sabit dosya) canli
   vault'ta yoktur; bu paket `99_SABLONLAR` altinda 00_Ortak'in gorevini tasir
   (tek sablon koku kurali). `00_Ortak`'a baska dosya eklenmez.

## ISIM BELIRLEME KRITERLERI (v2 — hepsi ASCII Turkce)

- **Dil Turkce, HARFLER ASCII:** Turkce ozel harfler kullanilmaz; karsiligi duz
  harfle yazilir — s, o, c, i, u, g (or. "Icerik", "Kullanim", "Ogret", "Sablon",
  "Saglikli", "Cikti"). Dosya adlari, basliklar ve icerik hep bu sekilde yazilir.
- Bosluk yerine alt cizgi; cift alt cizgi yok; **80 karakterden uzun ad yok**.
- Yeni / son / final / surum / tarih eki yok.
- Dosya adi **tum sistemde benzersiz**.
- Sablon dosyalarinin oneki: **`SABLON_`** (or. `SABLON_Vault.md`,
  `SABLON_Bolum_01_Icerik_Medya_Marka.md`).
- Giris adlari (Salon v1.4): `Konu_Eylem_veya_Sonuc.md` · `<Konu>_SKILL/skill.md` ·
  `Konu_Cikti_Prompt.md` · `Tetikleyici_Is.md` + `.json` · `00_AlanRehberi_Birim.md`.

## DOSYANIN NE OLDUGUNU BELIRLEME (sira ile)

1. **Sablon mu?** (`99_SABLONLAR` icinde) → korunur; disari cikartilmaz, degistirilmez.
2. **Gecerli icerik mi?** Turk karari dosya adina veya geldigi klasefe gore degil,
   **icerigin ana fiiline gore** ve su sirayla verilir: **Akit → Calistir → Kopyala → Ogret**.
   Sayma kriterleri Salon.md'de (ders / skill / prompt / n8n / alan rehberi).
   → **sablona uygun cevrilir** ve Tur (`Tur/`) + Bolum (`Bolum/`) sablonlariyla
   **ilgili klasefe yerlestirilir** (ONAY-2); cevrilemeyen/artan kisim Silinecekler'e gecer.
3. **Yeni gelen dosya** → once `02_MAILBOX_IN` altina `SABLON_Posta_Kutusu` kaydi
   (ONAY-1) → islenir → yerine konur (ONAY-2).
4. **Asagidakilerden biri** → **SILINECEKLER akisi** (asagi).

## SILINECEKLER AKISI (v2 — zorunlu)

**Adim 1 — once cevir-yerlestir:** calisma klasefindaki **txt / md / html / docx**
dosyalari incelenir; icerik gecerli **vault / skill / prompt / n8n sablonuna uygun
cevrilir** (Tur + Bolum sablonlariyla) ve **ilgili klaseflere yerlestirilir** (ONAY-2).
**Adim 2 — sonra tasima:** geriye kalan her sey asagidaki kapsamdir.

Tasima raporun **"Silinecekler"** bolumune yazilir; **OZKAN'in tek onayiyla**
calisma klasorunun kokundeki **`Silinecekler/`** klasefine **TASINIR — silinmez**
(geri alinabilir). Kapsam (geriye kalanlar):

- **vault / skill / prompt / n8n sablonuna cevrilemeyen / uymayan** gereksiz,
  **ikiz**, **yarim**, **kirik**, **eksik** dosyalar (**txt / md / html / docx** dahil)
- **eski projelere yol gosteren** dosyalar
- **eski projelerin kurulum ve sistem dosyalari**
- **mp3** gibi ses, **mp4** ve benzeri video, **jpg** ve benzeri gorsel dosyalar
- **isimize yaramayacak tum dosyalar**
- **ici bos klasefler**
- **projede Obsidian'a ait olmayan, sadece su anki calisma klasefinda bulunan** her sey

Sira: **envanter → rapor (Silinecekler listesi ayri) → tek onay → tasi → dogrula.**
Silme yok. Hedef yoksa olusturulur. Kayit sablonu: `Sistem/SABLON_Silinecekler.md`.

## Kurulum

SABLON KUR v2 blok (cevap mesaji) → 99_SABLONLAR altina kopyalar, bolum ici
kopyalar silinir (tek kaynak), .obsidian/templates.json kontrolu yazdirilir.

## Dosyalar (v2)

- Tur/SABLON_Vault.md · SABLON_Skill.md · SABLON_Prompt.md · SABLON_n8n.md · SABLON_AlanRehberi.md
- Bolum/SABLON_Bolum_00..90 (8 adet)
- Sistem/SABLON_Posta_Kutusu.md · SABLON_Outbox_Ajan.md · SABLON_Onay.md ·
  SABLON_Haftalik_Not_Defteri.md · **SABLON_Silinecekler.md (yeni)**
