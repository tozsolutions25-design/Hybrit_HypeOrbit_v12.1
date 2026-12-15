import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  approvals,
  auditEvents,
  kv,
  queueJobs,
  quarantineItems,
  tasks,
  testRuns,
} from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import {
  getSystemState,
  listEvidence,
  listSandboxTree,
  sandboxPath,
  UNITS,
} from "@/lib/hypeorbit";
import fs from "node:fs";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const state = await getSystemState();

    const taskRows = await db
      .select()
      .from(tasks)
      .orderBy(desc(tasks.id))
      .limit(25);

    const approvalRows = await db
      .select()
      .from(approvals)
      .orderBy(desc(approvals.id))
      .limit(25);

    const jobRows = await db
      .select()
      .from(queueJobs)
      .orderBy(desc(queueJobs.id))
      .limit(25);

    const auditRows = await db
      .select()
      .from(auditEvents)
      .orderBy(desc(auditEvents.id))
      .limit(60);

    const qRows = await db
      .select()
      .from(quarantineItems)
      .orderBy(desc(quarantineItems.id))
      .limit(10);

    const lastRunId =
      state.lastRunId ??
      (
        await db
          .select({ runId: testRuns.runId })
          .from(testRuns)
          .orderBy(desc(testRuns.id))
          .limit(1)
      )[0]?.runId ??
      null;

    const testRows = lastRunId
      ? await db
          .select()
          .from(testRuns)
          .where(eq(testRuns.runId, lastRunId))
          .orderBy(testRuns.id)
      : [];

    const kvRows = await db.select().from(kv);

    const tree = listSandboxTree(500);
    const evidence = listEvidence();

    const auditFile = sandboxPath("C__HYPEORBIT_System/logs/audit.jsonl");
    const auditSha = fs.existsSync(auditFile)
      ? (
          await import("node:crypto")
        ).createHash("sha256").update(fs.readFileSync(auditFile)).digest("hex")
      : null;

    return NextResponse.json({
      ok: true,
      state,
      units: UNITS,
      tasks: taskRows,
      approvals: approvalRows,
      jobs: jobRows,
      audit: auditRows,
      quarantine: qRows,
      tests: testRows,
      lastRunId,
      kv: kvRows.map((r) => ({ key: r.key, value: r.value })),
      evidence,
      treeCount: tree.length,
      tree: tree.slice(0, 220),
      auditSha,
      serverTime: new Date().toISOString(),
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: (e as Error).message },
      { status: 500 },
    );
  }
}
