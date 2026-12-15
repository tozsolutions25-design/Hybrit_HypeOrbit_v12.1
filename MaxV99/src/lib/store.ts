import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { activityEvents, approvals, tasks, units } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export type Unit = typeof units.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type Approval = typeof approvals.$inferSelect;
export type Activity = typeof activityEvents.$inferSelect;

export async function getUnits(): Promise<Unit[]> {
  await ensureSeeded();
  return db.select().from(units);
}

export async function getUnit(id: string): Promise<Unit | undefined> {
  await ensureSeeded();
  const rows = await db.select().from(units).where(eq(units.id, id));
  return rows[0];
}

export async function getTasks(): Promise<Task[]> {
  await ensureSeeded();
  return db.select().from(tasks).orderBy(desc(tasks.updatedAt));
}

export async function getApprovals(): Promise<Approval[]> {
  await ensureSeeded();
  return db.select().from(approvals).orderBy(desc(approvals.createdAt));
}

export async function getActivity(limit = 40): Promise<Activity[]> {
  await ensureSeeded();
  return db
    .select()
    .from(activityEvents)
    .orderBy(desc(activityEvents.ts))
    .limit(limit);
}

export async function logEvent(e: {
  actor: string;
  unitId?: string | null;
  kind: string;
  level?: string;
  message: string;
  ref?: string | null;
}) {
  await db.insert(activityEvents).values({
    actor: e.actor,
    unitId: e.unitId ?? null,
    kind: e.kind,
    level: e.level ?? "INFO",
    message: e.message,
    ref: e.ref ?? null,
  });
}

/* ------------------------------------------------------------------ */
/* Dashboard özeti                                                     */
/* ------------------------------------------------------------------ */
export type BoardSummary = {
  total: number;
  running: number;
  done: number;
  queued: number;
  failed: number;
  awaiting: number;
  a2Open: number;
  sentinel: number;
};

export function summarize(
  taskRows: Task[],
  approvalRows: Approval[],
): BoardSummary {
  return {
    total: taskRows.length,
    running: taskRows.filter((t) => t.stage === "URETIM").length,
    done: taskRows.filter((t) => t.status === "PASS").length,
    queued: taskRows.filter(
      (t) => t.stage === "KUYRUK" || t.stage === "PLANLAMA",
    ).length,
    failed: taskRows.filter(
      (t) => t.status === "FAIL" || t.status === "BLOCKED",
    ).length,
    awaiting: taskRows.filter((t) => t.status === "PENDING_APPROVAL").length,
    a2Open: approvalRows.filter(
      (a) => a.state === "BEKLIYOR" || a.state === "DURDURULDU",
    ).length,
    sentinel: approvalRows.filter((a) => a.state === "DURDURULDU").length,
  };
}
