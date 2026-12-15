import fs from "fs";
import path from "path";
import { asc, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { hoAudit } from "@/db/schema";
import { canonical, nowIso, sha256 } from "./util";
import { rootDir } from "./paths";
import { redactDeep } from "./secrets";

const GENESIS = "0".repeat(64);

function logsDir() {
  const d = path.join(rootDir("SYSTEM"), "logs");
  fs.mkdirSync(d, { recursive: true });
  return d;
}

function chainHash(prev: string, ts: string, actor: string, action: string, detail: unknown) {
  return sha256(prev + "|" + ts + "|" + actor + "|" + action + "|" + canonical(detail));
}

export async function audit(actor: string, action: string, detail: Record<string, unknown> = {}) {
  const safeDetail = redactDeep(detail);
  const ts = nowIso();
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(7001)`);
    const last = await tx.select().from(hoAudit).orderBy(desc(hoAudit.seq)).limit(1);
    const prev = last[0]?.hash ?? GENESIS;
    const hash = chainHash(prev, ts, actor, action, safeDetail);
    const [row] = await tx
      .insert(hoAudit)
      .values({ ts, actor, action, detail: safeDetail, prevHash: prev, hash })
      .returning();
    const line = JSON.stringify({ seq: row.seq, ts, actor, action, detail: safeDetail, prev, hash });
    fs.appendFileSync(path.join(logsDir(), "audit.jsonl"), line + "\n");
    if (row.seq % 10 === 0) {
      fs.appendFileSync(path.join(logsDir(), "anchors.txt"), `${ts} seq=${row.seq} hash=${hash}\n`);
    }
    return row;
  });
}

export type ChainReport = {
  ok: boolean;
  count: number;
  head: string;
  brokenAt?: number;
  fileLines: number;
  fileMatchesDb: boolean;
};

export async function verifyChain(): Promise<ChainReport> {
  const rows = await db.select().from(hoAudit).orderBy(asc(hoAudit.seq));
  let prev = GENESIS;
  let ok = true;
  let brokenAt: number | undefined;
  for (const r of rows) {
    const h = chainHash(prev, r.ts, r.actor, r.action, r.detail);
    if (r.prevHash !== prev || r.hash !== h) {
      ok = false;
      brokenAt = r.seq;
      break;
    }
    prev = r.hash;
  }
  const file = path.join(logsDir(), "audit.jsonl");
  const lines = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter(Boolean) : [];
  let fileMatchesDb = lines.length === rows.length;
  if (fileMatchesDb) {
    for (let i = 0; i < lines.length; i++) {
      try {
        const o = JSON.parse(lines[i]);
        if (o.hash !== rows[i].hash || o.seq !== rows[i].seq) {
          fileMatchesDb = false;
          break;
        }
      } catch {
        fileMatchesDb = false;
        break;
      }
    }
  }
  return { ok, count: rows.length, head: prev, brokenAt, fileLines: lines.length, fileMatchesDb };
}

export async function recentAudit(limit = 100) {
  return db.select().from(hoAudit).orderBy(desc(hoAudit.seq)).limit(limit);
}
