/**
 * HypeOrbit_V99 - alan sabitleri ve saf (DB'siz) yardimcilar.
 * OPENCODE burada bilerek yoktur: sistem disi arac, dugum/birim degildir.
 */

export enum HypeOrbitTaskStatusV99 {
  PASS = "PASS",
  FAIL = "FAIL",
  BLOCKED = "BLOCKED",
  REVISION_REQUIRED = "REVISION_REQUIRED",
  PENDING_APPROVAL = "PENDING_APPROVAL",
  NOT_APPLICABLE = "NOT_APPLICABLE",
}

export const TASK_STATUSES = Object.values(HypeOrbitTaskStatusV99) as [
  HypeOrbitTaskStatusV99,
  ...HypeOrbitTaskStatusV99[],
];

export const LIFECYCLES = [
  "ATANDI",
  "CALISIYOR",
  "INCELEMEDE",
  "REVIZYON",
  "TAMAMLANDI",
  "HATA",
  "ENGELLENDI",
  "IPTAL",
] as const;
export type Lifecycle = (typeof LIFECYCLES)[number];

export const PRIORITIES = ["DUSUK", "NORMAL", "YUKSEK", "KRITIK"] as const;

export const UNIT_CODES = ["BIRIM-01", "BIRIM-02", "BIRIM-03", "BIRIM-04", "BIRIM-05"] as const;
export type UnitCode = (typeof UNIT_CODES)[number];

export const ACTORS = ["OZKAN", "HERMES", ...UNIT_CODES] as const;
export type Actor = (typeof ACTORS)[number];

export const UNIT_META: Record<
  UnitCode,
  { name: string; short: string; cluster: string; notebook: string; color: string; clusterNo: string }
> = {
  "BIRIM-01": {
    name: "Dijital İçerik, Medya ve Marka Stüdyosu",
    short: "İçerik · Medya · Marka",
    cluster: "01_KUME_ICERIK_MEDYA_MARKA",
    notebook: "01_Icerik_Medya_Marka_Haftalik_Not.md",
    color: "#ff5ea8",
    clusterNo: "01",
  },
  "BIRIM-02": {
    name: "Web, SEO ve SaaS Mühendislik Merkezi",
    short: "Web · SEO · SaaS",
    cluster: "02_KUME_WEB_SEO_SAAS",
    notebook: "02_Web_SEO_SaaS_Haftalik_Not.md",
    color: "#35d4ff",
    clusterNo: "02",
  },
  "BIRIM-03": {
    name: "Ticaret, Pazarlama ve Büyüme Operasyonları",
    short: "Ticaret · Pazarlama · Büyüme",
    cluster: "03_KUME_TICARET_PAZARLAMA_BUYUME",
    notebook: "03_Ticaret_Pazarlama_Buyume_Haftalik_Not.md",
    color: "#ffb02e",
    clusterNo: "03",
  },
  "BIRIM-04": {
    name: "Yerel AI Altyapısı ve GPU Üretim Üssü",
    short: "Yerel AI · GPU",
    cluster: "04_KUME_YEREL_AI_GPU",
    notebook: "04_Yerel_AI_GPU_Haftalik_Not.md",
    color: "#7dff7a",
    clusterNo: "04",
  },
  "BIRIM-05": {
    name: "Güvenlik, Teknik Operasyon ve Sentinel",
    short: "Güvenlik · Sentinel",
    cluster: "05_KUME_GUVENLIK_TEKNIK_SENTINEL",
    notebook: "05_Guvenlik_Teknik_Sentinel_Haftalik_Not.md",
    color: "#a98bff",
    clusterNo: "05",
  },
};

export const A2_CATEGORIES = {
  DIS_YAYIN: "Dış yayın",
  ILK_MUSTERI_ILETISIMI: "İlk müşteri iletişimi",
  ODEME_SATIN_ALMA: "Ödeme / satın alma / finansal taahhüt",
  VERI_SILME: "Geri dönüşü zor veri silme",
  URETIM_DEPLOY: "Üretim deploy",
  YENI_IZIN: "Yeni izin / yetki",
  GUVENLIK_POLITIKASI: "Güvenlik politikası değişikliği",
  MODEL_SAGLAYICI_DEGISIKLIGI: "Hassas model / sağlayıcı değişikliği",
} as const;
export type A2Category = keyof typeof A2_CATEGORIES;
export const A2_KEYS = Object.keys(A2_CATEGORIES) as [A2Category, ...A2Category[]];

export const HANDOVER_FIELDS = [
  "taskId",
  "unitId",
  "description",
  "workDone",
  "filesProduced",
  "sourcesUsed",
  "testResults",
  "acceptanceStatus",
  "knownIssues",
  "uncertainties",
  "requiredApprovals",
  "nextStep",
] as const;

export const NOTEBOOK_STATES = [
  "ACIK",
  "CUMA_TOPLANTIYA_HAZIR",
  "HERMES_ONAYI_BEKLIYOR",
  "OZKAN_ONAYI_BEKLIYOR",
  "VAULTA_ISLENDI",
  "SIFIRLANDI",
] as const;

/* ------------------------------------------------------------------ */
/* Turkce ASCII isim kurali: g/u/o/i/s/c, bas-son - _ temizligi,        */
/* cift _ -> tek _, en fazla 80 karakter.                               */
/* ------------------------------------------------------------------ */

const TR_MAP: Record<string, string> = {
  ç: "c", Ç: "C", ğ: "g", Ğ: "G", ı: "i", İ: "I", ö: "o", Ö: "O", ş: "s", Ş: "S", ü: "u", Ü: "U",
};

export function asciiName(input: string, max = 80): string {
  const mapped = input.replace(/[çÇğĞıİöÖşŞüÜ]/g, (c) => TR_MAP[c] ?? c);
  let out = mapped
    .replace(/[^A-Za-z0-9_.-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[-_]+|[-_]+$/g, "");
  if (out.length > max) out = out.slice(0, max).replace(/^[-_]+|[-_]+$/g, "");
  return out;
}

export function isValidAsciiName(name: string): boolean {
  return name.length > 0 && name.length <= 80 && asciiName(name) === name;
}

/* ------------------------------------------------------------------ */
/* Gizli bilgi tespiti ve maskeleme (.env / token / anahtar)            */
/* ------------------------------------------------------------------ */

const SECRET_PATTERNS: RegExp[] = [
  /(api[_-]?key|secret|token|passw(or)?d|authorization)\s*[:=]\s*["']?[A-Za-z0-9_\-./+=]{8,}/i,
  /\bsk-[A-Za-z0-9_-]{16,}/,
  /\bghp_[A-Za-z0-9]{20,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /^\s*(DATABASE_URL|[A-Z][A-Z0-9_]{2,}_(KEY|SECRET|TOKEN|PASSWORD))\s*=\s*\S+/m,
  /postgres(ql)?:\/\/[^\s:]+:[^\s@]+@/i,
];

export function containsSecret(text: string): boolean {
  return SECRET_PATTERNS.some((re) => re.test(text));
}

const SECRET_KEYS = /(token|secret|password|passwd|api[_-]?key|authorization|cookie)/i;

export function redact<T>(value: T): T {
  if (typeof value === "string") {
    let s: string = value;
    for (const re of SECRET_PATTERNS) {
      s = s.replace(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"), "[REDACTED]");
    }
    return s as unknown as T;
  }
  if (Array.isArray(value)) return value.map((v) => redact(v)) as unknown as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SECRET_KEYS.test(k) ? "[REDACTED]" : redact(v);
    }
    return out as T;
  }
  return value;
}

/** Mail / telefon / web sitesi (GitHub repo linki haric) tespiti. */
export function containsContactInfo(text: string): boolean {
  const email = /[\w.+-]+@[\w-]+\.[\w.-]+/;
  const phone = /(\+90|\b0)\s?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/;
  const urls = text.match(/https?:\/\/[^\s)\]]+/gi) ?? [];
  const badUrl = urls.some((u) => !/^https?:\/\/(www\.)?github\.com\//i.test(u));
  return email.test(text) || phone.test(text) || badUrl;
}

export function weekRangeLabel(d = new Date()): { monday: string; friday: string } {
  const day = (d.getDay() + 6) % 7; // pazartesi = 0
  const mon = new Date(d);
  mon.setDate(d.getDate() - day);
  const fri = new Date(mon);
  fri.setDate(mon.getDate() + 4);
  const f = (x: Date) => x.toISOString().slice(0, 10);
  return { monday: f(mon), friday: f(fri) };
}

export function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
}
