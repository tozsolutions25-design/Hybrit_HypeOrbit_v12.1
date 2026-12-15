import { db } from "@/db";
import {
  agents,
  approvals,
  customers,
  gpuJobs,
  incidents,
  intakeRequests,
  notebooks,
  systemState,
  tasks,
  vaultCandidates,
} from "@/db/schema";
import { audit } from "@/lib/audit";
import { renderNotebook } from "@/lib/services/notebooks";
import { UNIT_CODES, UNIT_META, type UnitCode } from "@/lib/v99";

const UNIT_DETAILS: Record<UnitCode, { mission: string; forbidden: string[]; kpis: string[] }> = {
  "BIRIM-01": {
    mission: "Video/Shorts/Reels stratejisi, sosyal medya, marka kimliği (Brand Kit), kampanya görselleri ve sunum materyalleri.",
    forbidden: ["Ağır GPU render (BIRIM-04)", "Onaysız dış yayın / reklam harcaması", "Servis/port güvenliği (BIRIM-05)"],
    kpis: ["Abone/takipçi gelişimi", "İzleyici tutma, tıklanma, etkileşim", "Takvime uyum, marka tutarlılığı"],
  },
  "BIRIM-02": {
    mission: "Web mimarisi, teknik SEO/GEO/AIO, açılış sayfaları, mikro-SaaS, API/DB, test ve sürüm hazırlığı.",
    forbidden: ["Onaysız üretim deploy", "Yetkisiz alan adı/hosting satın alma", "Lisanssız kod/kütüphane", "OPENCODE'u doğrudan görevlendirme"],
    kpis: ["Test başarı oranı, kritik hata sayısı", "Sayfa hızı, mobil uyum, organik trafik", "Teslim süresi, teknik borç"],
  },
  "BIRIM-03": {
    mission: "Pazar/rakip analizi, kaynak doğrulama, e-ticaret/POD, lead, müşteri/gelen iş kayıtları, teklif/CRM.",
    forbidden: ["Onaysız ilk dış müşteri iletişimi/teklif", "Onaysız satın alma/ödeme/reklam harcaması", "Yetkisiz kişisel veri toplama", "Doğrulanmamış bilgiyi kesin sunma"],
    kpis: ["Kaynak doğrulama oranı", "Nitelikli lead, teklif verimliliği", "Ürün başına kâr marjı"],
  },
  "BIRIM-04": {
    mission: "TOZ-GAMER üzerinde yerel LLM, görsel/ses üretimi, ağır video montaj/render ve GPU/CPU/RAM/disk takibi.",
    forbidden: ["İçerik/marka/satış stratejisi sahipliği", "Bağımsız dış yayın", "Yetkisiz donanım değişikliği, ağ/port sınırlarını aşma", "Yetkisiz hesap erişimi"],
    kpis: ["Render/üretim süresi", "Üretim hata ve tekrar oranı", "Kaynak kullanım verimliliği"],
  },
  "BIRIM-05": {
    mission: "Güvenlik (.env/token/port/erişim), teknik bakım (.bak), Vault/Skill düzen denetimi, tamir/arıza, 7/24 Sentinel ve Broker onay kapısı.",
    forbidden: ["Üretim yapmaz, koruma yazar", "OPENCODE'u doğrudan çağıramaz (yalnızca OZKAN'a sorar)", "Rutin arızada 3 denemeden fazla onarım", "Gizli bilgiyi hiçbir kayda yazma"],
    kpis: ["Sistem sağlığı, yedek bütünlüğü, sıfır gizli bilgi sızıntısı", "Arıza/kök neden kayıt kalitesi, 3 deneme uyumu", "Broker durdurma isabeti"],
  },
};

let seeding: Promise<void> | null = null;

export function ensureSeed(): Promise<void> {
  if (!seeding) {
    seeding = doSeed().catch((e) => {
      seeding = null;
      throw e;
    });
  }
  return seeding;
}

async function doSeed() {
  await db
    .insert(agents)
    .values([
      {
        code: "OZKAN",
        name: "OZKAN",
        kind: "HUMAN",
        authority: "A2",
        color: "#ffffff",
        mission: "İşletme sahibi ve nihai insan otoritesi. A2 nihai onay, politika ve organizasyon kararları, OPENCODE'u ayrı görev olarak çağırma.",
        forbidden: ["Günlük operasyona karışmaz"],
        kpis: ["Karar süresi", "A2 kuyruğu"],
      },
      {
        code: "HERMES",
        name: "HERMES",
        kind: "CEO",
        authority: "A1",
        color: "#ffd166",
        mission: "Tek CEO ve tek orkestratör. Talimatı göreve çevirir, 5 birimi koordine eder, defterleri toplar, A2 talebi açar.",
        forbidden: ["A2'yi kendiliğinden onaylayamaz", "Yetkisini genişletemez", "İkinci CEO/orkestratör atayamaz", "'OPENCODE GEREKIYOR' diyemez"],
        kpis: ["Zamanında teslim", "Kabul/düzeltme oranı"],
      },
      ...UNIT_CODES.map((u) => ({
        code: u,
        name: UNIT_META[u].name,
        kind: "UNIT",
        authority: "A0",
        cluster: UNIT_META[u].cluster,
        notebook: UNIT_META[u].notebook,
        color: UNIT_META[u].color,
        ...UNIT_DETAILS[u],
      })),
    ])
    .onConflictDoNothing();

  const [week] = await db.select().from(systemState);
  if (!week) await db.insert(systemState).values({ key: "week", value: { current: 1 } }).onConflictDoNothing();

  const existing = await db.select({ id: notebooks.id }).from(notebooks).limit(1);
  if (!existing.length) {
    for (const u of UNIT_CODES) await db.insert(notebooks).values({ unitCode: u, week: 1, content: renderNotebook(u, 1) });
  }

  if (process.env.HO_SEED_DEMO === "0") return;
  const [anyTask] = await db.select({ id: tasks.id }).from(tasks).limit(1);
  if (anyTask) return;
  await seedDemo();
}

function handoverFor(code: string, unit: string, status: string, files: string[], tests: string) {
  return {
    taskId: code,
    unitId: unit,
    deliveryStatus: status,
    description: "Demo teslim kaydı",
    workDone: "Demo kapsamında hazırlanmış örnek çalışma",
    filesProduced: files,
    sourcesUsed: [],
    testResults: tests,
    acceptanceStatus: "Kabul kriterleri karşılandı (demo)",
    knownIssues: "Yok",
    uncertainties: "Yok",
    requiredApprovals: [],
    nextStep: "HERMES incelemesi",
  };
}

async function seedDemo() {
  const now = Date.now();
  const ago = (h: number) => new Date(now - h * 3600_000);
  const mk = async (v: typeof tasks.$inferInsert) => (await db.insert(tasks).values(v).returning())[0];

  const t1 = await mk({ code: "T-V99-0001", title: "[DEMO] Reels ilk 3 saniye kuralı araştırması", description: "Kısa video hook yapıları için kanıtlı not.", unitCode: "BIRIM-01", priority: "YUKSEK", lifecycle: "CALISIYOR", acceptance: ["Kaynaklı özet", "Vault adayı"], createdBy: "HERMES", startedAt: ago(20), createdAt: ago(30), updatedAt: ago(2) });
  const t2 = await mk({ code: "T-V99-0002", title: "[DEMO] Açılış sayfası teknik SEO denetimi", unitCode: "BIRIM-02", priority: "NORMAL", lifecycle: "INCELEMEDE", status: "PASS", acceptance: ["Lighthouse raporu", "Yapısal veri kontrolü"], handover: handoverFor("T-V99-0002", "BIRIM-02", "PASS", ["seo_denetim_raporu.md"], "Denetim listesi tamamlandı"), createdBy: "HERMES", startedAt: ago(40), createdAt: ago(50), updatedAt: ago(5) });
  const t3 = await mk({ code: "T-V99-0003", title: "[DEMO] POD niş ürün pazar analizi", unitCode: "BIRIM-03", priority: "NORMAL", lifecycle: "TAMAMLANDI", status: "PASS", acceptance: ["Kaynak/tarih tablosu", "Belirsizlik raporu"], handover: handoverFor("T-V99-0003", "BIRIM-03", "PASS", ["pod_pazar_analizi.md"], "Kaynak doğrulama tamam"), createdBy: "HERMES", startedAt: ago(70), completedAt: ago(26), createdAt: ago(72), updatedAt: ago(26) });
  await mk({ code: "T-V99-0004", title: "[DEMO] Thumbnail seti render", unitCode: "BIRIM-04", priority: "NORMAL", lifecycle: "ATANDI", dependsOn: ["T-V99-0001"], acceptance: ["1280x720 PNG seti"], createdBy: "HERMES", createdAt: ago(10), updatedAt: ago(10) });
  await mk({ code: "T-V99-0005", title: "[DEMO] Haftalık sağlık kontrolü ve .bak yedeği", unitCode: "BIRIM-05", priority: "YUKSEK", lifecycle: "TAMAMLANDI", status: "PASS", acceptance: ["Yedek SHA-256 doğrulandı"], handover: handoverFor("T-V99-0005", "BIRIM-05", "PASS", ["saglik_raporu.md"], "Yedek bütünlüğü OK"), createdBy: "HERMES", startedAt: ago(90), completedAt: ago(80), createdAt: ago(96), updatedAt: ago(80) });
  const t6 = await mk({ code: "T-V99-0006", title: "[DEMO] Dış yayın: Shorts #1 yayını", unitCode: "BIRIM-01", priority: "YUKSEK", lifecycle: "INCELEMEDE", status: "PENDING_APPROVAL", a2Category: "DIS_YAYIN", acceptance: ["A2 onayı", "Marka uyumu"], handover: handoverFor("T-V99-0006", "BIRIM-01", "PENDING_APPROVAL", ["shorts_01_taslak.md"], "Marka kontrolü yapıldı"), createdBy: "HERMES", startedAt: ago(15), createdAt: ago(20), updatedAt: ago(3) });
  const t7 = await mk({ code: "T-V99-0007", title: "[DEMO] Mikro-SaaS üretim deploy", unitCode: "BIRIM-02", priority: "KRITIK", lifecycle: "CALISIYOR", status: "PENDING_APPROVAL", a2Category: "URETIM_DEPLOY", acceptance: ["Test raporu", "A2 onayı"], createdBy: "HERMES", startedAt: ago(8), createdAt: ago(12), updatedAt: ago(1) });
  const t8 = await mk({ code: "T-V99-0008", title: "[DEMO] n8n webhook arızası onarımı", unitCode: "BIRIM-05", priority: "YUKSEK", lifecycle: "HATA", status: "FAIL", attempts: 3, acceptance: ["Webhook 200 döner"], createdBy: "HERMES", startedAt: ago(30), createdAt: ago(34), updatedAt: ago(6) });

  await db.insert(approvals).values([
    { code: "A2-0001", taskId: t6.id, category: "DIS_YAYIN", summary: `${t6.code}: ${t6.title}`, requestedBy: "HERMES", createdAt: ago(3) },
    { code: "A2-0002", taskId: t7.id, category: "URETIM_DEPLOY", summary: `${t7.code}: ${t7.title}`, requestedBy: "HERMES", createdAt: ago(1) },
  ]);

  await db.insert(incidents).values({ code: "INC-0001", title: "[DEMO] n8n webhook yanıt vermiyor", taskId: t8.id, attempts: 3, state: "DURDURULDU", rootCause: "Demo: bağımlı servis zaman aşımı (kök neden örnek kayıttır)", attemptLog: [{ at: ago(30).toISOString(), note: "Servis yeniden başlatıldı" }, { at: ago(20).toISOString(), note: "Zaman aşımı artırıldı" }, { at: ago(8).toISOString(), note: "Rota yeniden oluşturuldu" }] });

  const [c] = await db.insert(customers).values({ name: "[DEMO] Örnek Müşteri A", segment: "Yerel hizmet", status: "ADAY", notes: "Demo kayıt" }).returning();
  await db.insert(intakeRequests).values({ code: "GIS-0001", customerId: c.id, title: "[DEMO] Kurumsal tanıtım sayfası talebi", brief: "Tek sayfa, iletişim formu, teknik SEO.", state: "INCELEMEDE" });
  await db.insert(gpuJobs).values({ kind: "RENDER", title: "[DEMO] 1080p dikey animasyon render", params: { resolution: "1080x1920" }, requestedBy: "BIRIM-04" });

  const nbs = await db.select().from(notebooks);
  const nb = (u: string) => nbs.find((n) => n.unitCode === u)!;
  await db.insert(vaultCandidates).values([
    { notebookId: nb("BIRIM-01").id, unitCode: "BIRIM-01", title: "Reels Ilk 3 Saniye Kurali", summary: "Reels'te ilk 3 saniyede hook verilmesi izleyici tutmayı artırma hipotezidir (demo).", lesson: "İlk 3 saniyede soru veya çelişki ile başla; logoyu sona bırak.", example: "Senaryo ilk cümlesini 'Bunu yapıyorsan hata yapıyorsun' biçiminde yaz.", evidence: "Defter girdisi T-V99-0001 (demo)", links: ["01_Icerik_Medya_Marka_Haftalik_Not"] },
    { notebookId: nb("BIRIM-03").id, unitCode: "BIRIM-03", title: "Kaynak Dogrulama Kontrol Listesi", summary: "Pazar verisinde tarih, kaynak ve belirsizlik ayrımı için kontrol listesi (demo).", lesson: "Her veri satırına kaynak ve tarih ekle; tahminleri ayrı etiketle.", example: "Tabloda 'Tahmin' sütunu aç.", evidence: "pod_pazar_analizi.md (demo)", links: ["03_Ticaret_Pazarlama_Buyume_Haftalik_Not"], proposal: "ORTAK" },
    { notebookId: nb("BIRIM-05").id, unitCode: "BIRIM-05", title: "Yedek Oncesi Gizli Dosya Taramasi", summary: "Yedekten önce .env ve anahtar dosyalarının hariç tutulması.", lesson: "Yedek hedef listesini kural ile filtrele.", example: "Hedef adı .env içeriyorsa işlemi reddet.", evidence: "", links: ["05_Guvenlik_Teknik_Sentinel_Haftalik_Not"] },
  ]);

  await audit(db, { actor: "SISTEM", action: "SEED_DEMO_DATA", entityType: "system", entityId: "seed", detail: { note: "Demo kayıtları [DEMO] etiketlidir; HO_SEED_DEMO=0 ile kapatılır" } });
  await audit(db, { actor: "HERMES", action: "TASK_CREATED", entityType: "task", entityId: t1.code, detail: { demo: true } });
  await audit(db, { actor: "BIRIM-03", action: "TASK_PASSED", entityType: "task", entityId: t3.code, detail: { demo: true } });
  await audit(db, { actor: "BIRIM-02", action: "TASK_HANDOVER", entityType: "task", entityId: t2.code, detail: { demo: true } });
}
