import fs from "fs";
import path from "path";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { hoApprovals, hoKv } from "@/db/schema";
import { audit } from "./audit";
import { loadConfig, normRel, safeResolve, type RootKey } from "./paths";
import { HoError, sha256 } from "./util";

export type Actor =
  | "HERMES"
  | "UNIT_AGENT"
  | "HERMES_DESKTOP"
  | "OPENCODE"
  | "WORKER"
  | "BROKER"
  | "OZKAN"
  | "SENTINEL"
  | "UNTRUSTED";

type MasterCfg = { write_zones: Record<string, string[]> };

export async function isKilled(): Promise<boolean> {
  const r = await db.select().from(hoKv).where(eq(hoKv.key, "kill_switch")).limit(1);
  return r[0]?.value === "STOP";
}

export async function assertNotKilled(actor: string, action: string) {
  if (await isKilled()) {
    await audit("SENTINEL", "KILL_SWITCH_BLOCKED", { actor, action });
    throw new HoError("KILL_SWITCH_ACTIVE", `STOP aktif: '${action}' engellendi`);
  }
}

function zoneRoot(zone: string): RootKey {
  if (/^\d\d_/.test(zone)) return "DOC";
  if (zone.startsWith("gpu_work")) return "LOCAL";
  return "SYSTEM";
}

function inZone(rel: string, zone: string) {
  return rel === zone || rel.startsWith(zone + "/");
}

/** Default-deny write gate for every non-broker actor. */
export async function guardedWrite(
  actor: Actor,
  root: RootKey,
  relIn: string,
  content: string,
  opts: { append?: boolean } = {},
): Promise<{ abs: string; sha256: string }> {
  await assertNotKilled(actor, "guardedWrite");
  const rel = normRel(relIn);
  const abs = safeResolve(root, rel);
  if (!abs) {
    await audit("BROKER", "WRITE_DENIED", { actor, root, rel, reason: "PATH_TRAVERSAL" });
    throw new HoError("WRITE_DENIED", "Yol kok disina cikiyor");
  }
  const cfg = loadConfig<MasterCfg>("config_master.json");
  const zones = actor === "BROKER" ? [] : cfg.write_zones[actor] ?? [];
  const allowed = zones.some((z) => zoneRoot(z) === root && inZone(rel, z));
  if (!allowed) {
    await audit("BROKER", "WRITE_DENIED", { actor, root, rel, reason: "ZONE_NOT_ALLOWED" });
    throw new HoError("WRITE_DENIED", `${actor} icin '${root}:${rel}' yazma yetkisi yok`);
  }
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  if (opts.append) fs.appendFileSync(abs, content);
  else fs.writeFileSync(abs, content);
  const sha = sha256(fs.readFileSync(abs));
  await audit(actor, "AGENT_WRITE", { root, rel, sha256: sha, bytes: Buffer.byteLength(content) });
  return { abs, sha256: sha };
}

function requiresApproval(root: RootKey, rel: string): boolean {
  if (root === "DOC") {
    if (rel.startsWith("01_VAULT/") && !rel.startsWith("01_VAULT/00_Haftalik_Not_Defterleri")) return true;
    if (rel.startsWith("07_PROJELER")) return true;
    return false;
  }
  if (root === "SYSTEM") {
    return ["skills_shared", "mcp", "models_router", "core"].some((z) => inZone(rel, z));
  }
  return false;
}

export async function brokerWrite(args: {
  root: RootKey;
  rel: string;
  content: string | Buffer;
  approvalId?: number;
  purpose?: string;
}): Promise<{ abs: string; sha256: string }> {
  await assertNotKilled("BROKER", "brokerWrite");
  const rel = normRel(args.rel);
  const abs = safeResolve(args.root, rel);
  if (!abs) {
    await audit("BROKER", "BROKER_REFUSED", { root: args.root, rel, reason: "PATH_TRAVERSAL" });
    throw new HoError("BROKER_REFUSED", "Yol kok disina cikiyor");
  }
  let approvalRef: number | null = null;
  if (requiresApproval(args.root, rel)) {
    if (!args.approvalId) {
      await audit("BROKER", "BROKER_REFUSED", { root: args.root, rel, reason: "APPROVAL_REQUIRED" });
      throw new HoError("BROKER_REFUSED", `'${rel}' icin OZKAN onayi gerekli`);
    }
    const ap = await db.select().from(hoApprovals).where(eq(hoApprovals.id, args.approvalId)).limit(1);
    if (!ap[0] || ap[0].status !== "APPROVED" || ap[0].decidedBy !== "OZKAN") {
      await audit("BROKER", "BROKER_REFUSED", { root: args.root, rel, reason: "APPROVAL_INVALID", approvalId: args.approvalId });
      throw new HoError("BROKER_REFUSED", "Onay kaydi gecersiz veya OZKAN tarafindan onaylanmamis");
    }
    approvalRef = ap[0].id;
  }
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, args.content);
  const sha = sha256(fs.readFileSync(abs));
  await audit("BROKER", "BROKER_WRITE", {
    root: args.root,
    rel,
    sha256: sha,
    bytes: Buffer.byteLength(args.content),
    approvalId: approvalRef,
    purpose: args.purpose ?? null,
  });
  return { abs, sha256: sha };
}

/** Read gate for Hermes Agent Desktop: only shared layers. */
export async function sharedRead(actor: Actor, root: RootKey, relIn: string): Promise<string> {
  const rel = normRel(relIn);
  const abs = safeResolve(root, rel);
  const okScope = root === "SYSTEM" && (inZone(rel, "skills_shared") || inZone(rel, "mcp"));
  if (!abs || !okScope) {
    await audit("BROKER", "READ_DENIED", { actor, root, rel });
    throw new HoError("READ_DENIED", `${actor} yalnizca skills_shared ve mcp okuyabilir`);
  }
  await audit(actor, "SHARED_READ", { root, rel });
  return fs.readFileSync(abs, "utf8");
}
