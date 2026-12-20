AGENTS - HYPEORBIT VAULT / SKILL / PROMPT / N8N KURAL VE DÜZEN DOSYASI
Firma: TozEcoSolutions
Dijital marka: HypeOrbit
## KESİN DİZİN KURALI (2026-12-20 · OZKAN · MUTLAK)

Monster üzerinde HypeOrbit projesine ait hiçbir dosya/klasör yalnızca `C:\HYPEORBIT_System\`
ve `D:\HYPEORBIT_Doc\` köklerinin altında bulunur. Bu köklerin dışında proje dosyası
bulundurulamaz. İstisna = dokunma sınıfı: Program Files 3. taraf araçları, `.ssh`, Windows
sistem dosyaları. İhlalde: (1) doğru köke taşı, (2) olmuyorsa sil + güncel komutla yeniden kur.
Denetim: `kurulum/POLITIKA_TARAMA.ps1` → hedef VIOLATION=0. Bu kural diğer tüm kuralların
üzerindedir; hiçbir görev bu kuralı ihlal edecek komut üretmez.

## SINIR - mutlak (2026-12-20 · OZKAN · tekrar teyit)

`C:\HYPEORBIT_System` ve `D:\HYPEORBIT_Doc` disinda -- bir daha asla, hicbir zaman --
yalnizca OZKAN'in verdigi net gorevler disinda HICBIR islem yapilmaz (tasima, silme,
olusturma, degistirme, okuma-yazma dahil). ihlalde: islem durdurulur, OZKAN'a bildirilir,
gerekiyorsa geri alinir.
Vaka (2026-12-20): Desktop'tan 129.139 dosya izinsiz tasindi -> geri alma komutu verildi
-> kural mutlak hale getirildi.

Hazırlayan: Agent Luna @tozecosolutions
Sürüm: 3.0 - HypeOrbit sistemi entegrasyonlu son hal (V2 + ekler)

V3 REVİZYONLARI (V2 üzerine yapılanlar):
- Rev-6 (2026-12-19, OZKAN onayı — A2): ücretli→ücretsiz eşleme tablosu ve
  kara liste (Postiz/Firecrawl/OpenMontage/VideoLingo/HyperFrames)
  docs/obsidian.txt Bölüm 18'e taşındı; Bölüm 7 kuralına pointer eklendi.
- Rev-5 (2026-12-19, OZKAN onayı — A2): Bölüm 15'e DOĞRUDAN TETİK eklendi —
  OZKAN'ın dosya + "obsidian için işle" (veya benzeri) talimatı da VOX hattını
  çalıştırır; kaynak: docs/VAULT_INTEGRASYON_STANDART_V1.txt (8 bölüm) +
  docs/obsidian.txt (şablon).
- Rev-4 (2026-12-19, OZKAN onayı): kök adı gerçek vault'a sabitlendi —
  Obsidian_Vault_Graphify_ozkan; kök yolu folder_tree.json'dan okunur ve görev
  başında bir kez doğrulanır. Mevcut ek kökler listelendi (03_N8n_Workflow,
  04_HYPEORBIT_Agentler … 99_Proje_Dışı): karşılığı olmayan kökler mevcut
  adıyla korunur, yeniden numaralandırılmaz.
- Kök yol ve yerleşim kilidi eklendi (Bölüm 0 kuralları).
- Bölüm 15 eklendi: Sistem entegrasyonu (Posta Kutusu → VOX hattı → iki onay → yerleştirme).
- Bölüm 16 eklendi: Toplu düzenleme görev talimatı (OpenCode / Hermes / Hermes Desktop'a verilir).
- Araç eşlemesi netleşti: koordinasyon ve karar = Hermes (Hermes Desktop arayüzü tercih,
  panel içindeki HERMES aynı rolün panel yüzü); kod ve dosya işi = OpenCode.
  İkisi de bu dosyayı ve 00_Ortak şablonlarını okur; bilgi iki yerde tekrarlanmaz.

Bu dosya agent çalışma talimatıdır. Vault içine üçüncü bir anayasa olarak konmaz.
Vault içindeki karşılığı şudur: Salon.md kuralı söyler, 00_Ana_Klasor_Sablonu.md
dizini söyler, alan rehberi o alanın listesini söyler, şablon dosyası boş iskeleti
verir. Ders, skill, prompt ve akış o iskeletin doldurulmuş halidir.
Aynı bilgi iki belgede tekrarlanmaz. Biri güncellenir öbürü eski kalırsa sistem ikiye bölünür.

================================================================
0. ANA ŞEMA - KİLİTLİ
================================================================
Obsidian_Vault_Graphify_ozkan/
  Salon.md                         [sabit, kökte, tek]
  00_Ortak/                        [sabit]
    00_Ana_Klasor_Sablonu.md       [sabit]
    Sablon_Vault.md                [sabit]
    Sablon_Skill.md                [sabit]
    Sablon_AlanRehberi.md          [sabit]
    Sablon_Prompt.md               [sabit]
    Sablon_n8n.md                  [sabit]
  01_Vault/
    00_AlanRehberi_Vault.md
    00_Ortak_Vault/                [sabit klasör]
      00_AlanRehberi_Vault_Ortak.md
    01_Web_Gelistirme/
      00_AlanRehberi_Vault_Web.md
    02_SEO_Pazarlama/
    03_Icerik_Medya/
    04_Ticaret_Satis/
    05_Yerel_Yapay_Zeka/
    06_Sistem_Ajan_Ofisi/
    07_Arastirma_Prompt/
    08_Gorsel_Prompt_Dersleri/
  02_Skill/
    00_AlanRehberi_Skill.md
    00_Ortak_Skills/               [sabit klasör]
      00_AlanRehberi_Skill_Ortak.md
    01_Icerik_Medya_Marka_Skills/
    02_Altyapi_Open_Source/
    03_OpenCode_Web_Kurulum/
    04_MCP_Skill_Kutuphanesi/
    05_Is_Akislari_Otomasyon/
    06_Medya_Otonom_Video/
    07_Arastirma_Prompt_Skills/
  03_Prompt/
    00_AlanRehberi_Prompt.md
    01_Gorsel_Promptlar/
    02_YouTube_Promptlar/
  04_n8n/
    00_AlanRehberi_n8n.md
    01_Guvenlik_Webhook/
    02_Prompt_Yapilandirilmis_Cikti/
    03_Icerik_Topluluk/
    04_Ses_Sosyal_Yayin/
    05_Eposta_Abonelik/
    06_Finans_Tablo/
    07_IK_Basvuru/
    08_PDF_Belge_Ozgecmis/
    09_Sohbet_Botu_Moderasyon/

Kurallar:
- Ana klasör adı Obsidian_Vault_Graphify_ozkan'dır; isim kilitlidir.
  (Eski ad HypeOrbit_Obsidian_Vault'tu; Rev-4 ile gerçek vault adına
  sabitlendi. Yeniden adlandırma kararı OZKAN'ındır; kararla bu dosya ve
  VAULT_INTEGRASYON_STANDART_V1 birlikte revize edilir.)
  Kök yolu tek yerden folder_tree.json'dan okunur; görev başında bir kez
  OZKAN'dan doğrulanır. Prompt, skill ve script'ler yolu buradan okur.
  Obsidian uygulamanın adıdır, Vault açılan klasörün adıdır.
- MEVCUT KÖK LİSTESİ (2026-12-19; görev başında folder_tree.json ile teyit
  edilir, eksik/farklılık rapora yazılır): Salon.md (kökte, tek) · 00_Ortak ·
  01_Vault · 02_Skill · 03_Prompt · 03_N8n_Workflow · 04_HYPEORBIT_Agentler ·
  05_HYPEORBIT_DuyguKod · 06_Visuals · 07_HYPEORBIT_Araclar ·
  08_Technical_SaaS · 09_Proje_Fikirleri · 99_Proje_Dışı.
  Yukarıdaki şemada karşılığı olmayan köklere ait dosyalar mevcut kökünde
  kalır; kök/grup adı ve numarası değiştirilmez, yeniden numaralandırılmaz.
  Numara çelişkilerinde (04_n8n ↔ 03_N8n_Workflow) gerçek vault kökü esastır.
- DİL KURALI (tüm ajanlar, tüm birimler, dahil ve harici): OZKAN ile konuşma
  ve yazma dili Türkçedir; rapor, tablo ve açıklamalar da Türkçedir. OZKAN
  İngilizce veya başka dilde prompt ya da çıktı isterse o dilde üretilir;
  varsayılan ve iletişim dili her zaman Türkçedir.
- Yol tek yerden, folder_tree.json üzerinden okunur. Yol promptlara, skill
  dosyalarına ve scriptlere dağınık yazılmaz.
- İsim değişecekse sıra: Obsidian ve agentları kapat, klasörü yeniden adlandır,
  folder_tree.json kök yolunu güncelle, eski adı tüm dosyalarda tara, vaultu
  yeniden aç, Graphify indeksini yeniden kur ve bağlantı testi yap.
- Geçici çalışma ve toplama klasörleri ana şemaya girmez. Salon'da, 00_Ortak'ta
  ve şablonlarda adları ve bilgileri geçmez. İş bitince kaldırılır.
- Hazır gruplar yukarıdakilerdir, uydurma grup eklenmez. Yeni grup ancak
  gerçek içerik birikince ve numarası birim içinde tekil olacak şekilde açılır.
- Grup numarası birimin içinde tekildir. İki tane 01, iki tane 04 olamaz.

================================================================
1. SALON.md İÇERİĞİ
================================================================
Salon kural belgesidir, liste belgesi değildir.
İçinde ders adı, grup listesi ve şablon iskeleti olmaz.
Bölümleri:
- Başlık satırı ve giriş: dosyanın ne işe yaradığı, iki üç cümle.
- Ana standart: beş klasörün adı, tek satır.
- Genel kalite kapısı: eğitim testi, yüzde 90 benzerlik kuralı, uzun sürüm önceliği.
- Ortak dönüşüm kuralları: başlık bilgisi, iletişim bilgisi çıkarma,
  HermesAgent ve OpenCode dönüşümü, ücretli yerine ücretsiz alternatif,
  isimlendirme, gerçek bağlantı kuralı.
- Birim bölümleri: Ortak, Vault, Skill, Alan Rehberi, Prompt ve n8n için
  aynı sorular cevaplanır: hangi dosyalar girer, amacı ne, sayılma kriterleri
  neler, şablonu hangi dosya, dosya adı nasıl verilir, marka adı nasıl yazılır.
  Şablon iskeletinin kendisi Salon'da durmaz, Ortak'taki şablon dosyasına
  bağlantı verilir.
- Kapanış özeti: ana klasör adı kilidi ve Ortak kararlılığı kararlarının kısa
  hali. Ayrıntı için 00_Ana_Klasor_Sablonu.md dosyasına yönlendirilir.
Salon'da ALAN satırı yoktur. Tür: Salon Rehberi yazılır.

================================================================
2. 00_ORTAK İÇERİĞİ VE KARARLILIĞI
================================================================
- Ortak'ta alt klasör yoktur, dosyalar düz durur.
- Sabit içerik altı dosyadır: 00_Ana_Klasor_Sablonu.md ve beş şablon dosyası.
- 00_Ana_Klasor_Sablonu.md dizin standardıdır: ana yapı, ortak alt standart,
  her birimin hazır grupları, isimlendirme kuralı, ana klasör adı kilidi ve
  Ortak kararlılığı karar kayıtları. Kriter içermez, kriter Salon'dadır.
- Beş şablon kopyalanıp doldurulacak boş iskeletlerdir. Köşeli parantezli
  yer tutucular silinip yerine içerik yazılır.
- Ortak içinde dosya listesi ve indeks tutulmaz. Liste her birimin alan
  rehberinde durur.
- 01, 02, 03, 04 içine yeni dosya eklendikçe 00_Ortak değişmez.
  Yeni dosya Ortak'a uymak zorundadır, Ortak yeni dosyaya uymaz.
  Değişen yer ilgili birimin alan rehberi ve indeksidir.
- Ortak ancak kural değiştiğinde değişir: yeni alan kodu, yeni dosya türü,
  şablon yetersizliği, marka veya ücretli araç politikası gibi.
  O zaman tarih ve sürüm notu düşülür, eski dosyalar revizyon kuyruğuna girer.

================================================================
3. BİRİM İÇİ ORTAK KLASÖRLER
================================================================
- Ortak klasörü her birimde sabit değildir.
- Vault ve Skill'de ortak içerik olduğu için 00_Ortak_Vault ve
  00_Ortak_Skills sabittir.
- Prompt ve n8n'de ortak içerik olmadığı için 00_Ortak_Prompt ve
  00_Ortak_n8n açılmaz. Önce alan ayrımı yapılır, gerekirse sonra açılır.
- 00_Ortak_Skills içeriği: Güvenlik Sentinel, Hermes Koordinasyon,
  Kanıtlı Not, Graphify Bağlantı skillleri.
- 00_Ortak_Vault içine alanı belli ders konmaz. Alanı belli olan ders
  kendi grubuna çıkar, Ortak yığın haline getirilmez.
- Tek dosya için grup açılmaz. Dosya en yakın gruba veya ortak klasöre gider.

================================================================
4. ALAN REHBERİ
================================================================
- Alan rehberi dosyası dört birimde de zorunludur, her grupta da zorunludur.
- Ana rehber birimin gruplarını listeler. Grup rehberi o grubun dosyalarını
  listeler. İki katman birbirinin listesini tekrar etmez.
- Rehber adı birimi de taşır, böylece aynı grup adı iki birimde çıksa bile
  bağlantılar çakışmaz:
  Ana rehber : 00_AlanRehberi_Vault.md / _Skill.md / _Prompt.md / _n8n.md
  Grup rehberi: 00_AlanRehberi_[Birim]_[GrupKısa].md
  Örnek: 00_AlanRehberi_Vault_Web.md, 00_AlanRehberi_Prompt_Gorsel.md
- İskelet dört birimde aynıdır, sadece listelenen şey değişir:
  Vault'ta ders, Skill'de skill, Prompt'ta prompt, n8n'de akış.
  # [Grup Adı] Rehberi
  ## Alanın Amacı
  ## Kapsam İçi ve Kapsam Dışı
  ## Sıra ve Kullanım Yeri
  Her dosya gerçek bağlantıyla ve bir cümle kullanım yeriyle yazılır.
  ## Ön Koşullar
  Hangi dosya hangisinden önce.
  ## Eksikler
  Hazırlanacaklar ve karşılığı bulunamayan ücretli unsurlar.
  ## Bağlı Alanlar

================================================================
5. HER .md DOSYASININ BAŞLIĞI
================================================================
Firma: TozEcoSolutions
Dijital marka: HypeOrbit
ALAN: 01_Vault/01_Web_Gelistirme
Tür: Eğitim Vaultu
Hazırlayan: Agent Luna @tozecosolutions

- Sadece ALAN ve Tür değişir. ALAN birim ve grup yoludur.
- Skill'de ALAN 02_Skill ve grup adı, Tür Skill olur.
- Prompt ve n8n'de aynı mantık geçerlidir.
- Ortak şablonlarında ALAN 00_Ortak, Tür Sablon olur.
- Salon'da ALAN yoktur, Tür Salon Rehberi olur.
- Dosyanın sonunda tek satır: Hazırlayan: Agent Luna @tozecosolutions
- Gövde metninde marka adı tekrarlanmaz.

================================================================
6. MARKA VE İSİM DÖNÜŞÜMÜ - SİLİNECEKLER VE YERİNE KONANLAR
================================================================
Her dosya TozEcoSolutions, HypeOrbit ve Agent Luna adına düzenlenir.
Kaynak çalışmadaki diğer isim, marka ve değerler dosyada kalmaz.
Silinenler:
- Yazar, eğitmen ve kişisel marka adı
- Kullanıcı adı, kanal adı, topluluk adı ve sosyal hesaplar
- Web sitesi, e-posta, telefon ve iletişim bilgileri
- Logo, filigran ve marka tanıtım anlatımı
- Slogan, fiyat, üyelik, kurs ve satış çağrısı
- Kişisel hikaye ve marka vaadi anlatımı
- Kaynak markanın değerleri, topluluk kuralları ve çalışma ilkeleri
Yerine konanlar:
- Bölüm 5'teki başlık ve kapanış satırı
- Sahiplik dili nötr talimata çevrilir, adım doğrudan yazılır
- Kaynak markanın ilkeleri yerine HypeOrbit ilkeleri geçerlidir:
  ücretsiz ve açık kaynak önceliği, yerel ve tekrarlanabilir kurulum,
  kanıt ve test, onay kapısı, tek kaynak ve tek kopya
Kalanlar:
- Kaynak bağlantısı sadece Kaynaklar bölümünde kalır: GitHub reposu,
  resmi dokümantasyon ve video bağlantısı. Kaynak atfı kalır, sahiplik
  iddiası kalmaz.
- Teknik olarak gerekli araç adı gerçek adıyla kalır: n8n, Obsidian,
  GitHub gibi. Tanıtım dili silinir, teknik bilgi kalır.
- Müşteri ve kişi adı anonimleştirilir: [Müşteri], [Kullanıcı].
  Şifre, token ve API anahtarı yazılmaz, sadece değişken adı yazılır.

================================================================
7. ÜCRETLİ UNSURLARIN DEĞİŞTİRİLMESİ
================================================================
Ücretli ürün, servis, abonelik, model, API, cihaz, donanım, şablon, dosya
ve asset ana akışta çözüm olarak kalmaz. Sıra şudur:
1. Önce mevcut düzen: İş HermesAgent ve OpenCode ile yapılabiliyor mu?
   Koordinasyon, karar ve görev dağıtımı HermesAgent ile, kod, web ve
   dosya işlemi OpenCode ile yapılır. Yapılabiliyorsa ücretli unsur
   tamamen çıkar, akış bu düzene göre yeniden yazılır.
2. Sonra ücretsiz ve açık kaynak: Yerel çalışabilen, API anahtarı
   gerektirmeyen, bakımı süren ve topluluğu aktif olan alternatif seçilir.
3. Ücretsiz ama kapalı veya kotalı servis sadece yedek olur. Ana akış
   ona bağlanmaz, kota bitince akış durmayacak şekilde yazılır.
4. Karşılığı yoksa unsur ana akışa girmez. Eksik, alan rehberinin
   Eksikler bölümünde işaretlenir.
Seçim kriterleri: aynı işi yapıyor mu, çıktısı aynı mı, ücretsiz ve açık
kaynak mı, yerel çalışıyor mu, mevcut donanımla çalışıyor mu, kurulumu
tekrarlanabilir mi, bakımı sürüyor mu.
Değiştirme sadece isim değiştirmek değildir. Kurulum, komut, menü ve ekran
adımları ile çıktı yeni araca göre yeniden yazılır ve test notu eklenir.
Örnekler:
- Claude yerine HermesAgent, Claude Code yerine OpenCode yazılır.
  Marketplace ve plugin komutları, GitHub reposu üzerinden doğrudan ve
  HermesAgent ile OpenCode uyumlu kurulumla değiştirilir.
- Ücretli yapay zeka servisi ve ücretli API yerine yerel açık kaynak model.
  Eşleme tablosu + kara liste: docs/obsidian.txt Bölüm 18 (Rev-6).
- Yeni cihaz önerisi yerine mevcut donanımla çözüm.
- Ücretli şablon ve dosya yerine ücretsiz karşılığı, yoksa sıfırdan üretim.

================================================================
8. İÇERİĞİ OKUMA VE TÜR KARARI
================================================================
Önce içerik okunur. Şu sorular tek cümleyle cevaplanır:
Bu dosya kime, hangi işi, hangi sonuçla yaptırıyor? Konusu ne, amacı ne,
neye faydalı, girdisi ne, çıktısı ne, bir kez mi tekrar mı kullanılacak?
Karar dosyanın adına veya geldiği klasöre göre değil, içeriğin ana fiiline
göre verilir. Sıra en somuttan başlar: Akıt, Çalıştır, Kopyala, Öğret.

n8n olur, şartı:
- Dosya n8n içinde çalışan akışın kendisidir.
- Tetikleyici, node akışı, girdi ve çıktı şeması, credential tipi ve test vardır.
- Açıklama .md ile akış .json aynı adı taşır, 04_n8n altına konur.
- Akışı anlatan ama node ve JSON içermeyen yazı n8n değildir, Vault dersidir.

Skill olur, şartı:
- Dosya agentın tekrar tekrar çalıştıracağı iş tanımıdır.
- Tetikleyici, kullanılacağı ve kullanılmayacağı durum, girdi, çıktı,
  iş akışı, araçlar, onay kapısı, hata durumu ve test vardır.
- Kendi klasöründe skill.md olarak 02_Skill altına konur.
- Skill yazmayı öğreten anlatım skill değildir, Vault dersidir.

Prompt olur, şartı:
- Dosya kopyalanıp modelde veya araçta kullanılacak metnin kendisidir.
- Amaç, araç ve model, değişkenler, kopyalanabilir prompt metni, varsa
  negatif prompt ve parametreler, örnek girdi ve çıktı vardır.
- Tek .md dosyası olarak 03_Prompt altına konur, prompt başına klasör açılmaz.
- Prompt hakkında anlatım prompt değildir, Vault dersidir.

Vault olur, şartı:
- Dosya bir konuyu öğretir. Okuyan agent veya insan yeni bir işi baştan
  sona yapabilir. Eğitim testi budur.
- Tek konu ve tek amaç vardır. Adım adım uygulama, karar kuralları, tam
  örnek, şablon veya prompt, hatalar ve çıktı kontrol listesi vardır.
- Tek .md dosyası olarak 01_Vault altına konur, dersin altında alt klasör
  açılmaz. Kısa kart ve taslak Vault değildir, uzun sürüm esastır.

Çakışma kuralları:
- Aynı çalışma hem ders hem skill içeriyorsa ikiye bölünür, ders Vault'a,
  skill Skill'e gider, ikisi birbirine bağlanır. Aynı dosya iki yere kopyalanmaz.
- Prompt dersin örneğiyse derste kalır. Bağımsız ve tekrar kullanılacaksa
  Prompt dosyasına çıkarılır, derste bağlantısı kalır.
- Hiçbir şartı sağlamayan dosya ana yapıya alınmaz.

================================================================
9. İSİMLENDİRME FORMÜLÜ
================================================================
Dosya adı ve üst klasör adı içerik okunmadan seçilmez.
1. Tek cümle yaz: Bu dosya kime, hangi işi, hangi sonuçla yaptırıyor?
2. Konu kelimesini çıkar: Dosya ne hakkında?
3. Eylem veya sonuç kelimesini çıkar: Dosya ne yaptırıyor, ne üretiyor?
4. Türü belirle: Akıt, Çalıştır, Kopyala, Öğret.
5. Adı birleştir: Konu + Eylem veya Sonuç, tür eki gerekiyorsa ekle.
6. Üst klasörü belirle: Bu dosya hangi iş alanının parçası? Aynı alandan
   başka dosyalar varsa grup adı alanın ortak konusudur. Tek dosya için
   grup açılmaz, dosya en yakın gruba veya ortak klasöre gider.
7. Çakışmayı kontrol et: Aynı ad başka yerde varsa sayı eklenmez,
   konu kelimesi netleştirilir.

Türüne göre ad kalıbı:
- Vault : Konu_Eylem_veya_Sonuc.md, tür eki yok.
          Örnek: Kaynaktan_Brife_ve_Prompta_Donusum.md
- Skill : Konu_Eylem_SKILL klasörü, içinde skill.md.
          Örnek: Rakip_Hesap_Tarama_SKILL/skill.md
- Prompt: Konu_Cikti_Prompt.md.
          Örnek: Urun_Fotografi_Sinematik_Prompt.md
- n8n   : Tetikleyici_Is.md ve aynı adlı .json, tür eki yok.
          Örnek: Form_Eposta_Bildirim.md ve Form_Eposta_Bildirim.json
- Grup  : Numara_Konu. Örnek: 01_Web_Gelistirme.

İsim kuralları:
- Dosya adı başlığın aynısı olur. ASCII Türkçe kullanılır, boşluk yerine
  alt çizgi konur. İçerik düzgün Türkçe yazılır, düz metin .md esastır,
  görsel ve grafik eklenmez.
- Çift alt çizgi, gereksiz ek ve 80 karakterden uzun ad kullanılmaz.
- Yeni, Son, Final, kopya ve sürüm eki ada girmez. Sürüm bilgisi dosyanın
  içinde yazılır. Tarih ada girmez.
- Kişi adı ve marka adı ada girmez. Araç adı işin kendisiyse girer.

================================================================
10. DOSYA İSKELETLERİ
================================================================
Vault dersi:
# [Ders Başlığı]
Bağlı dosyalar: [[00_AlanRehberi_Vault_Web]] ve ilgili dersler
## Ne Öğretir
## Ne Zaman Kullanılır
## Ön Bilgi ve Girdi
## Adım Adım Uygulama
## Karar Kuralları
## Örnek
## Şablon veya Prompt
## Hatalar ve Sınırlar
## Çıktı Kontrol Listesi
## Kaynaklar

Skill, [Konu_Eylem_SKILL]/skill.md:
# [Skill Adı]
## Tetikleyici
## Ne Zaman Kullanılır
## Ne Zaman Kullanılmaz
## Girdi
## İş Akışı
## Araçlar ve Dosyalar
## Onay Kapısı
## Çıktı
## Hata Durumu
## Test
Skill klasörle durur, çünkü ileride script veya referans dosyası
eklenebilir. Sabit olan içindeki skill.md adıdır, klasör adı değişkendir.

Prompt:
# [Prompt Başlığı]
## Amaç
## Araç ve Model
## Değişkenler
Köşeli parantezler ve ne yazılacağı.
## Prompt Metni
Aynen kopyalanabilir.
## Negatif Prompt ve Parametreler
## Örnek Girdi ve Çıktı
## Hatalar ve Düzeltme

n8n açıklaması, .json ile aynı ad:
# [Akış Başlığı]
## Amaç
## Tetikleyici
## Node Akışı
## Girdi ve Çıktı Şeması
## Credential Tipleri
Sadece tip, gizli değer yok.
## Hata ve Onay Kapısı
## Test
## İçe Aktarım Öncesi Güvenlik
n8n çift dosyadır, ikisi grup klasöründe yan yana durur.
Akış başına klasör açılmaz.

================================================================
11. GRAPHIFY VE GERÇEK BAĞLANTI KURALI
================================================================
- Her dosya ait olduğu grup rehberine ve ilgili gerçek içerik dosyalarına
  bağlantı verir. Sadece rehber bağlantısı yetmez.
- Bölünen ders ve skill, çıkarılan prompt ve dersteki bağlantısı,
  birbirine karşılıklı bağlanır. Tek yönlü bağlantı bırakılmaz.
- Dosya adı tüm sistemde benzersiz olur. Aynı ad iki klasörde olamaz,
  Obsidian ve Graphify bağlantısı hangisine gideceğini bilemez.
- Kopuk dosya ana yapıda kalmaz: ya bağlanır ya ana yapıya alınmaz.
- Yol değişikliğinde Graphify indeksi yeniden kurulur ve bağlantı testi yapılır.

================================================================
12. İKİZ, BENZERLİK VE KALİTE KAPISI
================================================================
- Ana yapıya alma kapısında yüzde 90 ve üzeri benzer içerik ikiz sayılır,
  uzun sürüm önceliklidir, kısa kart ve taslak ana yapıya alınmaz.
- Toplu temizlik görevinde kullanıcı daha düşük eşik verirse, örneğin
  yüzde 80, o görevde o eşik uygulanır. En büyük boyutlu dosya olduğu
  klasörde kalır, diğerlerinin adının başına ikiz_ konur ve şema dışı
  geçici toplama alanına taşınır, üzerlerinde işlem yapılmaz.
- Geçici toplama alanı şemanın parçası değildir. Salon'da, 00_Ortak'ta
  ve şablonlarda adı geçmez. İş bitince kaldırılır.
- Silme onaysız yapılmaz. Kopyalama yapılmaz, tek kaynak ve tek kopya esastır.
- Çalışma sınırı verilen klasördür. Dışına taşıma ve silme yapılmaz.

================================================================
13. İŞ AKIŞI VE ONAY KAPILARI
================================================================
1. Liste fazı: dosyalar okunur, tür ve yeni ad önerilir, hedef grup ve
   gerekçe tabloyla sunulur. Eski ad, yeni ad, tür, hedef yol, silinecek,
   eklenecek ve benzerlik oranı yazılır.
2. Liste onayı taşıma onayı değildir. İki onay ayrı alınır.
3. Düzenleme fazı: şablon uygulanır, marka dönüşümü ve ücretli unsur
   değişimi yapılır, bağlantılar hazırlanır.
4. Taşıma fazı: onaydan sonra dosyalar yerine konur, ilgili alan rehberi
   güncellenir, 00_Ortak'a dokunulmaz.
5. Doğrulama: Graphify bağlantıları, benzersiz adlar, başlık satırları
   ve rehber listeleri kontrol edilir.

================================================================
14. KONTROL LİSTESİ VE RAPOR
================================================================
[ ] İçerik okundu, tür Akıt Çalıştır Kopyala Öğret sırasıyla gerekçeli
[ ] Ad formüle uygun, ASCII, çift alt çizgisiz, 80 karakter altı, benzersiz
[ ] Doğru birim ve hazır grup içinde, tek dosya için grup açılmadı
[ ] Başlık ve kapanış satırı doğru, ALAN ve Tür doğru
[ ] Diğer isim ve marka değerleri silindi, kaynak sadece Kaynaklar'da
[ ] Ücretli unsur sırayla değiştirildi, eksik rehbere işaretlendi
[ ] İskelet eksiksiz, uydurma bilgi yok
[ ] Alan rehberine gerçek bağlantı ve kullanım yeriyle işlendi
[ ] Graphify'da kopuk ve tek yönlü dosya kalmadı
[ ] 00_Ortak değişmedi, geçici klasör şemaya girmedi

Rapor: işlenen sayı, Vault Skill Prompt n8n dağılımı, ikiz ayrılanlar,
ana yapıya alınmayanlar ve gerekçesi, kopuk kalanlar, onay bekleyen faz.

Devam eden agent ve CEO Hermes bu kararlara göre çalışır.
Hazırlayan: Agent Luna @tozecosolutions

================================================================
15. SİSTEM ENTEGRASYONU (VOX HATTI - POSTA KUTUSUNDAN VAULT'A)
================================================================
Dosya/URL nereden gelirse gelsin (panel sürükle-bırak, URL, TARA veya masaüstü
Posta Kutusu kısayolu = 02_MAILBOX_IN/projeler) hattın adımları aynıdır:

DOĞRUDAN TETİK (OZKAN talimatı — A2 onayı, 2026-12-19): OZKAN bir dosya (ek
veya yol) verip "obsidian için işle", "vault için işle", "obsidian'a entegre et"
veya benzeri bir cümle eklediğinde de hat aynıdır: aynı 6 adım, aynı
ONAY-1/ONAY-2. Teslim notu (adım 1) gibi bu cümle de ipucudur; kör emir
değildir, son karar içeriğin ana fiiline göre verilir. Uygulanacak şablon ve
8 bölüm: docs/VAULT_INTEGRASYON_STANDART_V1.txt + docs/obsidian.txt.

1. OKUMA + TÜR KARARI: Dosya okunur, Bölüm 8'e göre tür (Vault/Skill/Prompt/n8n)
   ve Bölüm 9'a göre yeni ad önerilir. Teslim notu varsa (ör. "skill olarak al")
   ipucu sayılır; son karar içeriğin ana fiiline göre verilir. Çelişki varsa
   gerekçesiyle yazılır, not kör emir değildir.
2. TABLO + ONAY-1 (LİSTE ONAYI): Eski ad, yeni ad, tür, hedef yol, benzerlik %
   ve gerekçe tabloyla sunulur. Liste onayı taşıma onayı değildir.
3. DÜZENLEME: Bölüm 5 başlık satırı, Bölüm 6 marka dönüşümü, Bölüm 7 ücretli→ücretsiz,
   Bölüm 10 şablonu uygulanır.
4. ONAY-2 (TAŞIMA ONAYI): Ayrı ve açık alınır.
5. YERLEŞTİRME: Dosya kök yola (Bölüm 0) göre ilgili gruba konur, grup alan
   rehberine gerçek bağlantıyla işlenir, Graphify indeksi tazelenir.
6. DOĞRULAMA + RAPOR: Bölüm 14 kontrol listesi çalışır; sonuç kanıt olarak
   08_ARSIV_KANIT'a ve audit.jsonl zincirine yazılır.

Panel karşılıkları: Onay Kuyruğu [2] = adım 2 ve 4; Log / Kanıt [4] = tüm adım
kayıtları. Medya işlerinde üretim sırası: önce mockup (720p) → OZKAN onayı →
tam kalite üretim (1080p/2K). Onaysız tam üretim başlamaz.

================================================================
16. TOPLU DÜZENLEME GÖREV TALİMATI (bu dosya ajana verilir)
================================================================
Kullanım cümlesi (OpenCode veya Hermes'e aynen verilir):
"Elimdeki dosyaları AGENTS_HypeOrbit_Kural_Duzen_V3.md kurallarına göre ayrıştır,
isimlendir, şablonla, grupla ve raporla. Taşıma ve silme onaysız yapılmaz."

Sıra (toplu iş, ~2000 dosya):
1. TARA + OKU: Verilen klasördeki tüm dosyaları oku; tür kararını Bölüm 8'e
   (Akıt, Çalıştır, Kopyala, Öğret sırası) göre ver.
2. LİSTE TABLOSU: Eski ad, yeni ad, tür, hedef yol, benzerlik %, gerekçe.
   Henüz hiçbir dosya taşınmaz.
3. ONAY-1: Tablo OZKAN'a sunulur; liste onayı alınır.
4. DÜZENLEME: Şablon uygula (Bölüm 10), başlık/kapanış (Bölüm 5), marka
   dönüşümü (Bölüm 6), ücretli→ücretsiz (Bölüm 7), adlandır (Bölüm 9).
5. ONAY-2: Düzenlenmiş hâl sunulur; taşıma onayı ayrı alınır.
6. TAŞIMA: Bölüm 0 şemasına göre yerleştir; grup yoksa (tek dosya kuralı)
   en yakın gruba koy; grup rehberini ve Graphify'ı güncelle.
7. RAPOR: Bölüm 14 kontrol listesi + sayısal rapor (işlenen, dağılım, ikiz,
   reddedilen, bekleyen) OZKAN'a sunulur; kanıt dosyaya eklenir.

Araç eşlemesi: koordinasyon, tablo ve onay akışı Hermes (Hermes Desktop);
kod, ayrıştırma, yeniden adlandırma ve dosya taşıma OpenCode.
Her aşama audit.jsonl'a yazılır; geri alınamaz kayıt.
Hazırlayan: Agent Luna @tozecosolutions
