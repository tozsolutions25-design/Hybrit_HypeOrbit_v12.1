import fs from "fs";
import { desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { hoApprovals, hoAudit, hoOrders, hoQuarantine, hoTickets } from "@/db/schema";
import { isKilled } from "./guard";
import { buildUnitsOverview, getSystemSummary, getVaultSummaryLite } from "./inspect";
import { rootDir } from "./paths";
import { queueSnapshot } from "./queue";
import { listNotes } from "./weekly";
import { latestSim } from "./sim";
import { sha256 } from "./util";

export async function dashboardState() {
  const [orders, pending, decided, quarantine, tickets, notes, queue, killed, sim, auditCountRes, recentAuditRows] = await Promise.all([
    db.select().from(hoOrders).orderBy(desc(hoOrders.id)).limit(100),
    db.select().from(hoApprovals).where(eq(hoApprovals.status, "PENDING")).orderBy(desc(hoApprovals.id)),
    db.select().from(hoApprovals).where(ne(hoApprovals.status, "PENDING")).orderBy(desc(hoApprovals.id)).limit(20),
    db.select().from(hoQuarantine).where(eq(hoQuarantine.status, "QUARANTINED")).orderBy(desc(hoQuarantine.id)).limit(30),
    db.select().from(hoTickets).orderBy(desc(hoTickets.id)).limit(20),
    listNotes(),
    queueSnapshot(),
    isKilled(),
    latestSim(),
    db.execute(sql`select count(*)::int as n from ho_audit`),
    db.select().from(hoAudit).orderBy(desc(hoAudit.seq)).limit(12),
  ]);
  const slim = (a: (typeof pending)[number]) => {
    const { draft: _draft, ...rest } = a.payload as Record<string, unknown>;
    void _draft;
    return { ...a, payload: rest };
  };
  const auditCount = Number((auditCountRes.rows[0] as { n?: number } | undefined)?.n ?? 0);
  const vaultSummary = getVaultSummaryLite();
  const systemSummary = getSystemSummary();
  const units = buildUnitsOverview({
    orders,
    pending,
    notes,
    jobs: queue.jobs,
    quarantineCount: quarantine.length,
    auditCount,
    tickets,
    gamerOnline: queue.gamer.effective,
    gamerMode: queue.gamer.mode,
    killed,
    vaultPerUnit: vaultSummary.perUnit,
  });

  return {
    orders,
    pending: pending.map(slim),
    decided: decided.map(slim),
    quarantine,
    tickets,
    notes,
    queue,
    killed,
    units,
    vaultSummary,
    systemSummary: {
      skillsCount: systemSummary.skills.length,
      customSkillsCount: systemSummary.skills.filter((s) => s.status !== "CORE").length,
      mcpCount: systemSummary.mcp.length,
      anchorsCount: systemSummary.anchorsCount,
      paramLocks: systemSummary.paramLocks,
      quarantineFiles: systemSummary.quarantineFiles,
      proofs: systemSummary.proofs,
      defaultTier: systemSummary.router.default_tier,
    },
    auditMeta: {
      count: auditCount,
      head: recentAuditRows[0]?.hash ?? null,
      latestSeq: recentAuditRows[0]?.seq ?? 0,
      recent: recentAuditRows,
    },
    ownerAuth: !!process.env.HYPEORBIT_OWNER_TOKEN,
    sim: sim ? { id: sim.id, allPass: sim.allPass, reportPath: sim.reportPath, reportSha256: sim.reportSha256, at: sim.createdAt, results: sim.results } : null,
    serverTime: new Date().toISOString(),
  };
}

export function listEvidence() {
  const dir = `${rootDir("DOC")}/08_ARSIV_KANIT`;
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => !f.endsWith(".sha256"))
    .map((f) => {
      const st = fs.statSync(`${dir}/${f}`);
      return { name: f, sha256: sha256(fs.readFileSync(`${dir}/${f}`)), size: st.size, mtime: st.mtime.toISOString() };
    })
    .sort((a, b) => b.mtime.localeCompare(a.mtime));
}

export function readEvidence(name: string) {
  if (!/^[A-Za-z0-9_.\-]+$/.test(name)) return null;
  const f = `${rootDir("DOC")}/08_ARSIV_KANIT/${name}`;
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
}
