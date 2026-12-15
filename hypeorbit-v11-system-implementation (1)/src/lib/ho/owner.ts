import { eq } from "drizzle-orm";
import { db } from "@/db";
import { hoApprovals } from "@/db/schema";
import { audit } from "./audit";
import { assertNotKilled, type Actor } from "./guard";
import { HoError } from "./util";

/** Only OZKAN (via the authenticated dashboard route) may take owner decisions. */
export async function requireOwner(actor: Actor | string, action: string, detail: Record<string, unknown> = {}) {
  if (actor !== "OZKAN") {
    await audit("BROKER", "OWNER_ACTION_DENIED", { actor, action, ...detail });
    throw new HoError("OWNER_ONLY", `'${action}' yalnizca OZKAN tarafindan yapilabilir (aktor: ${actor})`);
  }
  await assertNotKilled(actor, action);
}

export async function loadApproval(id: number) {
  const r = await db.select().from(hoApprovals).where(eq(hoApprovals.id, id)).limit(1);
  if (!r[0]) throw new HoError("NOT_FOUND", `Onay #${id} bulunamadi`);
  return r[0];
}

export async function markApproval(id: number, status: string, decision: string, by: string) {
  await db
    .update(hoApprovals)
    .set({ status, decision, decidedBy: by, decidedAt: new Date() })
    .where(eq(hoApprovals.id, id));
}
