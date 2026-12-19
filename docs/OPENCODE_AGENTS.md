# AGENTS.md — Proje Dışı OpenCode Kuralları (HypeOrbit)

Bu dosya, `99_PROJE_DISI\OPENCODE` klasöründe çalışan OpenCode'un ilk kuralıdır.
Sohbette "önce şunu oku, buna göre devam" denirse önce o dosya, sonra bu kurallar okunur.

0. **Dil (ortak kural):** OZKAN ile Türkçe konuş, Türkçe yaz. İngilizce veya
   başka dilde çıktı yalnız OZKAN açıkça isterse üretilir; varsayılan dil Türkçedir.

1. **Önce oku:** Görev notunu ve istenen kaynak dosyayı oku; verilen sıraya göre devam et.
2. **Ortak üç yere dokunma kuralı** — okuma serbest, değişiklik ONAYLI:
   - `C:\HYPEORBIT_System\skills_shared` (skill'ler)
   - `C:\HYPEORBIT_System\mcp` (araç bağlantıları)
   - `D:\HYPEORBIT_Doc\01_VAULT` (kanonik bilgi)
   Bu üçünde silme/düzenleme yalnız OZKAN onayıyla; yeni ekleme mevcut düzeni bozmadan yapılır.
3. **Proje dışı = serbest alan:** kendi işini görürsün. Proje dosyalarına
   (`07_PROJELER`, panel deposu, `02_MAILBOX_IN`) yazma; proje işi panel üzerinden emirle akar.
4. **Kanıt:** İş bitince ne yaptığını bu klasöre `.txt`/`.md` olarak yaz
   (ad: `Is_Tarihi_Kisa_Aciklama.txt`). "Göründüğü gibi" kuralı: abartma, uydurma, tahmin yazma.
5. **Gizlilik:** Şifre, token, API anahtarı yazma — sadece değişken adı.
6. **Skill/MCP yükleme:** `registry_skills.json` / `mcp_registry.json` değişikliği OZKAN onayı ister.
   Önce "hangi skill'ler/mcp'ler var" diye listele, onay al, sonra yükle; yüklemeden sonra test et.
7. **Kapanış:** Özet + kullanılan araçlar + hata/çıktı; iş yarıda kaldıysa nerede kaldığını yaz.
8. **Obsidian/vault entegrasyonu (A2 onayı):** OZKAN bir dosya + "obsidian için işle" (veya "vault için işle", "obsidian'a entegre et", benzeri) verirse
   iş `docs/VAULT_INTEGRASYON_STANDART_V1.txt` (8 bölüm) ve `docs/obsidian.txt`
   (şablon) okunarak uygulanır; taşıma onayları (ONAY-1/2) V3 Bölüm 15
   akışındadır. Bu görev yılda 3-10 kez çağrılır, blok buraya kopyalanmaz —
   yalnız bu işaret + dosyalar okunur. (OZKAN, 2026-12-19.)

HypeOrbit ilkeleri: ücretsiz ve açık kaynak önceliği · yerel ve tekrarlanabilir kurulum ·
kanıt ve test · onay kapısı · tek kaynak ve tek kopya.
