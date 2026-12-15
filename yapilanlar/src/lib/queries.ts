import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { agents, approvals, auditEvents, notebooks, sentinelHalts, tasks, vaultCandidates } from "@/db/schema";
import { ensureSeed } from "@/lib/seed";

export type AgentLoad = {
  agent: typeof agents.$inferSelect;
  running: number;
  queued: number;
  review: number;
  done: number;
  failed: number;
  pendingA2: number;
  haltCount: number;
  state: "HALTED" | "BUSY" | "QUEUED" | "IDLE" | "ONLINE";
};

export async function loadAgents(): Promise<AgentLoad[]> {
  await ensureSeed();
  const [as, ts, halts] = await Promise.all([
    db.select().from(agents),
    db.select().from(tasks),
    db.select().from(sentinelHalts).where(eq(sentinelHalts.active, true)),
  ]);
  const order = ["OZKAN", "HERMES", "BIRIM-01", "BIRIM-02", "BIRIM-03", "BIRIM-04", "BIRIM-05"];
  return as
    .sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code))
    .map((agent) => {
      const mine = ts.filter((t) => t.unitCode === agent.code);
      const running = mine.filter((t) => t.lifecycle === "CALISIYOR").length;
      const queued = mine.filter((t) => t.lifecycle === "ATANDI").length;
      const taskIds = new Set(mine.map((t) => t.id));
      const haltCount = halts.filter((h) => h.taskId && taskIds.has(h.taskId)).length;
      const state: AgentLoad["state"] =
        agent.kind !== "UNIT" ? "ONLINE" : haltCount ? "HALTED" : running ? "BUSY" : queued ? "QUEUED" : "IDLE";
      return {
        agent,
        running,
        queued,
        review: mine.filter((t) => ["INCELEMEDE", "REVIZYON"].includes(t.lifecycle)).length,
        done: mine.filter((t) => t.lifecycle === "TAMAMLANDI").length,
        failed: mine.filter((t) => t.lifecycle === "HATA").length,
        pendingA2: mine.filter((t) => t.status === "PENDING_APPROVAL").length,
        haltCount,
        state,
      };
    });
}

export async function loadOverview() {
  await ensureSeed();
  const [all, pend, halts, events, nbs, cands, load] = await Promise.all([
    db.select().from(tasks).orderBy(desc(tasks.updatedAt)),
    db
      .select({ a: approvals, taskCode: tasks.code })
      .from(approvals)
      .leftJoin(tasks, eq(tasks.id, approvals.taskId))
      .where(eq(approvals.state, "BEKLIYOR"))
      .orderBy(desc(approvals.id)),
    db.select().from(sentinelHalts).where(eq(sentinelHalts.active, true)),
    db.select().from(auditEvents).orderBy(desc(auditEvents.id)).limit(10),
    db.select().from(notebooks).where(eq(notebooks.archived, false)),
    db.select({ n: sql<number>`count(*)::int` }).from(vaultCandidates).where(and(eq(vaultCandidates.state, "ADAY"))),
    loadAgents(),
  ]);
  const open = all.filter((t) => !["TAMAMLANDI", "IPTAL"].includes(t.lifecycle));
  return {
    all,
    counts: {
      running: all.filter((t) => t.lifecycle === "CALISIYOR").length,
      waiting: all.filter((t) => t.lifecycle === "ATANDI").length,
      review: all.filter((t) => ["INCELEMEDE", "REVIZYON"].includes(t.lifecycle)).length,
      done: all.filter((t) => t.lifecycle === "TAMAMLANDI").length,
      failed: all.filter((t) => ["HATA", "ENGELLENDI"].includes(t.lifecycle)).length,
      a2: open.filter((t) => t.status === "PENDING_APPROVAL").length,
    },
    pending: pend,
    halts,
    events,
    notebooks: nbs,
    candidateCount: cands[0]?.n ?? 0,
    load,
  };
}
