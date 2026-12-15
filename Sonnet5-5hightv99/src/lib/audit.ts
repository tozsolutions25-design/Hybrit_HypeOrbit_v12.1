import { db } from "@/db";
import { auditEvents } from "@/db/schema";
import { redact } from "@/lib/v99";

type Db = Pick<typeof db, "insert">;

/** Denetim kaydi. Tum detaylar yazilmadan once maskelenir (gizli bilgi yazilmaz). */
export async function audit(
  tx: Db,
  e: {
    actor: string;
    action: string;
    entityType: string;
    entityId: string | number;
    level?: "INFO" | "WARN" | "ERROR" | "SECURITY";
    detail?: Record<string, unknown>;
  },
) {
  await tx.insert(auditEvents).values({
    actor: e.actor,
    action: e.action,
    entityType: e.entityType,
    entityId: String(e.entityId),
    level: e.level ?? "INFO",
    detail: redact(e.detail ?? {}),
  });
}

export function logLine(level: string, msg: string, extra: Record<string, unknown> = {}) {
  // Yapisal JSON log (stdout). Gizli alanlar maskelenir.
  console.log(JSON.stringify({ ts: new Date().toISOString(), level, msg, ...redact(extra) }));
}
