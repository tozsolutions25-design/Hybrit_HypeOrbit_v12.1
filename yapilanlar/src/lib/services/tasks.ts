import { z } from "zod";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  approvals,
  auditEvents,
  customers,
  gpuJobs,
  incidents,
  releases,
  sentinelHalts,
  tasks,
} from "@/db/schema";
import { audit } from "@/lib/audit";
import { fail, parse, requireRole } from "@/lib/api";
import {
  A2_CATEGORIES,
  A2_KEYS,
  HANDOVER_FIELDS,
  HypeOrbitTaskStatusV99 as S,
  PRIORITIES,
  TASK_STATUSES,
  UNIT_CODES,
  type Actor,
} from "@/lib/v99";

type Task = typeof tasks.$inferSelect;
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export const createTaskSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(4000).default(""),
  unitCode: z.enum(UNIT_CODES),
  priority: z.enum(PRIORITIES).default("NORMAL"),
  a2Category: z.enum(A2_KEYS).optional(),
  dependsOn: z.array(z.string()).default([]),
  acceptance: z.array(z.string().min(1)).min(1, "En az 1 kabul kriteri gerekli"),
});

export const handoverSchema = z
  .object({
    deliveryStatus: z.enum(TASK_STATUSES),
    description: z.string().min(1),
    workDone: z.string().min(3),
    filesProduced: z.array(z.string()).default([]),
    sourcesUsed: z.array(z.string()).default([]),
    testResults: z.string().default(""),
    acceptanceStatus: z.string().min(1),
    knownIssues: z.string().default("Yok"),
    uncertainties: z.string().default("Yok"),
    requiredApprovals: z.array(z.string()).default([]),
    nextStep: z.string().min(1),
  })
  .refine((h) => h.filesProduced.length > 0 || h.testResults.trim().length > 0 || h.sourcesUsed.length > 0, {
    message: "Kanitsiz teslim kabul edilmez: dosya, kaynak veya test sonucu gerekli",
  });

const eventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("START") }),
  z.object({ type: z.literal("HANDOVER"), handover: handoverSchema }),
  z.object({
    type: z.literal("REVIEW"),
    verdict: z.enum(["PASS", "REVISION_REQUIRED", "FAIL"]),
    note: z.string().default(""),
  }),
  z.object({ type: z.literal("FAIL"), reason: z.string().min(3) }),
  z.object({ type: z.literal("CANCEL"), reason: z.string().min(3) }),
]);

const reassignSchema = z.object({
  unitCode: z.enum(UNIT_CODES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  note: z.string().min(3),
});

async function nextCode(tx: Tx, table: "tasks" | "approvals" | "incidents" | "intake", prefix: string) {
  const t = { tasks: "tasks", approvals: "approvals", incidents: "incidents", intake: "intake_requests" }[table];
  const r = await tx.execute(sql.raw(`select coalesce(max(id),0)+1 as n from ${t}`));
  const n = Number((r.rows[0] as { n: number | string }).n);
  return `${prefix}-${String(n).padStart(4, "0")}`;
}
export { nextCode };

async function loadTask(tx: Tx | typeof db, ref: string): Promise<Task> {
  const isNum = /^\d+$/.test(ref);
  const [t] = await tx.select().from(tasks).where(isNum ? eq(tasks.id, Number(ref)) : eq(tasks.code, ref));
  if (!t) fail(404, "TASK_NOT_FOUND", `Görev bulunamadı: ${ref}`);
  return t;
}

async function activeHalts(tx: Tx | typeof db, taskId: number) {
  return tx.select().from(sentinelHalts).where(and(eq(sentinelHalts.taskId, taskId), eq(sentinelHalts.active, true)));
}

/* ------------------------------ createTask ------------------------------ */

export async function createTask(actor: Actor, body: unknown) {
  requireRole(actor, ["HERMES", "OZKAN"], "Görev oluşturma");
  const input = parse(createTaskSchema, body);
  return db.transaction(async (tx) => {
    if (input.dependsOn.length) {
      const found = await tx.select({ code: tasks.code }).from(tasks).where(inArray(tasks.code, input.dependsOn));
      const missing = input.dependsOn.filter((c) => !found.some((f) => f.code === c));
      if (missing.length) fail(422, "DEPENDENCY_NOT_FOUND", "Bağımlı görev bulunamadı", { missing });
    }
    const code = await nextCode(tx, "tasks", "T-V99");
    const [t] = await tx
      .insert(tasks)
      .values({
        code,
        title: input.title,
        description: input.description,
        unitCode: input.unitCode,
        priority: input.priority,
        a2Category: input.a2Category ?? null,
        dependsOn: input.dependsOn,
        acceptance: input.acceptance,
        status: input.a2Category ? S.PENDING_APPROVAL : null,
        createdBy: actor,
      })
      .returning();
    let approvalCode: string | null = null;
    if (input.a2Category) {
      const a = await insertApproval(tx, actor, {
        taskId: t.id,
        category: input.a2Category,
        summary: `${t.code}: ${t.title}`,
        evidence: { autoCreated: true },
      });
      approvalCode = a.code;
    }
    await audit(tx, {
      actor,
      action: "TASK_CREATED",
      entityType: "task",
      entityId: t.code,
      detail: { unitCode: t.unitCode, priority: t.priority, a2Category: t.a2Category, approvalCode },
    });
    return { task: t, approvalCode };
  });
}

/* ---------------------------- getTask / listTasks ---------------------------- */

export async function getTaskDetail(ref: string) {
  const t = await loadTask(db, ref);
  const [deps, apps, halts, events] = await Promise.all([
    t.dependsOn.length
      ? db
          .select({ code: tasks.code, title: tasks.title, lifecycle: tasks.lifecycle, status: tasks.status })
          .from(tasks)
          .where(inArray(tasks.code, t.dependsOn))
      : Promise.resolve([]),
    db.select().from(approvals).where(eq(approvals.taskId, t.id)).orderBy(desc(approvals.id)),
    activeHalts(db, t.id),
    db
      .select()
      .from(auditEvents)
      .where(and(eq(auditEvents.entityType, "task"), eq(auditEvents.entityId, t.code)))
      .orderBy(desc(auditEvents.id))
      .limit(50),
  ]);
  return {
    task: t,
    dependencies: deps,
    approvals: apps,
    activeHalts: halts,
    handoverFields: HANDOVER_FIELDS,
    history: events,
  };
}

export async function listTasks(filter: { unit?: string; lifecycle?: string; status?: string } = {}) {
  const conds = [];
  if (filter.unit) conds.push(eq(tasks.unitCode, filter.unit));
  if (filter.lifecycle) conds.push(eq(tasks.lifecycle, filter.lifecycle));
  if (filter.status) conds.push(eq(tasks.status, filter.status));
  return db
    .select()
    .from(tasks)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(tasks.updatedAt));
}

/* -------------------------------- reassign -------------------------------- */

export async function reassignTask(actor: Actor, ref: string, body: unknown) {
  requireRole(actor, ["HERMES", "OZKAN"], "Yeniden atama");
  const input = parse(reassignSchema, body);
  if (!input.unitCode && !input.priority) fail(422, "NOTHING_TO_CHANGE", "unitCode veya priority gerekli");
  return db.transaction(async (tx) => {
    const t = await loadTask(tx, ref);
    if (["TAMAMLANDI", "IPTAL"].includes(t.lifecycle)) fail(409, "TASK_FINAL", "Kapanmış görev yeniden atanamaz");
    const [u] = await tx
      .update(tasks)
      .set({
        unitCode: input.unitCode ?? t.unitCode,
        priority: input.priority ?? t.priority,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, t.id))
      .returning();
    await audit(tx, {
      actor,
      action: "TASK_REASSIGNED",
      entityType: "task",
      entityId: t.code,
      detail: { from: { unit: t.unitCode, priority: t.priority }, to: { unit: u.unitCode, priority: u.priority }, note: input.note },
    });
    return u;
  });
}

/* ------------------------------ state machine ------------------------------ */

export async function taskEvent(actor: Actor, ref: string, body: unknown) {
  const ev = parse(eventSchema, body);
  return db.transaction(async (tx) => {
    const t = await loadTask(tx, ref);
    const isOwner = actor === t.unitCode || actor === "HERMES";
    const set = (v: Partial<typeof tasks.$inferInsert>) =>
      tx
        .update(tasks)
        .set({ ...v, updatedAt: new Date() })
        .where(eq(tasks.id, t.id))
        .returning()
        .then((r) => r[0]);
    const log = (action: string, detail: Record<string, unknown> = {}, level: "INFO" | "WARN" | "ERROR" = "INFO") =>
      audit(tx, { actor, action, entityType: "task", entityId: t.code, level, detail });

    switch (ev.type) {
      case "START": {
        if (!isOwner) requireRole(actor, [t.unitCode as Actor, "HERMES"], "Göreve başlama");
        if (!["ATANDI", "REVIZYON"].includes(t.lifecycle))
          fail(409, "INVALID_TRANSITION", `${t.lifecycle} durumundan başlatılamaz`);
        if ((await activeHalts(tx, t.id)).length) fail(409, "SENTINEL_HALT", "BIRIM-05 DUR sinyali aktif; HERMES onayı olmadan devam edilemez");
        if (t.dependsOn.length) {
          const deps = await tx.select().from(tasks).where(inArray(tasks.code, t.dependsOn));
          const open = deps.filter((d) => d.lifecycle !== "TAMAMLANDI").map((d) => d.code);
          if (open.length) fail(409, "BLOCKED_BY_DEPENDENCY", "Bağımlı görevler tamamlanmadı", { open });
        }
        const u = await set({ lifecycle: "CALISIYOR", startedAt: t.startedAt ?? new Date() });
        await log("TASK_STARTED");
        return u;
      }
      case "HANDOVER": {
        if (!isOwner) requireRole(actor, [t.unitCode as Actor, "HERMES"], "Teslim");
        if (t.lifecycle !== "CALISIYOR") fail(409, "INVALID_TRANSITION", "Yalnızca CALISIYOR durumunda teslim edilebilir");
        const h = ev.handover;
        const handover = { taskId: t.code, unitId: t.unitCode, ...h };
        if (h.deliveryStatus === S.FAIL) return failTask(tx, t, actor, h.knownIssues || "Birim FAIL bildirdi", handover);
        if (h.deliveryStatus === S.BLOCKED) {
          const u = await set({ lifecycle: "ENGELLENDI", status: S.BLOCKED, handover });
          await log("TASK_BLOCKED_BY_UNIT", { knownIssues: h.knownIssues }, "WARN");
          return u;
        }
        let status: string = h.deliveryStatus;
        if (t.a2Category) {
          const [ap] = await tx.select().from(approvals).where(and(eq(approvals.taskId, t.id), eq(approvals.category, t.a2Category))).orderBy(desc(approvals.id)).limit(1);
          if (!ap || ap.state !== "ONAY") status = S.PENDING_APPROVAL;
        }
        const u = await set({ lifecycle: "INCELEMEDE", status, handover });
        await log("TASK_HANDOVER", { deliveryStatus: h.deliveryStatus, effectiveStatus: status });
        return u;
      }
      case "REVIEW": {
        requireRole(actor, ["HERMES"], "Teslim incelemesi");
        if (t.lifecycle !== "INCELEMEDE") fail(409, "INVALID_TRANSITION", "Yalnızca INCELEMEDE durumundaki görev incelenebilir");
        if (ev.verdict === "REVISION_REQUIRED") {
          const u = await set({ lifecycle: "REVIZYON", status: S.REVISION_REQUIRED });
          await log("TASK_REVISION_REQUIRED", { note: ev.note }, "WARN");
          return u;
        }
        if (ev.verdict === "FAIL") return failTask(tx, t, actor, ev.note || "HERMES incelemesi: FAIL", t.handover ?? null);
        // PASS: Broker kapilari
        if ((await activeHalts(tx, t.id)).length) fail(409, "SENTINEL_HALT", "Aktif DUR sinyali varken PASS verilemez");
        if (t.a2Category) {
          const [ap] = await tx.select().from(approvals).where(and(eq(approvals.taskId, t.id), eq(approvals.category, t.a2Category))).orderBy(desc(approvals.id)).limit(1);
          if (!ap || ap.state !== "ONAY")
            fail(409, "A2_REQUIRED", "A2 onayı gelmeden görev tamamlanmış kabul edilemez", { category: t.a2Category });
        }
        if (!t.handover) fail(409, "NO_EVIDENCE", "12 maddelik teslim bilgisi yok");
        const u = await set({ lifecycle: "TAMAMLANDI", status: S.PASS, completedAt: new Date() });
        await log("TASK_PASSED", { note: ev.note });
        return u;
      }
      case "FAIL": {
        if (!isOwner) requireRole(actor, [t.unitCode as Actor, "HERMES"], "Hata bildirimi");
        if (!["CALISIYOR", "INCELEMEDE"].includes(t.lifecycle)) fail(409, "INVALID_TRANSITION", "Bu durumda FAIL bildirilemez");
        return failTask(tx, t, actor, ev.reason, t.handover ?? null);
      }
      case "CANCEL": {
        requireRole(actor, ["OZKAN"], "Görev iptali");
        if (["TAMAMLANDI", "IPTAL"].includes(t.lifecycle)) fail(409, "TASK_FINAL", "Görev zaten kapalı");
        const u = await set({ lifecycle: "IPTAL", status: S.NOT_APPLICABLE });
        await log("TASK_CANCELLED", { reason: ev.reason }, "WARN");
        return u;
      }
    }
  });
}

/** Retry politikasi: maxAttempts (varsayilan 3) dolana kadar ATANDI'ya doner, sonra HATA + ariza kaydi. */
async function failTask(tx: Tx, t: Task, actor: Actor, reason: string, handover: Record<string, unknown> | null) {
  const attempts = t.attempts + 1;
  const exhausted = attempts >= t.maxAttempts;
  const [u] = await tx
    .update(tasks)
    .set({ attempts, status: S.FAIL, lifecycle: exhausted ? "HATA" : "ATANDI", handover, updatedAt: new Date() })
    .where(eq(tasks.id, t.id))
    .returning();
  if (exhausted) {
    const code = await nextCode(tx, "incidents", "INC");
    await tx.insert(incidents).values({
      code,
      title: `${t.code} ${attempts} denemede başarısız`,
      taskId: t.id,
      attempts: 0,
      state: "ACIK",
    });
  }
  await audit(tx, {
    actor,
    action: exhausted ? "TASK_FAILED_FINAL" : "TASK_FAILED_RETRY_SCHEDULED",
    entityType: "task",
    entityId: t.code,
    level: exhausted ? "ERROR" : "WARN",
    detail: { reason, attempts, maxAttempts: t.maxAttempts, fallbackHint: exhausted ? "HERMES birim değiştirerek yeniden atayabilir (reassign)" : undefined },
  });
  return u;
}

/* -------------------------------- approvals -------------------------------- */

const approvalRequestSchema = z.object({
  taskCode: z.string().optional(),
  category: z.enum(A2_KEYS),
  summary: z.string().min(3).max(500),
  evidence: z.record(z.string(), z.unknown()).default({}),
});

export async function insertApproval(
  tx: Tx,
  actor: Actor,
  a: { taskId?: number | null; category: string; summary: string; evidence?: Record<string, unknown> },
) {
  const code = await nextCode(tx, "approvals", "A2");
  const [row] = await tx
    .insert(approvals)
    .values({
      code,
      taskId: a.taskId ?? null,
      category: a.category,
      summary: a.summary,
      evidence: a.evidence ?? {},
      requestedBy: actor,
    })
    .returning();
  await audit(tx, {
    actor,
    action: "A2_REQUESTED",
    entityType: "approval",
    entityId: code,
    detail: { category: a.category, taskId: a.taskId ?? null, summary: a.summary },
  });
  return row;
}

export async function requestApproval(actor: Actor, body: unknown) {
  const input = parse(approvalRequestSchema, body);
  return db.transaction(async (tx) => {
    let taskId: number | null = null;
    if (input.taskCode) {
      const t = await loadTask(tx, input.taskCode);
      taskId = t.id;
      if (!["TAMAMLANDI", "IPTAL"].includes(t.lifecycle)) {
        await tx.update(tasks).set({ status: S.PENDING_APPROVAL, updatedAt: new Date() }).where(eq(tasks.id, t.id));
      }
    }
    return insertApproval(tx, actor, { taskId, category: input.category, summary: input.summary, evidence: input.evidence });
  });
}

const decisionSchema = z.object({ decision: z.enum(["ONAY", "RED"]), note: z.string().max(1000).default("") });

export async function decideApproval(actor: Actor, ref: string, body: unknown) {
  requireRole(actor, ["OZKAN"], "A2 nihai karar");
  const input = parse(decisionSchema, body);
  return db.transaction(async (tx) => {
    const [ap] = await tx.select().from(approvals).where(eq(approvals.code, ref));
    if (!ap) fail(404, "APPROVAL_NOT_FOUND", `Onay talebi bulunamadı: ${ref}`);
    if (ap.state !== "BEKLIYOR") fail(409, "ALREADY_DECIDED", `Talep zaten karara bağlandı: ${ap.state}`);
    const [row] = await tx
      .update(approvals)
      .set({ state: input.decision, decidedBy: actor, note: input.note, decidedAt: new Date() })
      .where(eq(approvals.id, ap.id))
      .returning();
    const ok = input.decision === "ONAY";
    if (ap.taskId) {
      const t = await loadTask(tx, String(ap.taskId));
      if (t.status === S.PENDING_APPROVAL) {
        const declared = (t.handover as { deliveryStatus?: string } | null)?.deliveryStatus;
        if (ok) {
          await tx
            .update(tasks)
            .set({ status: declared && declared !== S.PENDING_APPROVAL ? declared : null, updatedAt: new Date() })
            .where(eq(tasks.id, t.id));
        } else {
          await tx.update(tasks).set({ status: S.BLOCKED, lifecycle: "ENGELLENDI", updatedAt: new Date() }).where(eq(tasks.id, t.id));
        }
      }
    }
    const ev = ap.evidence as { customerId?: number; releaseId?: number; gpuJobId?: number };
    if (ev.customerId)
      await tx.update(customers).set({ externalContact: ok ? "ONAYLI" : "RED" }).where(eq(customers.id, ev.customerId));
    if (ev.releaseId)
      await tx.update(releases).set({ status: ok ? "HAZIR" : "REDDEDILDI" }).where(eq(releases.id, ev.releaseId));
    if (ev.gpuJobId)
      await tx.update(gpuJobs).set({ status: ok ? "KUYRUKTA" : "HATA", updatedAt: new Date() }).where(eq(gpuJobs.id, ev.gpuJobId));
    await audit(tx, {
      actor,
      action: ok ? "A2_APPROVED" : "A2_REJECTED",
      entityType: "approval",
      entityId: ap.code,
      level: ok ? "INFO" : "WARN",
      detail: { category: ap.category, note: input.note },
    });
    return row;
  });
}

export async function listApprovals(state?: string) {
  return db
    .select({ a: approvals, taskCode: tasks.code, taskTitle: tasks.title })
    .from(approvals)
    .leftJoin(tasks, eq(tasks.id, approvals.taskId))
    .where(state ? eq(approvals.state, state) : undefined)
    .orderBy(desc(approvals.id));
}

/* ------------------------------- broker gate ------------------------------- */

export async function gateStatus(taskCode?: string | null) {
  const gates: Array<{ gate: string; ok: boolean; detail: string }> = [];
  const [pend] = await db.select({ n: sql<number>`count(*)::int` }).from(approvals).where(eq(approvals.state, "BEKLIYOR"));
  const [halts] = await db.select({ n: sql<number>`count(*)::int` }).from(sentinelHalts).where(eq(sentinelHalts.active, true));
  if (!taskCode) {
    return {
      scope: "global",
      allClear: halts.n === 0,
      summary: { pendingA2: pend.n, activeHalts: halts.n },
      gates: [
        { gate: "SENTINEL_DUR", ok: halts.n === 0, detail: `${halts.n} aktif DUR` },
        { gate: "A2_BEKLEYEN", ok: true, detail: `${pend.n} A2 talebi OZKAN kararını bekliyor` },
      ],
    };
  }
  const t = await loadTask(db, taskCode);
  const h = await activeHalts(db, t.id);
  gates.push({ gate: "SENTINEL_DUR", ok: h.length === 0, detail: h.length ? `${h.length} aktif DUR` : "DUR yok" });
  if (t.a2Category) {
    const [ap] = await db.select().from(approvals).where(and(eq(approvals.taskId, t.id), eq(approvals.category, t.a2Category))).orderBy(desc(approvals.id)).limit(1);
    gates.push({
      gate: "A2_ONAYI",
      ok: ap?.state === "ONAY",
      detail: `${A2_CATEGORIES[t.a2Category as keyof typeof A2_CATEGORIES] ?? t.a2Category}: ${ap?.state ?? "talep yok"}`,
    });
  } else gates.push({ gate: "A2_ONAYI", ok: true, detail: "A2 gerektirmiyor" });
  gates.push({ gate: "KANIT_12_MADDE", ok: !!t.handover, detail: t.handover ? "Teslim bilgisi var" : "Teslim bilgisi yok" });
  if (t.dependsOn.length) {
    const deps = await db.select().from(tasks).where(inArray(tasks.code, t.dependsOn));
    const open = deps.filter((d) => d.lifecycle !== "TAMAMLANDI");
    gates.push({ gate: "BAGIMLILIKLAR", ok: open.length === 0, detail: open.length ? `Açık: ${open.map((o) => o.code).join(", ")}` : "Tamam" });
  }
  return { scope: t.code, allClear: gates.every((g) => g.ok), gates };
}
