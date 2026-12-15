import fs from "fs";
import path from "path";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { hoJobs, hoKv } from "@/db/schema";
import { audit, verifyChain } from "./audit";
import { isKilled } from "./guard";
import { rootDir } from "./paths";
import { HoError, nowIso } from "./util";

function flagPath() {
  return path.join(rootDir("SYSTEM"), "sentinel", "kill_switch", "STOP.flag");
}

export async function triggerStop(actor: string, reason: string) {
  if (actor !== "OZKAN" && actor !== "SENTINEL") {
    await audit("BROKER", "OWNER_ACTION_DENIED", { actor, action: "STOP" });
    throw new HoError("OWNER_ONLY", "STOP yalnizca OZKAN veya Sentinel");
  }
  await db.insert(hoKv).values({ key: "kill_switch", value: "STOP" }).onConflictDoUpdate({ target: hoKv.key, set: { value: "STOP" } });
  fs.mkdirSync(path.dirname(flagPath()), { recursive: true });
  fs.writeFileSync(flagPath(), `STOP ${nowIso()} by=${actor} reason=${reason}\n`);
  const halted = await db
    .update(hoJobs)
    .set({ status: "QUEUED", halted: true, updatedAt: new Date() })
    .where(eq(hoJobs.status, "RUNNING"))
    .returning({ code: hoJobs.code });
  await audit(actor, "KILL_SWITCH_TRIGGERED", { reason, haltedJobs: halted.map((h) => h.code) });
  fs.appendFileSync(path.join(rootDir("SYSTEM"), "sentinel", "alerts", "alerts.log"), `${nowIso()} STOP by=${actor} reason=${reason}\n`);
  return { halted: halted.map((h) => h.code) };
}

export async function recoverFromStop(actor: string) {
  if (actor !== "OZKAN") {
    await audit("BROKER", "OWNER_ACTION_DENIED", { actor, action: "RECOVER" });
    throw new HoError("OWNER_ONLY", "Geri alma yalnizca OZKAN");
  }
  if (!(await isKilled())) throw new HoError("BAD_STATE", "STOP aktif degil");
  const chain = await verifyChain();
  if (!chain.ok || !chain.fileMatchesDb) {
    await audit("SENTINEL", "RECOVER_REFUSED", { reason: "AUDIT_CHAIN_INVALID" });
    throw new HoError("CHAIN_INVALID", "Audit zinciri dogrulanamadi; kurtarma reddedildi");
  }
  await db.update(hoKv).set({ value: "RUN" }).where(eq(hoKv.key, "kill_switch"));
  if (fs.existsSync(flagPath())) fs.rmSync(flagPath());
  const resumed = await db.update(hoJobs).set({ halted: false, updatedAt: new Date() }).where(eq(hoJobs.halted, true)).returning({ code: hoJobs.code });
  await audit("OZKAN", "KILL_SWITCH_RECOVERED", { resumedJobs: resumed.map((r) => r.code), chainHead: chain.head });
  return { resumed: resumed.map((r) => r.code) };
}
