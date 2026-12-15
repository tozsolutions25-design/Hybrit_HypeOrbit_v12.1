/* HypeOrbit_V99 — Paylasilan durum enum'lari ve yasam dongusu */

export const HYPEORBIT_TASK_STATUS_V99 = [
  "PASS",
  "FAIL",
  "BLOCKED",
  "REVISION_REQUIRED",
  "PENDING_APPROVAL",
  "NOT_APPLICABLE",
] as const;

export type HypeOrbitTaskStatusV99 =
  (typeof HYPEORBIT_TASK_STATUS_V99)[number];

/** Teslim durumu renk / etiket eslemesi */
export const STATUS_META: Record<
  HypeOrbitTaskStatusV99,
  { label: string; color: string; hint: string }
> = {
  PASS: { label: "PASS", color: "#34D399", hint: "Teslim kabul edildi" },
  FAIL: { label: "FAIL", color: "#F0794A", hint: "Kabul kriteri karşılanmadı" },
  BLOCKED: {
    label: "BLOCKED",
    color: "#E879A8",
    hint: "Bağımlılık / yetki engeli",
  },
  REVISION_REQUIRED: {
    label: "REVIZE",
    color: "#F2A93B",
    hint: "Düzeltme talep edildi",
  },
  PENDING_APPROVAL: {
    label: "ONAY BEKLIYOR",
    color: "#5B9CF8",
    hint: "A2 kapısı açık",
  },
  NOT_APPLICABLE: {
    label: "GECERSIZ",
    color: "#8A96A6",
    hint: "Bu görev kapsamında değil",
  },
};

/** Görev sahnesi (pano kolonları) */
export const TASK_STAGES = [
  "KUYRUK",
  "PLANLAMA",
  "URETIM",
  "INCELEME",
  "ONAY_KAPISI",
  "KAPANDI",
] as const;
export type TaskStage = (typeof TASK_STAGES)[number];

export const STAGE_META: Record<TaskStage, { label: string; color: string }> = {
  KUYRUK: { label: "Kuyruk", color: "#8A96A6" },
  PLANLAMA: { label: "Planlama", color: "#9B87F5" },
  URETIM: { label: "Üretim", color: "#2DD4BF" },
  INCELEME: { label: "İnceleme", color: "#5B9CF8" },
  ONAY_KAPISI: { label: "Onay Kapısı", color: "#F2A93B" },
  KAPANDI: { label: "Kapandı", color: "#34D399" },
};

export const APPROVAL_STATES = [
  "BEKLIYOR",
  "ONAYLANDI",
  "RED",
  "DURDURULDU",
] as const;
export type ApprovalState = (typeof APPROVAL_STATES)[number];

export const APPROVAL_GATES = [
  "HERMES_ON_ONAY",
  "OZKAN_FINAL",
  "BIRIM05_TEKNIK",
] as const;
export type ApprovalGate = (typeof APPROVAL_GATES)[number];

export const GATE_META: Record<ApprovalGate, { label: string; who: string }> = {
  HERMES_ON_ONAY: { label: "1. KAPI — HERMES Ön Onayı", who: "HERMES (A1)" },
  OZKAN_FINAL: { label: "2. KAPI — OZKAN Final Onayı", who: "OZKAN (A2)" },
  BIRIM05_TEKNIK: {
    label: "3. KONTROL — BIRIM-05 Teknik Kontrol",
    who: "BIRIM-05",
  },
};

/** A2 kapsamındaki işlemler (doküman Bölüm 06.3) */
export const A2_CATEGORIES = [
  "DIS_YAYIN",
  "ILK_MUSTERI_ILETISIMI",
  "ODEME_SATIN_ALMA",
  "GERI_DONUSU_ZOR_VERI_SILME",
  "URETIM_DEPLOY",
  "YENI_IZIN",
  "GUVENLIK_POLITIKASI",
  "HASSAS_MODEL_SAGLAYICI",
] as const;
export type A2Category = (typeof A2_CATEGORIES)[number];

/** 12 maddelik teslim protokolü (doküman 06.3) */
export const DELIVERY_KEYS: { key: string; label: string }[] = [
  { key: "taskIdentity", label: "1. Görev kimliği" },
  { key: "unitIdentity", label: "2. Birim kimliği" },
  { key: "description", label: "3. Açıklama" },
  { key: "workDone", label: "4. Yapılan çalışma" },
  { key: "artifacts", label: "5. Üretilen dosyalar" },
  { key: "sources", label: "6. Kullanılan kaynaklar" },
  { key: "tests", label: "7. Test / kontrol sonuçları" },
  { key: "acceptance", label: "8. Kabul kriteri durumu" },
  { key: "knownIssues", label: "9. Bilinen sorunlar" },
  { key: "uncertain", label: "10. Eksik / belirsiz konular" },
  { key: "approvals", label: "11. Gerekli onaylar" },
  { key: "nextStep", label: "12. Önerilen sonraki adım" },
];
