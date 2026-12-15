import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const created = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();

/** BIRIM-01..05 + HERMES + OZKAN. OPENCODE bilerek yoktur (sistem disi arac). */
export const agents = pgTable("agents", {
  code: text("code").primaryKey(),
  name: text("name").notNull(),
  kind: text("kind").notNull(), // HUMAN | CEO | UNIT
  authority: text("authority").notNull(), // A0 | A1 | A2
  cluster: text("cluster"),
  notebook: text("notebook"),
  color: text("color").notNull(),
  mission: text("mission").notNull(),
  forbidden: jsonb("forbidden").$type<string[]>().notNull().default([]),
  kpis: jsonb("kpis").$type<string[]>().notNull().default([]),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  unitCode: text("unit_code").notNull(),
  priority: text("priority").notNull().default("NORMAL"), // DUSUK | NORMAL | YUKSEK | KRITIK
  // ATANDI | CALISIYOR | INCELEMEDE | REVIZYON | TAMAMLANDI | HATA | ENGELLENDI | IPTAL
  lifecycle: text("lifecycle").notNull().default("ATANDI"),
  // HypeOrbitTaskStatusV99 (teslim durumu) - teslimden once null olabilir
  status: text("status"),
  a2Category: text("a2_category"),
  dependsOn: jsonb("depends_on").$type<string[]>().notNull().default([]),
  acceptance: jsonb("acceptance").$type<string[]>().notNull().default([]),
  handover: jsonb("handover").$type<Record<string, unknown> | null>(),
  attempts: integer("attempts").notNull().default(0),
  maxAttempts: integer("max_attempts").notNull().default(3),
  createdBy: text("created_by").notNull(),
  createdAt: created(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const approvals = pgTable("approvals", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  taskId: integer("task_id"),
  category: text("category").notNull(),
  summary: text("summary").notNull(),
  evidence: jsonb("evidence").$type<Record<string, unknown>>().notNull().default({}),
  state: text("state").notNull().default("BEKLIYOR"), // BEKLIYOR | ONAY | RED
  requestedBy: text("requested_by").notNull(),
  decidedBy: text("decided_by"),
  note: text("note"),
  createdAt: created(),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
});

export const auditEvents = pgTable("audit_events", {
  id: serial("id").primaryKey(),
  createdAt: created(),
  actor: text("actor").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  level: text("level").notNull().default("INFO"), // INFO | WARN | ERROR | SECURITY
  detail: jsonb("detail").$type<Record<string, unknown>>().notNull().default({}),
});

export const notebooks = pgTable("notebooks", {
  id: serial("id").primaryKey(),
  unitCode: text("unit_code").notNull(),
  week: integer("week").notNull(),
  state: text("state").notNull().default("ACIK"),
  content: text("content").notNull().default(""),
  archived: boolean("archived").notNull().default(false),
  createdAt: created(),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
});

export const vaultCandidates = pgTable("vault_candidates", {
  id: serial("id").primaryKey(),
  notebookId: integer("notebook_id").notNull(),
  unitCode: text("unit_code").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  lesson: text("lesson").notNull().default(""),
  example: text("example").notNull().default(""),
  evidence: text("evidence").notNull().default(""),
  proposal: text("proposal").notNull().default("VAULT"), // VAULT | SKILL | ORTAK | KALMASIN
  links: jsonb("links").$type<string[]>().notNull().default([]),
  hermesPreApproved: boolean("hermes_pre_approved").notNull().default(false),
  // BEKLIYOR | ONAY_VAULT | ONAY_SKILL | ONAY_ORTAK_VAULT | RED | OPENCODE_GEREKIYOR
  decision: text("decision").notNull().default("BEKLIYOR"),
  state: text("state").notNull().default("ADAY"), // ADAY | ELENDI | VAULTA_ISLENDI
  techCheck: jsonb("tech_check").$type<Record<string, unknown> | null>(),
  haltFlag: boolean("halt_flag").notNull().default(false),
  createdAt: created(),
});

export const vaultItems = pgTable("vault_items", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(), // VAULT | SKILL
  title: text("title").notNull(),
  fileStem: text("file_stem").notNull(),
  unitCode: text("unit_code").notNull(),
  path: text("path").notNull(),
  content: text("content").notNull(),
  links: jsonb("links").$type<string[]>().notNull().default([]),
  candidateId: integer("candidate_id"),
  sourceNote: text("source_note").notNull(),
  createdAt: created(),
});

export const systemState = pgTable("system_state", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  segment: text("segment").notNull().default(""),
  status: text("status").notNull().default("ADAY"), // ADAY | AKTIF | TAMAMLANDI | PASIF
  notes: text("notes").notNull().default(""),
  externalContact: text("external_contact").notNull().default("YOK"), // YOK | A2_BEKLIYOR | ONAYLI | RED
  createdAt: created(),
});

export const intakeRequests = pgTable("intake_requests", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  customerId: integer("customer_id"),
  title: text("title").notNull(),
  brief: text("brief").notNull().default(""),
  state: text("state").notNull().default("YENI"), // YENI | INCELEMEDE | TEKLIF | ONAY_BEKLIYOR | AKTIF | TAMAMLANDI | RED
  createdAt: created(),
});

export const deliverables = pgTable("deliverables", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull(),
  intakeId: integer("intake_id"),
  title: text("title").notNull(),
  evidence: jsonb("evidence").$type<Array<{ kind: string; ref: string }>>().notNull().default([]),
  state: text("state").notNull().default("KAYITLI"),
  recordedBy: text("recorded_by").notNull(),
  createdAt: created(),
});

export const mediaBriefs = pgTable("media_briefs", {
  id: serial("id").primaryKey(),
  unitCode: text("unit_code").notNull(),
  kind: text("kind").notNull(), // ICERIK | MARKA | KAMPANYA | RENDER
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  status: text("status").notNull().default("TASLAK"),
  createdAt: created(),
});

export const releases = pgTable("releases", {
  id: serial("id").primaryKey(),
  project: text("project").notNull(),
  version: text("version").notNull(),
  targetEnv: text("target_env").notNull().default("TEST"), // TEST | URETIM
  checklist: jsonb("checklist").$type<Array<{ item: string; done: boolean }>>().notNull().default([]),
  status: text("status").notNull().default("HAZIR"), // HAZIR | ONAY_BEKLIYOR | YAYINDA
  approvalCode: text("approval_code"),
  createdAt: created(),
});

export const gpuJobs = pgTable("gpu_jobs", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(), // LLM | GORSEL | SES | RENDER | MONTAJ
  title: text("title").notNull(),
  briefRef: text("brief_ref"),
  params: jsonb("params").$type<Record<string, unknown>>().notNull().default({}),
  status: text("status").notNull().default("KUYRUKTA"), // KUYRUKTA | ONAY_BEKLIYOR | CALISIYOR | TAMAM | HATA
  requestedBy: text("requested_by").notNull(),
  createdAt: created(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const backups = pgTable("backups", {
  id: serial("id").primaryKey(),
  target: text("target").notNull(),
  bakPath: text("bak_path").notNull(),
  sha256: text("sha256").notNull(),
  verified: boolean("verified").notNull().default(false),
  reason: text("reason").notNull().default(""),
  createdBy: text("created_by").notNull(),
  createdAt: created(),
});

export const incidents = pgTable("incidents", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  taskId: integer("task_id"),
  rootCause: text("root_cause"),
  attempts: integer("attempts").notNull().default(0),
  attemptLog: jsonb("attempt_log").$type<Array<{ at: string; note: string }>>().notNull().default([]),
  state: text("state").notNull().default("ACIK"), // ACIK | KAPALI | DURDURULDU | GUVENLIK_DUR
  createdAt: created(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sentinelHalts = pgTable("sentinel_halts", {
  id: serial("id").primaryKey(),
  scope: text("scope").notNull(), // task | service | access
  taskId: integer("task_id"),
  target: text("target").notNull().default(""),
  reason: text("reason").notNull(),
  severity: text("severity").notNull().default("RUTIN"), // RUTIN | GUVENLIK
  active: boolean("active").notNull().default(true),
  createdBy: text("created_by").notNull(),
  releasedBy: text("released_by"),
  createdAt: created(),
  releasedAt: timestamp("released_at", { withTimezone: true }),
});
