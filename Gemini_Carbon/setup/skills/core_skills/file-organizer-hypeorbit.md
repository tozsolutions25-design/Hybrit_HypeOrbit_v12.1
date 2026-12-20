---
name: file-organizer-hypeorbit
description: Daginik dosya ve klasorleri HypeOrbit kurallariyla analiz eder, guvenli duzenleme plani sunar ve yalniz onayla tasir; silme yok, ucretli arac yok, korunan alanlara dokunulmaz.
---

# File Organizer - HypeOrbit Guvenli Uyarlamasi

Ilham kaynagi: ComposioHQ/awesome-claude-skills -> file-organizer. Bu surum
HypeOrbit icin bagimsiz yeniden yazimdir; harici MCP/servis kullanmaz.

## Ne Ise Yarar

- Hedef dizindeki dosyalari tur, boyut, tarih ve icerik benzerligine gore analiz eder.
- Mantikli gruplama onerisi ve tekrar (duplicate) listesi uretir.
- Degisikligi ONCE plan olarak sunar; ONAY sonrasi tasima/yeniden adlandirmayi uygular.
- Sonucu kanit dosyasina yazar; "gorundugu gibi" kurali gecerlidir.

## Ne Zaman Kullanilir

- "su klasoru duzenle", "tekrarlari bul", "indirilenleri toparla" benzeri taleplerde.
- Vault ICI dosya entegrasyonu icin DEGIL - o is `vault-dosya-entegrasyonu`
  skill'inindir (kaynak: docs/obsidian.txt Bolum 11, standart Rev-7).
- Panel drop/posta kutusu akisi icin de degil (V3 Bolum 15).

## Gereksinimler

- Windows PowerShell 5.1+ (Get-ChildItem, Get-FileHash, Measure-Object).
- Anahtar / API anahtari / ucretli servis: YOK (esleme: obsidian.txt Bolum 18).

## Adimlar (sirali)

1. **KAPSAM NETLESTIR** (en fazla 3 soru): hangi dizin - ne kadar agresif
   (oneri/tasima) - dokunulmayacaklar (aktif proje, gizli, arsiv).
2. **TARA (salt okunur):** dosya sayisi, tur dagilimi, boyut, tarih araligi,
   acik sorunlar. Ornek:
   `Get-ChildItem -Path <dizin> -Recurse -File | Group-Object Extension | Sort-Object Count -Descending`
3. **TEKRARLARI BUL:** ayni SHA256 = kesin tekrar:
   `Get-ChildItem -Path <dizin> -Recurse -File | Get-FileHash -Algorithm SHA256 |
    Group-Object Hash | Where-Object Count -gt 1`
   Benzer boyut+isim adaylari rapora "aday" olarak yazilir, kesin sayilmaz.
4. **PLAN SUN** (markdown tablo): mevcut durum -> onerilen yapi -> tasinacaklar
   (eski ad, yeni yer, gerekce) -> karar bekleyenler. Henuz hicbir dosya tasinmaz.
5. **ONAY-1 (liste onayi):** plan tabloyla OZKAN'a sunulur; onay gelmeden
   uygulama baslamaz. Tasima onayi liste onayi DEGILDIR.
6. **UYGULA:** onayli plana gore tasi/yeniden adlandir. SILME YOK:
   - tekrar/gereksiz sinifi -> "Ikiz_Gereksiz_Bos_" klasorune TASINIR (silinmez),
   - kararsiz dosya -> yerinde birakilir ve rapora dusulur.
   - Korunan alanlara (Salon, 00_Ortak, V3 dosyalari, registry, mcp,
     credentials) yazma/silme YOK.
7. **ONAY-2 + DOGRULAMA + KANIT:** uygulama sonu onayi ayri alinir; ayni
   dizin yeniden taranir = 0 hata kanitlanir; kanit dosyasi:
   `99_PROJE_DISI\OPENCODE\Is_Tarihi_Kisa_Aciklama.txt`.

## Guvenlik kurallari (HypeOrbit kilitleri)

- Her tasima rapora tek tek yazilir; geri alinamaz adim (silme) yoktur.
- Vault icinde calisilirsa entegrasyonun 8 bolumu ve Bolum 12 protokolu
  (rapor / kontrol / 0 hata / 2 dk bekleme) bu skill'in yerine gecer.
- Sifre, token, API anahtari okunsa bile yazilmaz; yalniz degisken adi gecer.
- Ucretli arac kullanilmaz; karsilik Bolum 18 tablosundan bulunur, yoksa
  gorev durur ve OZKAN'a sorulur.
- Dil: OZKAN ile Turkce. Test edilmemis islem tamamlandi sayilmaz.
- Uydurma yok: bilinmeyen "okunamad"/"karar bekliyor" olarak raporlanir.

## Cikti / Kanit

- Plan tablosu (once -> sonra, gerekce %), uygulama raporu (tasima sayisi,
  karar listesi, hatalar), kanit dosyasi, gerekirse audit.jsonl notu.

## Ilgili skill'ler

- `vault-dosya-entegrasyonu` - vault ici 8 bolumluk entegrasyon (docs/obsidian.txt)
- `quarantine-scan` - karantina taramasi (core_skills/quarantine-scan.md)
- `param-lock` - parametre kilidi (core_skills/param-lock.md)
