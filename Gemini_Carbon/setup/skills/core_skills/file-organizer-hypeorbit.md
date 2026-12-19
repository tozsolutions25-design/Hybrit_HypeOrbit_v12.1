---
name: file-organizer-hypeorbit
description: Dağınık dosya ve klasörleri HypeOrbit kurallarıyla analiz eder, güvenli düzenleme planı sunar ve yalnız onayla taşır; silme yok, ücretli araç yok, korunan alanlara dokunulmaz.
---

# File Organizer — HypeOrbit Güvenli Uyarlaması

İlham kaynağı: ComposioHQ/awesome-claude-skills → file-organizer. Bu sürüm
HypeOrbit için bağımsız yeniden yazımdır; harici MCP/servis kullanmaz.

## Ne İşe Yarar

- Hedef dizindeki dosyaları tür, boyut, tarih ve içerik benzerliğine göre analiz eder.
- Mantıklı gruplama önerisi ve tekrar (duplicate) listesi üretir.
- Değişikliği ÖNCE plan olarak sunar; ONAY sonrası taşıma/yeniden adlandırmayı uygular.
- Sonucu kanıt dosyasına yazar; "göründüğü gibi" kuralı geçerlidir.

## Ne Zaman Kullanılır

- "şu klasörü düzenle", "tekrarları bul", "indirilenleri toparla" benzeri taleplerde.
- Vault İÇİ dosya entegrasyonu için DEĞİL — o iş `vault-dosya-entegrasyonu`
  skill'inindir (kaynak: docs/obsidian.txt Bölüm 11, standart Rev-7).
- Panel drop/posta kutusu akışı için de değil (V3 Bölüm 15).

## Gereksinimler

- Windows PowerShell 5.1+ (Get-ChildItem, Get-FileHash, Measure-Object).
- Anahtar / API anahtarı / ücretli servis: YOK (eşleme: obsidian.txt Bölüm 18).

## Adımlar (sıralı)

1. **KAPSAM NETLEŞTİR** (en fazla 3 soru): hangi dizin · ne kadar agresif
   (öneri/taşıma) · dokunulmayacaklar (aktif proje, gizli, arşiv).
2. **TARA (salt okunur):** dosya sayısı, tür dağılımı, boyut, tarih aralığı,
   açık sorunlar. Örnek:
   `Get-ChildItem -Path <dizin> -Recurse -File | Group-Object Extension | Sort-Object Count -Descending`
3. **TEKRARLARI BUL:** aynı SHA256 = kesin tekrar:
   `Get-ChildItem -Path <dizin> -Recurse -File | Get-FileHash -Algorithm SHA256 |
    Group-Object Hash | Where-Object Count -gt 1`
   Benzer boyut+isim adayları rapora "aday" olarak yazılır, kesin sayılmaz.
4. **PLAN SUN** (markdown tablo): mevcut durum → önerilen yapı → taşınacaklar
   (eski ad, yeni yer, gerekçe) → karar bekleyenler. Henüz hiçbir dosya taşınmaz.
5. **ONAY-1 (liste onayı):** plan tabloyla OZKAN'a sunulur; onay gelmeden
   uygulama başlamaz. Taşıma onayı liste onayı DEĞİLDİR.
6. **UYGULA:** onaylı plana göre taşı/yeniden adlandır. SİLME YOK:
   - tekrar/gereksiz sınıfı → "İkiz_Gereksiz_Bos_" klasörüne TAŞINIR (silinmez),
   - kararsız dosya → yerinde bırakılır ve rapora düşülür.
   - Korunan alanlara (Salon, 00_Ortak, V3 dosyaları, registry, mcp,
     credentials) yazma/silme YOK.
7. **ONAY-2 + DOĞRULAMA + KANIT:** uygulama sonu onayı ayrı alınır; aynı
   dizin yeniden taranır = 0 hata kanıtlanır; kanıt dosyası:
   `99_PROJE_DISI\OPENCODE\Is_Tarihi_Kisa_Aciklama.txt`.

## Güvenlik kuralları (HypeOrbit kilitleri)

- Her taşıma rapora tek tek yazılır; geri alınamaz adım (silme) yoktur.
- Vault içinde çalışılırsa entegrasyonun 8 bölümü ve Bölüm 12 protokolü
  (rapor / kontrol / 0 hata / 2 dk bekleme) bu skill'in yerine geçer.
- Şifre, token, API anahtarı okunsa bile yazılmaz; yalnız değişken adı geçer.
- Ücretli araç kullanılmaz; karşılık Bölüm 18 tablosundan bulunur, yoksa
  görev durur ve OZKAN'a sorulur.
- Dil: OZKAN ile Türkçe. Test edilmemiş işlem tamamlandı sayılmaz.
- Uydurma yok: bilinmeyen "okunamad"/"karar bekliyor" olarak raporlanır.

## Çıktı / Kanıt

- Plan tablosu (önce → sonra, gerekçe %), uygulama raporu (taşıma sayısı,
  karar listesi, hatalar), kanıt dosyası, gerekirse audit.jsonl notu.

## İlgili skill'ler

- `vault-dosya-entegrasyonu` — vault içi 8 bölümlük entegrasyon (docs/obsidian.txt)
- `quarantine-scan` — karantina taraması (core_skills/quarantine-scan.md)
- `param-lock` — parametre kilidi (core_skills/param-lock.md)
