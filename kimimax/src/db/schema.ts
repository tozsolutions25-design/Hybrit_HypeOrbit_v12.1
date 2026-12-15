import {
  pgTable,
  serial,
  text,
  timestamp,
  jsonb,
  integer,
  boolean,
} from "drizzle-orm/pg-core";

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  ref: text("ref").notNull().unique(),
  title: text("title").notNull(),
  body: text("body"),
  kind: text("kind").notNull().default("TASK"), // TASK | MEDIA
  unit: text("unit"), // BIRIM-01 .. BIRIM-06
  status: text("status").notNull().default("QUEUED"),
  source: text("source").notNull().default("DASHBOARD"),
  params: jsonb("params").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const approvals = pgTable("approvals", {
  id: serial("id").primaryKey(),
  ref: text("ref").notNull().unique(),
  taskId: integer("task_id"),
  jobRef: text("job_ref"),
  type: text("type").notNull(), // TASK_PUBLISH | HIGHRES_PROMOTION | VAULT_ENTRY | SKILL_ENTRY
  title: text("title").notNull(),
  status: text("status").notNull().default("WAITING"), // WAITING | APPROVED | REVISED | REJECTED
  payload: jsonb("payload").$type<Record<string, unknown>>().default({}),
  previewPath: text("preview_path"),
  lockHash: text("lock_hash"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  decisionNote: text("decision_note"),
});

export const queueJobs = pgTable("queue_jobs", {
  id: serial("id").primaryKey(),
  ref: text("ref").notNull().unique(),
  taskId: integer("task_id"),
  title: text("title").notNull(),
  stage: text("stage").notNull().default("QUEUED"),
  // QUEUED | CLAIMED | DRAFT_LOWRES | WAITING_APPROVAL | FINAL_HIGHRES | DONE | BLOCKED | CANCELLED
  mode: text("mode").notNull().default("auto_pull"), // auto_pull | manual_release
  params: jsonb("params").$type<Record<string, unknown>>().default({}),
  lockHash: text("lock_hash"),
  draftHash: text("draft_hash"),
  finalHash: text("final_hash"),
  draftPath: text("draft_path"),
  finalPath: text("final_path"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const auditEvents = pgTable("audit_events", {
  id: serial("id").primaryKey(),
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
  runId: text("run_id"),
  actor: text("actor").notNull(),
  action: text("action").notNull(),
  target: text("target").notNull(),
  detail: text("detail"),
  prev: text("prev").notNull(),
  sha: text("sha").notNull(),
});

export const quarantineItems = pgTable("quarantine_items", {
  id: serial("id").primaryKey(),
  ref: text("ref").notNull().unique(),
  filename: text("filename").notNull(),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("QUARANTINED"),
  excerpt: text("excerpt"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const testRuns = pgTable("test_runs", {
  id: serial("id").primaryKey(),
  runId: text("run_id").notNull(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  status: text("status").notNull(), // PASS | FAIL
  durationMs: integer("duration_ms").notNull().default(0),
  detail: jsonb("detail").$type<string[]>().default([]),
  sha: text("sha"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const kv = pgTable("kv", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
