import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const hoOrders = pgTable("ho_orders", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  unit: text("unit").notNull(),
  kind: text("kind").notNull(), // general | media | gpu
  status: text("status").notNull(),
  bypassDraft: boolean("bypass_draft").notNull().default(false),
  source: text("source").notNull().default("dashboard"),
  lowConfidence: boolean("low_confidence").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const hoJobs = pgTable("ho_jobs", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  orderId: integer("order_id").notNull(),
  stage: text("stage").notNull(), // GPU | DRAFT_LOWRES | FINAL_HIGHRES
  status: text("status").notNull(),
  released: boolean("released").notNull().default(false),
  halted: boolean("halted").notNull().default(false),
  lockId: integer("lock_id"),
  paramLockHash: text("param_lock_hash"),
  resolution: text("resolution"),
  outputPath: text("output_path"),
  outputSha256: text("output_sha256"),
  failReason: text("fail_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const hoParamLocks = pgTable("ho_param_locks", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  params: jsonb("params").notNull(),
  hash: text("hash").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const hoApprovals = pgTable("ho_approvals", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id"),
  jobId: integer("job_id"),
  kind: text("kind").notNull(), // OUTPUT | HIGHRES_PROMOTION | VAULT | SKILL | OPENCODE_PROMOTION
  status: text("status").notNull().default("PENDING"),
  title: text("title").notNull(),
  payload: jsonb("payload").notNull().default({}),
  decision: text("decision"),
  decidedBy: text("decided_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  decidedAt: timestamp("decided_at"),
});

export const hoAudit = pgTable("ho_audit", {
  seq: serial("seq").primaryKey(),
  ts: text("ts").notNull(),
  actor: text("actor").notNull(),
  action: text("action").notNull(),
  detail: jsonb("detail").notNull().default({}),
  prevHash: text("prev_hash").notNull(),
  hash: text("hash").notNull(),
});

export const hoQuarantine = pgTable("ho_quarantine", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(),
  filename: text("filename").notNull(),
  sha256: text("sha256").notNull(),
  verdict: text("verdict").notNull(),
  findings: jsonb("findings").notNull().default([]),
  path: text("path").notNull(),
  status: text("status").notNull().default("QUARANTINED"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const hoGamer = pgTable("ho_gamer", {
  id: integer("id").primaryKey(),
  online: boolean("online").notNull().default(false),
  mode: text("mode").notNull().default("manual_release"),
  lastHeartbeat: timestamp("last_heartbeat"),
  info: jsonb("info").notNull().default({}),
});

export const hoKv = pgTable("ho_kv", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const hoNotes = pgTable("ho_notes", {
  id: serial("id").primaryKey(),
  week: text("week").notNull(),
  unit: text("unit").notNull(),
  tag: text("tag").notNull(), // NOT | VAULT_ADAY | SKILL_ADAY
  title: text("title").notNull(),
  content: text("content").notNull(),
  status: text("status").notNull().default("OPEN"),
  path: text("path"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const hoTickets = pgTable("ho_tickets", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  kind: text("kind").notNull(), // FAULT | NEW_MODULE
  title: text("title").notNull(),
  status: text("status").notNull(),
  proofPath: text("proof_path"),
  proofSha256: text("proof_sha256"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const hoSimRuns = pgTable("ho_sim_runs", {
  id: serial("id").primaryKey(),
  results: jsonb("results").notNull(),
  allPass: boolean("all_pass").notNull(),
  reportPath: text("report_path"),
  reportSha256: text("report_sha256"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
