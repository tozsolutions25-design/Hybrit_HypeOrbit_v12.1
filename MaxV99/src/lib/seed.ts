import { db } from "@/db";
import { activityEvents, approvals, tasks, units } from "@/db/schema";

/** 5 uzman birim — doküman Bölüm 03'ten birebir */
export const SEED_UNITS = [
  {
    id: "BIRIM-01",
    name: "Dijital İçerik, Medya ve Marka Stüdyosu",
    cluster: "01_KUME_ICERIK_MEDYA_MARKA",
    notebook: "01_Icerik_Medya_Marka_Haftalik_Not.md",
    color: "#E879A8",
    authority: "A0",
    status: "ONLINE",
    station: "KOMUTA-MERKEZI",
    purpose:
      "YouTube kanallarının, sosyal medya hesaplarının ve marka varlıklarının kurulması, içerik ve marka stratejisinin üretilmesi, platformlara uyarlanması ve kampanya/sunum materyallerinin üretilmesi.",
    scope: [
      "Uzun/kisa video, Shorts, Reels ve dikey viral animasyon stratejisi",
      "Icerik takvimi, konu havuzu, senaryo, hook ve CTA",
      "YouTube ve kisa video optimizasyonu (baslik, aciklama, etiket)",
      "Platform bazli sosyal medya yonetimi ve yayin oncesi kontrol listesi",
      "Marka dili, gorsel kimlik, Brand Kit ve kampanya gorselleri",
      "BIRIM-04 icin medya / render uretim briefleri",
    ],
    outOfScope: [
      "Agir GPU render ve toplu video montaj (BIRIM-04)",
      "Sistem sagligi ve servis guvenligi (BIRIM-05)",
      "Onaysiz dis yayin, reklam harcamasi veya musteri taahhudu",
      "Marka politikasi veya A2 kurallarini tek tarafli degistirme",
    ],
    outputs: [
      "Kanal / marka stratejisi, icerik takvimi, senaryo",
      "Baslik, aciklama, etiket, kampanya gorseli, sunum ve materyal briefleri",
      "BIRIM-04 icin medya / render briefleri",
      "Haftalik not defteri + Vault adaylari",
    ],
    acceptance: [
      "Icerik hedef kitleye, platforma ve marka kimligine uygun",
      "Kaynak gerektiren bilgiler dogrulanmis ve kanitli",
      "Turkce ASCII isim/kume kurallarina uygun, gizli bilgi icermeyen not",
      "Dis yayin icin A2 onayi bulunmalidir",
    ],
    metrics: [
      "Abone / takipci gelisimi, izlenme ve erisim",
      "Izleyici tutma orani, tiklanma orani, etkilesim orani",
      "Icerik takvimine uyum, marka tutarliligi, gelir gelisimi",
    ],
    relations: [
      { unit: "BIRIM-04", note: "Agir montaj, render, gorsel/animasyon ve ses uretimi" },
      { unit: "BIRIM-03", note: "Pazar, rakip, trend, telif ve musteri baglanti verisi" },
      { unit: "BIRIM-02", note: "Web / acilis sayfasi ve dijital urun entegrasyonu" },
      { unit: "BIRIM-05", note: "Isim / kume kontrolu, .bak yedek, Broker denetimi" },
      { unit: "HERMES", note: "Gorev atama, kalite incelemesi, Cuma gundemi" },
    ],
  },
  {
    id: "BIRIM-02",
    name: "Web, SEO ve SaaS Mühendislik Merkezi",
    cluster: "02_KUME_WEB_SEO_SAAS",
    notebook: "02_Web_SEO_SaaS_Haftalik_Not.md",
    color: "#5B9CF8",
    authority: "A0",
    status: "ONLINE",
    station: "KOMUTA-MERKEZI",
    purpose:
      "Web sitelerinin, açılış sayfalarının, mikro-SaaS ürünlerinin, API servislerinin ve veritabanı yapılarının geliştirilmesi, teknik SEO/GEO ile optimize edilmesi, test edilmesi ve sürüm/yayın süreçlerinin hazırlanması.",
    scope: [
      "Web ihtiyac analizi, site haritasi, sayfa mimarisi ve mobil uyumluluk",
      "Teknik SEO denetimi, meta etiketler, ic linkler ve indeksleme",
      "GEO / AIO: yapisal veri ve tutarli bilgi mimarisi",
      "Sayfa hizi, performans ve erisilebilirlik kontrolleri",
      "Gereksinim analizi, sistem mimarisi, veri modeli, API ve DB tasarimi",
      "Mikro-SaaS, ic otomasyon modulu, testler ve surum/hazirlik paketi",
    ],
    outOfScope: [
      "Yetkisiz alan adi, hosting veya ucretli servis satin alma",
      "Onaysiz uretim ortaminda deploy veya geri donusu zor veri silme",
      "Guvenlik politikasi degisikligi veya yetki siniri genisletme",
      "Lisanssiz kod, tasarim veya kutuphane kullanimi",
      "OPENCODE'un dogrudan gorevlendirilmesi",
    ],
    outputs: [
      "Web siteleri, acilis sayfalari, site haritalari",
      "SEO / GEO denetim raporlari",
      "Mikro-SaaS kodlari, API / veritabani semalari, test raporlari",
      "Surum / yayin (release) hazirlik paketi ve teknik dokumantasyon",
      "Haftalik not defteri + Vault / Skill adaylari",
    ],
    acceptance: [
      "Ciktilar gereksinimleri ve kod kalitesini karsilamalidir",
      "Testler calistirilmis, kritik hatalar raporlanmis / giderilmis olmalidir",
      "Lisans, bagimlilik ve guvenlik kurallarina uygun olmalidir",
      "Uretim deploy icin A2 onayi bulunmalidir",
    ],
    metrics: [
      "Test basari orani, kritik hata sayisi, kod kalite bulgulari",
      "Sayfa hizi, mobil uyumluluk, organik trafik, SEO/GEO gorunurlugu",
      "Teslim suresi, surum hazirlik kalitesi, teknik borc durumu",
    ],
    relations: [
      { unit: "BIRIM-03", note: "Musteri / gelen is talebi, pazar ihtiyaci, kaynak dogrulama" },
      { unit: "BIRIM-01", note: "Marka kimligi, icerik ve SEO metinleri" },
      { unit: "BIRIM-04", note: "Yerel GPU / model / medya destekleri ve agir testler" },
      { unit: "BIRIM-05", note: ".env / port / erisim guvenligi, .bak, Broker denetimi" },
      { unit: "HERMES", note: "Gorev atama, koordinasyon, kalite incelemesi" },
    ],
  },
  {
    id: "BIRIM-03",
    name: "Ticaret, Pazarlama ve Büyüme Operasyonları",
    cluster: "03_KUME_TICARET_PAZARLAMA_BUYUME",
    notebook: "03_Ticaret_Pazarlama_Buyume_Haftalik_Not.md",
    color: "#9B87F5",
    authority: "A0",
    status: "ONLINE",
    station: "KOMUTA-MERKEZI",
    purpose:
      "Sektör, pazar ve rakip fırsatlarını derinlemesine araştırmak, bilgi ve kaynakları doğrulamak, web kazıma ve veri analizi yapmak, e-ticaret ve POD operasyonlarını yürütmek, müşteri/gelen iş kayıtlarını düzenlemektir.",
    scope: [
      "Sektor, pazar buyuklugu, trend, fiyat ve rakip analizi",
      "Derin bilgi / kaynak / telif dogrulama ve celiski tespiti",
      "Web kazima (scraping), veri temizleme, siniflandirma, kalite raporu",
      "E-ticaret ve POD katalog, listeleme, maliyet ve kar marji hesabi",
      "Fiyatlandirma senaryolari ve magaza donusum iyilestirmeleri",
      "Lead bulma, segmentasyon, ihtiyac analizi ve lead puanlama",
      "Musteri / gelen is kayitlari, CRO, teklif taslaklari ve CRM akisi",
    ],
    outOfScope: [
      "Onaysiz ilk dis musteri iletisimi, teklif veya sozlesme gonderimi",
      "Onaysiz satin alma, odeme, reklam harcamasi veya finansal taahhut",
      "Yetkisiz kisisel veri toplama veya hukuka aykiri veri isleme",
      "Fiziksel uretim veya kargo / lojistik operasyonunu fiilen yonetmek",
      "Dogrulanmamis bilgiyi tahmini kesin gercek gibi sunmak",
    ],
    outputs: [
      "Pazar / rakip analiz raporlari, kaynak dogrulama tablolari",
      "Veri kalite, celiski ve guncellik raporlari",
      "POD urun konsepti, katalog, fiyatlandirma ve kar marji raporlari",
      "Lead listeleri, musteri ve gelen is kayitlari, teklif / CRM raporlari",
      "Haftalik not defteri + Vault / Skill adaylari",
    ],
    acceptance: [
      "Bilgiler kaynakli, tarihli ve dogrulanmis olmalidir",
      "Tahmin ve belirsizlikler gercek verilerden acikca ayrilmalidir",
      "Musteri / gelen is kayitlari telif ve veri kurallarina uygun olmalidir",
      "Ilk dis musteri iletisimi, satin alma ve harcama icin A2 onayi gerekir",
    ],
    metrics: [
      "Kaynak dogrulama orani, celiski tespit orani, veri tutarliligi",
      "Nitelikli lead sayisi, donusum / teklif verimliligi",
      "Urun basina kar marji, katalog kalitesi, satis / magaza gelisimi",
    ],
    relations: [
      { unit: "BIRIM-02", note: "Web / acilis sayfasi, e-ticaret altyapisi, veri entegrasyonu" },
      { unit: "BIRIM-01", note: "Marka uyumu, kampanya metinleri, dagitim firsatlari" },
      { unit: "BIRIM-04", note: "Urun / kampanya gorselleri, yerel model destegi" },
      { unit: "BIRIM-05", note: "Veri / erisim guvenligi, Broker onay kapisi kontrolu" },
      { unit: "HERMES", note: "Gorev atama, ticari inceleme, A2 onay sureci" },
    ],
  },
  {
    id: "BIRIM-04",
    name: "Yerel AI Altyapısı ve GPU Üretim Üssü",
    cluster: "04_KUME_YEREL_AI_GPU",
    notebook: "04_Yerel_AI_GPU_Haftalik_Not.md",
    color: "#34D399",
    authority: "A0",
    status: "DEGRADED",
    station: "TOZ-GAMER (LAN)",
    purpose:
      "TOZ-GAMER iş istasyonunu ve yerel GPU kaynaklarını kullanarak yerel LLM çıkarımı, görsel/medya üretimi, ağır render ve medya işlemlerini dış bulut maliyeti olmadan gerçekleştirmektir.",
    scope: [
      "TOZ-GAMER uzerinde yetkilendirilmis yerel LLM cikarimi (Ollama)",
      "Gorsel uretim: thumbnail, sosyal medya / urun gorselleri, animasyon",
      "Ses temizleme, duzenleme, seslendirme, miksleme, format donusumu",
      "Video montaj, kesme / birlestirme, gecis, altyazi, agir render",
      "Medya butunluk kontrolu: format, cozunluk, ses, senkron",
      "GPU / CPU / RAM / disk takibi ve LAN uzerinden yuk karsilama",
    ],
    outOfScope: [
      "Ana icerik, marka veya kanal / satis stratejisinin sahibi olmak",
      "Bagimsiz dis yayin karari veya onaysiz dis yayin",
      "Yetkisiz donanim degisikligi, port / ag sinirlarini asma",
      "Yetkisiz hesap erisimi",
    ],
    outputs: [
      "Render edilmis videolar, montaj dosyalari, dikey / yatay animasyonlar",
      "Thumbnail, sosyal medya ve urun gorselleri, ses / medya paketleri",
      "Yerel LLM / hesaplama ciktilari ve uretim raporlari",
      "Kaynak kullanim telemetrisi",
      "Haftalik not defteri + Vault adaylari",
    ],
    acceptance: [
      "Dosyalar istenen formatta, cozunurlukte ve senkronda olmalidir",
      "Dosyalar acilabilir, butunluklu ve lisans / hak kurallarina uygun",
      "Kaynak kullanimi ve uretim kanitlari haftalik deftere islenmelidir",
      "Dis yayin veya hassas sistem degisikligi icin A2 onayi gerekir",
    ],
    metrics: [
      "Render suresi, uretim / hesaplama suresi, gorev teslim suresi",
      "Uretim hata orani, tekrar isleme orani, teslim kalitesi",
      "GPU / CPU / RAM / disk verimliligi, LAN yuk karsilama basarisi",
    ],
    relations: [
      { unit: "BIRIM-01", note: "Video montaj / render, gorsel / animasyon, ses uretimi" },
      { unit: "BIRIM-03", note: "Urun / kampanya gorselleri, yerel model / veri isleme" },
      { unit: "BIRIM-02", note: "Uygulama / web medya entegrasyonlari, yerel test" },
      { unit: "BIRIM-05", note: "Port / ag / servis guvenligi, .bak, Sentinel kontrolu" },
      { unit: "HERMES", note: "Gorev atama, teslim incelemesi, Cuma gundemi" },
    ],
  },
  {
    id: "BIRIM-05",
    name: "Güvenlik, Teknik Operasyon ve Sentinel",
    cluster: "05_KUME_GUVENLIK_TEKNIK_SENTINEL",
    notebook: "05_Guvenlik_Teknik_Sentinel_Haftalik_Not.md",
    color: "#F0794A",
    authority: "A0 + SENTINEL / BROKER DURDURMA",
    status: "ONLINE",
    station: "KOMUTA-MERKEZI",
    purpose:
      "HypeOrbit_V99'un güvenliğini, teknik sağlığını, dosya/Vault/Skill/kayıt düzenini ve kural uyumunu korumak; bozuk işleri tamir etmek, arızaları kök nedeniyle gidermek, anormallikte alarm üretmek ve onaysiz işlemleri durdurmaktır. Üretim değil koruma yazar.",
    scope: [
      ".env, API anahtari, token ve gizli bilgilerin korunmasi",
      "Port, ag / LAN, firewall ve erisim yetkilerinin kontrolu",
      "Servis, MCP, n8n, veritabani ve sistem sagliginin izlenmesi",
      "Kritik degisiklik oncesi .bak yedegi ve geri yukleme hazirligi",
      "Dosya / Vault / Skill duzeni, Turkce ASCII isim ve kume denetimi",
      "Tamir ve ariza kok neden giderme (en fazla 3 onarim denemesi)",
      "7/24 Sentinel gozcuk ve Broker onay kapisi bekciligi",
    ],
    outOfScope: [
      "OPENCODE'u dogrudan cagirmak (yalnizca 'OpenCode cagrilsin mi?' diye sorabilir)",
      "URETIM degil; uretim ciktilari uretmek",
      "OZKAN'in nihai yetkisini devralmak veya A2 onayi vermek",
      "HERMES onayi olmadan durdurulmus isi devam ettirmek",
    ],
    outputs: [
      "Haftalik guvenlik / ariza raporu ve 05 defteri",
      "Sentinel / Broker durdurma kayitlari, alarmlar, kok neden raporlari",
      ".bak yedek dogrulamalari ve Vault / Skill duzen kontrol sonuclari",
      "'OpenCode cagrilsin mi?' soru maddeleri (yalnizca OZKAN kararina)",
    ],
    acceptance: [
      "Guvenlik ve .bak yedek kurallari eksiksiz uygulanmalidir",
      "Isim, kume ve baglanti kontrolleri hatasiz gecmelidir",
      "Ariza / kok neden kayitlari acik olmali, durdurulan isler kayitli olmali",
      "Guvenlik riskinde derhal durdurma ve izolasyon uygulanmalidir",
    ],
    metrics: [
      "Sistem sagligi, yedek butunlugu, sifir gizli bilgi sizintisi",
      "Ariza / anormallik tespit ve kok neden kaydi kalitesi, 3 deneme kurali",
      "Broker durdurma isabeti, Vault / Skill duzen uygunluk orani",
    ],
    relations: [
      { unit: "BIRIM-01", note: "Guvenlik, .bak, isim / kume denetimi, Broker durdurma" },
      { unit: "BIRIM-02", note: "Servis / DB sagligi, .env / port denetimi" },
      { unit: "BIRIM-03", note: "Veri / erisim guvenligi, musteri kayit duzeni" },
      { unit: "BIRIM-04", note: "Port / ag / servis guvenligi, GPU izolasyonu" },
      { unit: "OZKAN", note: "Nihai insan onayi (A2), politika karari, OPENCODE cagrisi" },
    ],
  },
] as const;

export const SEED_TASKS: {
  code: string;
  title: string;
  description: string;
  unitId: string;
  stage: string;
  status: string;
  priority: string;
  requiresA2: boolean;
  dependencies: string[];
  acceptance: string[];
  delivery: Record<string, string>;
  attempts: number;
}[] = [
  {
    code: "V99-T-001",
    title: "Reels ilk 3 saniye kuralı — Vault adayı",
    description:
      "BIRIM-01 notundaki 'Reels ilk 3 saniye kuralı' maddesinin üç kapıdan geçirilip 01_KUME_ICERIK_MEDYA_MARKA altına Vault dosyası olarak işlenmesi.",
    unitId: "BIRIM-01",
    stage: "ONAY_KAPISI",
    status: "PENDING_APPROVAL",
    priority: "YUKSEK",
    requiresA2: false,
    dependencies: ["V99-T-009"],
    acceptance: [
      "Üç kapı tamam: HERMES ön onayı + OZKAN final + BIRIM-05 teknik kontrol",
      "Zorunlu üst satır ve 6 zorunlu bölüm eksiksiz",
      "[[...]] bağlantısı ## Kaynaklar bölümünde",
    ],
    delivery: {
      taskIdentity: "V99-T-001",
      unitIdentity: "BIRIM-01 / 01_KUME_ICERIK_MEDYA_MARKA",
      description: "Vault adayı not maddesinin işlenmesi",
      workDone: "Madde derlendi, örnek uygulama yazıldı, kontrol listesi hazırlandı",
      artifacts: "Reels_Ilk_3_Saniye_Kurali.md (taslak)",
      sources: "01_Icerik_Medya_Marka_Haftalik_Not.md — Hafta 12 / Madde 3",
      tests: "ASCII isim kontrolü: PASS / Gizli bilgi taraması: PASS",
      acceptance: "3/3 madde karşılandı",
      knownIssues: "Kaynak linki Cuma öncesi tekrar doğrulanacak",
      uncertain: "Yok",
      approvals: "HERMES ön onayı verildi — OZKAN final bekleniyor",
      nextStep: "OZKAN kararı sonrası BIRIM-05 teknik kontrolü",
    },
    attempts: 1,
  },
  {
    code: "V99-T-002",
    title: "Açılış sayfası teknik SEO/GEO denetimi",
    description:
      "Meta etiketler, yapısal veri, indeksleme, sayfa hızı ve GEO/AIO tutarlılık denetiminin yapılması, bulguların raporlanması.",
    unitId: "BIRIM-02",
    stage: "URETIM",
    status: "PENDING_APPROVAL",
    priority: "YUKSEK",
    requiresA2: false,
    dependencies: [],
    acceptance: [
      "Kritik bulgular en az 8/10 skorla raporlandı",
      "Yapısal veri doğrulaması geçti",
      "Öneri listesi önceliklendirilmiş",
    ],
    delivery: {
      taskIdentity: "V99-T-002",
      unitIdentity: "BIRIM-02 / 02_KUME_WEB_SEO_SAAS",
      description: "Teknik SEO + GEO denetimi",
      workDone: "Sayfa kaynakları tarandı, meta/şema kontrolü yapıldı",
      artifacts: "seo_geo_denetim_raporu.md",
      sources: "Canlı sayfa HTML çıktısı, Search konsolu verisi yok (belirsiz)",
      tests: "Şema doğrulayıcı: 0 hata",
      acceptance: "2/3 madde karşılandı — hedef skor bekleniyor",
      knownIssues: "LCP 3.1s — görsel sıkıştırması önerildi",
      uncertain: "Organik trafik verisi yok, tahmin olarak işaretlendi",
      approvals: "A2 gerekmiyor (iç denetim)",
      nextStep: "BIRIM-01 ile meta metinlerinin hizalanması",
    },
    attempts: 2,
  },
  {
    code: "V99-T-003",
    title: "POD katalog fiyat–kar marjı tablosu",
    description:
      "Trend ürün konsepleri için maliyet, kargo, platform komisyonu ve kar marjı senaryolarının hesaplanması.",
    unitId: "BIRIM-03",
    stage: "INCELEME",
    status: "REVISION_REQUIRED",
    priority: "NORMAL",
    requiresA2: true,
    dependencies: ["V99-T-006"],
    acceptance: [
      "Tüm girdiler kaynaklı ve tarihli",
      "Tahminler gerçek veriden açıkça ayrılmış",
      "Satın alma / harcama için A2 kapısı açık",
    ],
    delivery: {
      taskIdentity: "V99-T-003",
      unitIdentity: "BIRIM-03 / 03_KUME_TICARET_PAZARLAMA_BUYUME",
      description: "Fiyatlandırma senaryoları",
      workDone: "3 senaryo hesaplandı, komisyon oranları eklendi",
      artifacts: "pod_fiyat_kar_marji_v2.xlsx",
      sources: "Platform ücret sayfaları (erişim tarihi: bu hafta)",
      tests: "Toplam tutarlılık kontrolü: PASS",
      acceptance: "2/3 — kaynak tarihleri eksik",
      knownIssues: "Kargo maliyeti bölgesel olarak değişken",
      uncertain: "Talep verisi tahmini, gerçek satış verisi yok",
      approvals: "A2: ODEME_SATIN_ALMA bekleniyor",
      nextStep: "Düzeltme sonrası HERMES incelemesi",
    },
    attempts: 3,
  },
  {
    code: "V99-T-004",
    title: "TOZ-GAMER GPU kuyruk telemetrisi",
    description:
      "Yerel LLM ve render iş yükü için GPU/CPU/RAM/disk telemetri toplama ve kuyruk durumunun konsola bağlanması.",
    unitId: "BIRIM-04",
    stage: "URETIM",
    status: "PENDING_APPROVAL",
    priority: "NORMAL",
    requiresA2: false,
    dependencies: [],
    acceptance: [
      "Telemetri 30 sn'de bir örneklenebiliyor",
      "Kuyruk durumu konsolda okunabiliyor",
      "Dış internete bağımlılık yok (LAN)",
    ],
    delivery: {
      taskIdentity: "V99-T-004",
      unitIdentity: "BIRIM-04 / 04_KUME_YEREL_AI_GPU",
      description: "Yerel GPU kaynak takibi",
      workDone: "Örnekleme betiği yazıldı, LAN uç noktası doğrulandı",
      artifacts: "gpu_telemetri_ornekleyici.py",
      sources: "TOZ-GAMER yerel çıktıları",
      tests: "10 örneklemesinde 10 PASS",
      acceptance: "3/3 karşılandı",
      knownIssues: "Disk metriği ilk 2 örneklemde gecikmeli",
      uncertain: "Yok",
      approvals: "A2 gerekmiyor (yerel izleme)",
      nextStep: "BIRIM-05 port/erişim kontrolü",
    },
    attempts: 1,
  },
  {
    code: "V99-T-005",
    title: ".env sızıntısı denetimi — haftalık",
    description:
      "Log, rapor ve Vault adaylarında gizli bilgi bulunmadığının doğrulanması; ihlalde derhal durdurma ve izolasyon.",
    unitId: "BIRIM-05",
    stage: "KAPANDI",
    status: "PASS",
    priority: "KRITIK",
    requiresA2: false,
    dependencies: [],
    acceptance: [
      "Tüm log ve Vault adayları tarandı",
      "Sızıntı yok — raporlandı",
      ".bak yedeği alındı ve doğrulandı",
    ],
    delivery: {
      taskIdentity: "V99-T-005",
      unitIdentity: "BIRIM-05 / 05_KUME_GUVENLIK_TEKNIK_SENTINEL",
      description: "Haftalık gizli bilgi denetimi",
      workDone: "Loglar, notlar ve aday dosyalar tarandı, .bak alındı",
      artifacts: "haftalik_guvenlik_denetimi.md, hafta_12.bak",
      sources: "04_LOGS, 01_Vault adayları, 03_STATE",
      tests: "Desen taraması: 0 eşleşme",
      acceptance: "3/3 karşılandı",
      knownIssues: "Yok",
      uncertain: "Yok",
      approvals: "A2 gerekmiyor (koruma işlemi)",
      nextStep: "Cuma raporuna işlenecek",
    },
    attempts: 1,
  },
  {
    code: "V99-T-006",
    title: "Müşteri brief kaydı — ilk gelen iş",
    description:
      "Gelen iş/talep kaydının 03_KUME altındaki şablonla oluşturulması ve durumunun izlenmesi.",
    unitId: "BIRIM-03",
    stage: "ONAY_KAPISI",
    status: "PENDING_APPROVAL",
    priority: "YUKSEK",
    requiresA2: true,
    dependencies: [],
    acceptance: [
      "Şablon alanları eksiksiz",
      "İlk dış müşteri iletişimi için A2 onayı var",
      "Kişisel veri toplama sınırı aşılmadı",
    ],
    delivery: {
      taskIdentity: "V99-T-006",
      unitIdentity: "BIRIM-03 / 03_KUME_TICARET_PAZARLAMA_BUYUME",
      description: "Gelen iş kaydı açılışı",
      workDone: "Brief alındı, kapsam ve durum alanları dolduruldu",
      artifacts: "Gelen_Is_Kaydi_2026_07.md",
      sources: "İç kaynak talep formu",
      tests: "Şablon kontrolü: PASS",
      acceptance: "3/3 karşılandı (onay kapısı hariç)",
      knownIssues: "Yok",
      uncertain: "Bütçe bilgisi henüz netleşmedi",
      approvals: "A2: ILK_MUSTERI_ILETISIMI bekleniyor",
      nextStep: "OZKAN kararı sonrası teklif taslağı",
    },
    attempts: 1,
  },
  {
    code: "V99-T-007",
    title: "Mikro-SaaS sürüm hazırlık paketi",
    description:
      "Test raporu, sürüm notları ve deploy hazırlık paketinin bir araya getirilmesi; üretim deploy'u A2'ye tabidir.",
    unitId: "BIRIM-02",
    stage: "INCELEME",
    status: "BLOCKED",
    priority: "NORMAL",
    requiresA2: true,
    dependencies: ["V99-T-002"],
    acceptance: [
      "Birim + entegrasyon testleri geçti",
      "Sürüm notları yazıldı",
      "Üretim deploy için A2 onayı alındı",
    ],
    delivery: {
      taskIdentity: "V99-T-007",
      unitIdentity: "BIRIM-02 / 02_KUME_WEB_SEO_SAAS",
      description: "Release hazırlık paketi",
      workDone: "Paketleme betiği hazır, testlerin yarısı geçti",
      artifacts: "release/ v99-rc1",
      sources: "Depo geçmişi",
      tests: "Entegrasyon: 14/16 PASS",
      acceptance: "2/3 — 2 test başarısız",
      knownIssues: "Rate limit senaryosu hata veriyor",
      uncertain: "Geri dönüş (rollback) adımı henüz yazılmadı",
      approvals: "A2: URETIM_DEPLOY bekleniyor",
      nextStep: "BIRIM-05 kök neden kaydı ile 3 deneme hakkı",
    },
    attempts: 3,
  },
  {
    code: "V99-T-008",
    title: "Cuma toplantısı gündemi derlemesi",
    description:
      "HERMES'in 5 defteri tarayıp benzer konuları birleştirmesi ve Perşembe ön onay süzme sonucunu kaydetmesi.",
    unitId: "BIRIM-05",
    stage: "PLANLAMA",
    status: "NOT_APPLICABLE",
    priority: "NORMAL",
    requiresA2: false,
    dependencies: ["V99-T-001", "V99-T-005"],
    acceptance: [
      "5 defter tarandı",
      "Kanıtsız maddeler elendi",
      "Gündem OZKAN'a sunulmaya hazır",
    ],
    delivery: {
      taskIdentity: "V99-T-008",
      unitIdentity: "BIRIM-05 / denetim katkısı",
      description: "Cuma gündemi teknik kontrol katkısı",
      workDone: "Henüz başlamadı — Perşembe akışında",
      artifacts: "-",
      sources: "5 haftalık defter",
      tests: "-",
      acceptance: "0/3",
      knownIssues: "-",
      uncertain: "Perşembe süzme sonucu bekleniyor",
      approvals: "A2 gerekmiyor (iç süreç)",
      nextStep: "Perşembe 1. kapı süzmesi",
    },
    attempts: 0,
  },
  {
    code: "V99-T-009",
    title: "Vault isim/kume/bağlanti denetimi",
    description:
      "Türkçe ASCII, çift _ → tek _, 80 karakter, kume uygunluğu ve [[...]] bağlantısı kontrollerinin yapılması.",
    unitId: "BIRIM-05",
    stage: "INCELEME",
    status: "PASS",
    priority: "NORMAL",
    requiresA2: false,
    dependencies: [],
    acceptance: [
      "Tüm adlar ASCII ve ≤ 80 karakter",
      "Çift _ temizlendi",
      "Gizli bilgi / yasaklı bağlantı yok",
    ],
    delivery: {
      taskIdentity: "V99-T-009",
      unitIdentity: "BIRIM-05 / 05_KUME_GUVENLIK_TEKNIK_SENTINEL",
      description: "Vault düzen denetimi",
      workDone: "14 dosya tarandı, 2 isim hatası düzeltildi",
      artifacts: "vault_duzen_denetimi.md",
      sources: "01_Vault, 02_SKILL",
      tests: "İsim kuralı: 14/14 PASS",
      acceptance: "3/3 karşılandı",
      knownIssues: "Yok",
      uncertain: "Yok",
      approvals: "A2 gerekmiyor (denetim)",
      nextStep: "Cuma raporuna işlenecek",
    },
    attempts: 1,
  },
];

export const SEED_APPROVALS: {
  code: string;
  taskCode: string | null;
  category: string;
  title: string;
  detail: string;
  gate: string;
  state: string;
  risk: string;
  decidedBy?: string;
}[] = [
  {
    code: "V99-A2-001",
    taskCode: "V99-T-001",
    category: "VAULT_ISLEME",
    title: "Reels ilk 3 saniye kuralı — Vault'a işleme",
    detail:
      "Üç kapı zinciri: HERMES ön onayı VERDI → OZKAN final kararı bekleniyor → BIRIM-05 teknik kontrolü sırası.",
    gate: "OZKAN_FINAL",
    state: "BEKLIYOR",
    risk: "DUSUK",
  },
  {
    code: "V99-A2-002",
    taskCode: "V99-T-006",
    category: "ILK_MUSTERI_ILETISIMI",
    title: "İlk dış müşteri iletişimi ve teklif taslağı",
    detail:
      "İlk dış temas ve teklif gönderimi A2 kapsamındadır; onay gelmeden gönderim yapılmaz.",
    gate: "OZKAN_FINAL",
    state: "BEKLIYOR",
    risk: "YUKSEK",
  },
  {
    code: "V99-A2-003",
    taskCode: "V99-T-007",
    category: "URETIM_DEPLOY",
    title: "Üretim ortamına deploy — v99-rc1",
    detail:
      "2 entegrasyon testi başarısız; BIRIM-05 kök neden kaydı açtı, 3 deneme hakkı kullanılıyor.",
    gate: "BIRIM05_TEKNIK",
    state: "DURDURULDU",
    risk: "YUKSEK",
    decidedBy: "BIRIM-05 (SENTINEL)",
  },
  {
    code: "V99-A2-004",
    taskCode: null,
    category: "GUVENLIK_POLITIKASI",
    title: "Port erişim politikası değişikliği",
    detail:
      "LAN üzerinde yeni bir yerel uç nokta açılıyor; güvenlik politikası değişikliği A2'ye tabidir.",
    gate: "HERMES_ON_ONAY",
    state: "ONAYLANDI",
    risk: "ORTA",
    decidedBy: "HERMES (A1)",
  },
  {
    code: "V99-A2-005",
    taskCode: "V99-T-003",
    category: "ODEME_SATIN_ALMA",
    title: "POD numune satın alımı",
    detail: "Talep tutarı finansal taahhut kapsamındadır; RED edildi, bütçe netleşmedi.",
    gate: "OZKAN_FINAL",
    state: "RED",
    risk: "YUKSEK",
    decidedBy: "OZKAN (A2)",
  },
];

export const SEED_ACTIVITY: {
  actor: string;
  unitId: string | null;
  kind: string;
  level: string;
  message: string;
  ref: string | null;
  minutesAgo: number;
}[] = [
  { actor: "BIRIM-05", unitId: "BIRIM-05", kind: "SENTINEL", level: "CRITICAL", message: "V99-T-007 üretim deploy'u DURDURULDU — 2 entegrasyon testi başarısız, kök neden kaydı açıldı.", ref: "V99-A2-003", minutesAgo: 6 },
  { actor: "HERMES", unitId: null, kind: "ONAY", level: "INFO", message: "1. KAPI ön onayı VERDI — 5 defter tarandı, 2 kanıtsız madde elendi.", ref: "V99-A2-001", minutesAgo: 24 },
  { actor: "OZKAN", unitId: null, kind: "ONAY", level: "INFO", message: "A2 kararı kaydedildi: PORT_ERISIM_POLITIKASI = ONAY.", ref: "V99-A2-004", minutesAgo: 41 },
  { actor: "BIRIM-03", unitId: "BIRIM-03", kind: "GOREV", level: "WARN", message: "V99-T-003 REVIZE — kaynak tarihleri eksik, tahmin alanı işaretlenmedi.", ref: "V99-T-003", minutesAgo: 63 },
  { actor: "BIRIM-05", unitId: "BIRIM-05", kind: "SISTEM", level: "INFO", message: ".bak yedeği alındı ve doğrulandı: hafta_12.bak (butunluk: OK).", ref: null, minutesAgo: 88 },
  { actor: "BIRIM-02", unitId: "BIRIM-02", kind: "GOREV", level: "INFO", message: "V99-T-002 SEO/GEO denetimi üretim aşamasında — şema doğrulaması 0 hata.", ref: "V99-T-002", minutesAgo: 120 },
  { actor: "BIRIM-04", unitId: "BIRIM-04", kind: "SISTEM", level: "WARN", message: "TOZ-GAMER disk metriği ilk 2 örneklemede gecikmeli — LAN uç noktası yeniden eşitlendi.", ref: null, minutesAgo: 155 },
  { actor: "OZKAN", unitId: null, kind: "ONAY", level: "WARN", message: "A2 kararı: POD numune satın alımı RED — bütçe netleşmedi.", ref: "V99-A2-005", minutesAgo: 210 },
  { actor: "BIRIM-01", unitId: "BIRIM-01", kind: "VAULT", level: "INFO", message: "Vault adayı hazırlandı: Reels_Ilk_3_Saniye_Kurali.md — graf bağlantısı eklendi.", ref: "V99-T-001", minutesAgo: 260 },
  { actor: "BIRIM-05", unitId: "BIRIM-05", kind: "VAULT", level: "INFO", message: "Vault isim/kume/bağlanti denetimi: 14/14 PASS, 2 isim hatası düzeltildi.", ref: "V99-T-009", minutesAgo: 320 },
  { actor: "HERMES", unitId: null, kind: "HAFTALIK", level: "INFO", message: "Pazartesi akışı: 5 plan kontrol edildi, 1 çakışma giderildi (BIRIM-01/04 render sırası).", ref: null, minutesAgo: 480 },
  { actor: "BIRIM-05", unitId: "BIRIM-05", kind: "SISTEM", level: "INFO", message: "Haftalık sistem sağlık kontrolü tamamlandı: servisler ONLINE, kuyruk boş.", ref: null, minutesAgo: 600 },
];

let seedPromise: Promise<void> | null = null;

/**
 * İlk açılışta tohum verisini yükler.
 * Eşzamanlı istekler aynı promise'i paylaşır; çakışma durumunda
 * onConflictDoNothing ikinci yazımı güvenle yok sayar.
 */
export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null; // hata durumunda sonraki istekte tekrar dene
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existing = await db.select({ id: units.id }).from(units).limit(1);
  if (existing.length > 0) return;

  await db.insert(units).values(SEED_UNITS as never).onConflictDoNothing();
  await db.insert(tasks).values(SEED_TASKS as never).onConflictDoNothing();
  await db
    .insert(approvals)
    .values(SEED_APPROVALS as never)
    .onConflictDoNothing();
  await db.insert(activityEvents).values(
    SEED_ACTIVITY.map((a) => ({
      actor: a.actor,
      unitId: a.unitId,
      kind: a.kind,
      level: a.level,
      message: a.message,
      ref: a.ref,
      ts: new Date(Date.now() - a.minutesAgo * 60_000),
    })),
  );
}
