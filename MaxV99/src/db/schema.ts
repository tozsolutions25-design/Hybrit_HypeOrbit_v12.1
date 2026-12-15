import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ */
/* BIRIM (UNIT) — BIRIM-01 .. BIRIM-05                                 */
/* ------------------------------------------------------------------ */
export const units = pgTable("units", {
  id: text("id").primaryKey(), // "BIRIM-01"
  name: text("name").notNull(),
  cluster: text("cluster").notNull(), // 01_KUME_...
  notebook: text("notebook").notNull(),
  color: text("color").notNull(), // hex
  authority: text("authority").notNull(), // A0 / A0 + SENTINEL
  purpose: text("purpose").notNull(),
  scope: jsonb("scope").$type<string[]>().notNull().default([]),
  outOfScope: jsonb("out_of_scope").$type<string[]>().notNull().default([]),
  outputs: jsonb("outputs").$type<string[]>().notNull().default([]),
  acceptance: jsonb("acceptance").$type<string[]>().notNull().default([]),
  metrics: jsonb("metrics").$type<string[]>().notNull().default([]),
  relations: jsonb("relations").$type<{ unit: string; note: string }[]>()
    .notNull()
    .default([]),
  status: text("status").notNull().default("ONLINE"), // ONLINE / DEGRADED / OFFLINE
  station: text("station").notNull().default("KOMUTA-MERKEZI"),
});

/* ------------------------------------------------------------------ */
/* GOREV (TASK)                                                        */
/* ------------------------------------------------------------------ */
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // V99-T-001
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  unitId: text("unit_id")
    .notNull()
    .references(() => units.id),
  createdBy: text("created_by").notNull().default("HERMES"),
  stage: text("stage").notNull().default("KUYRUK"), // KUYRUK..KAPANDI
  status: text("status").notNull().default("PENDING_APPROVAL"), // HypeOrbitTaskStatusV99
  priority: text("priority").notNull().default("NORMAL"), // KRITIK / YUKSEK / NORMAL / DUSUK
  requiresA2: boolean("requires_a2").notNull().default(false),
  dependencies: jsonb("dependencies").$type<string[]>().notNull().default([]),
  acceptance: jsonb("acceptance").$type<string[]>().notNull().default([]),
  delivery: jsonb("delivery").$type<Record<string, string>>()
    .notNull()
    .default({}), // 12 maddelik teslim bilgisi
  attempts: integer("attempts").notNull().default(0),
  dueAt: timestamp("due_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* ONAY KAPISI (A2 / BROKER)                                          */
/* ------------------------------------------------------------------ */
export const approvals = pgTable("approvals", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // V99-A2-001
  taskId: integer("task_id"),
  category: text("category").notNull(), // DIS_YAYIN, ODEME, DEPLOY ...
  title: text("title").notNull(),
  detail: text("detail").notNull().default(""),
  requester: text("requester").notNull().default("HERMES"),
  gate: text("gate").notNull().default("OZKAN_FINAL"), // HERMES_ON_ONAY / OZKAN_FINAL / BIRIM05_TEKNIK
  state: text("state").notNull().default("BEKLIYOR"), // BEKLIYOR / ONAYLANDI / RED / DURDURULDU
  risk: text("risk").notNull().default("ORTA"),
  decidedBy: text("decided_by"),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* DENETIM / AKTIVITE                                                 */
/* ------------------------------------------------------------------ */
export const activityEvents = pgTable("activity_events", {
  id: serial("id").primaryKey(),
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
  actor: text("actor").notNull(),
  unitId: text("unit_id"),
  kind: text("kind").notNull(), // GOREV / ONAY / VAULT / SENTINEL / SISTEM / HAFTALIK
  level: text("level").notNull().default("INFO"), // INFO / WARN / CRITICAL
  message: text("message").notNull(),
  ref: text("ref"),
});
