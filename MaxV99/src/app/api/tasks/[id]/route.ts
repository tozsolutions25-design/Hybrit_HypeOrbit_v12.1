import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { getTasks, logEvent } from "@/lib/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const rows = await getTasks();
  const task = rows.find((t) => t.code === id || t.id === Number(id));
  if (!task) {
    return NextResponse.json({ ok: false, error: "NOT_FOUND" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, task });
}

/** Görevi birime yeniden ata / önceliği güncelle */
export async function PATCH(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  try {
    const body = await _req.json();
    const rows = await getTasks();
    const task = rows.find((t) => t.code === id || t.id === Number(id));
    if (!task) {
      return NextResponse.json(
        { ok: false, error: "NOT_FOUND" },
        { status: 404 },
      );
    }
    const patch: Partial<typeof tasks.$inferInsert> = { updatedAt: new Date() };
    if (body.unitId) patch.unitId = String(body.unitId);
    if (body.priority) patch.priority = String(body.priority);
    if (body.stage) patch.stage = String(body.stage);
    if (body.status) patch.status = String(body.status);

    const [updated] = await db
      .update(tasks)
      .set(patch)
      .where(eq(tasks.id, task.id))
      .returning();

    await logEvent({
      actor: "HERMES",
      unitId: updated?.unitId ?? task.unitId,
      kind: "GOREV",
      level: "INFO",
      message: `${task.code} yeniden planlandı${
        body.unitId ? ` → ${body.unitId}` : ""
      }${body.priority ? `, öncelik ${body.priority}` : ""}`,
      ref: task.code,
    });

    return NextResponse.json({ ok: true, task: updated });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "TASK_REASSIGN_FAILED", detail: String(err) },
      { status: 500 },
    );
  }
}
