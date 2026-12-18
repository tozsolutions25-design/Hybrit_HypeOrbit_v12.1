import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureTree } from "./paths";
import { startScheduler } from "./scheduler";
import { HoError } from "./util";

const g = globalThis as typeof globalThis & { __hoBooted?: boolean };

export function boot() {
  if (!g.__hoBooted) {
    ensureTree();
    startScheduler();
    g.__hoBooted = true;
  }
}

function eq(a: string | null, b: string) {
  if (!a) return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

/** If HYPEORBIT_OWNER_TOKEN is set, every mutating dashboard call must present it.
 *  Medya önizlemeleri (img/video/audio) başlık gönderemediğinden GET'te
 *  ?token= parametresi de kabul edilir. */
export function ownerOk(req: Request): boolean {
  const t = process.env.HYPEORBIT_OWNER_TOKEN;
  if (!t) return true;
  if (eq(req.headers.get("x-owner-token"), t)) return true;
  try {
    return eq(new URL(req.url).searchParams.get("token"), t);
  } catch {
    return false;
  }
}

export function workerOk(req: Request): boolean {
  const t = process.env.HYPEORBIT_WORKER_TOKEN;
  return !t || eq(req.headers.get("x-worker-token"), t);
}

export function fail(e: unknown) {
  if (e instanceof HoError) {
    const status = e.code === "OWNER_ONLY" ? 403 : e.code === "KILL_SWITCH_ACTIVE" ? 423 : e.code === "NOT_FOUND" ? 404 : 400;
    return NextResponse.json({ error: e.message, code: e.code }, { status });
  }
  return NextResponse.json({ error: (e as Error).message ?? "hata", code: "INTERNAL" }, { status: 500 });
}
