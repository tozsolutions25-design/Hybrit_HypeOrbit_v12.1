import fs from "fs";
import { desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { hoApprovals, hoOrders, hoQuarantine, hoTickets } from "@/db/schema";
import { isKilled } from "./guard";
import { rootDir } from "./paths";
import { queueSnapshot } from "./queue";
import { listNotes } from "./weekly";
import { latestSim } from "./sim";
import { sha256 } from "./util";

export async function dashboardState() {
  const [orders, pending, decided, quarantine, tickets, notes, queue, killed, sim] = await Promise.all([
    db.select().from(hoOrders).orderBy(desc(hoOrders.id)).limit(40),
    db.select().from(hoApprovals).where(eq(hoApprovals.status, "PENDING")).orderBy(desc(hoApprovals.id)),
    db.select().from(hoApprovals).where(ne(hoApprovals.status, "PENDING")).orderBy(desc(hoApprovals.id)).limit(15),
    db.select().from(hoQuarantine).orderBy(desc(hoQuarantine.id)).limit(20),
    db.select().from(hoTickets).orderBy(desc(hoTickets.id)).limit(10),
    listNotes(),
    queueSnapshot(),
    isKilled(),
    latestSim(),
  ]);
  const slim = (a: typeof pending[number]) => {
    const { draft: _draft, ...rest } = a.payload as Record<string, unknown>;
    void _draft;
    return { ...a, payload: rest };
  };
  return {
    orders,
    pending: pending.map(slim),
    decided: decided.map(slim),
    quarantine,
    tickets,
    notes,
    queue,
    killed,
    ownerAuth: !!process.env.HYPEORBIT_OWNER_TOKEN,
    sim: sim ? { id: sim.id, allPass: sim.allPass, reportPath: sim.reportPath, reportSha256: sim.reportSha256, at: sim.createdAt, results: sim.results } : null,
  };
}

export function listEvidence() {
  const dir = `${rootDir("DOC")}/08_ARSIV_KANIT`;
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => !f.endsWith(".sha256"))
    .map((f) => ({ name: f, sha256: sha256(fs.readFileSync(`${dir}/${f}`)), size: fs.statSync(`${dir}/${f}`).size }));
}

export function readEvidence(name: string) {
  if (!/^[A-Za-z0-9_.\-]+$/.test(name)) return null;
  const f = `${rootDir("DOC")}/08_ARSIV_KANIT/${name}`;
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
}
