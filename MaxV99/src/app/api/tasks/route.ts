import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { getTasks, logEvent } from "@/lib/store";
import { HYPEORBIT_TASK_STATUS_V99, TASK_STAGES } from "@/lib/enums";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const unit = searchParams.get("unit");
    const rows = await getTasks();
    const filtered = unit ? rows.filter((t) => t.unitId === unit) : rows;
    return NextResponse.json({ ok: true, tasks: filtered });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "TASK_READ_FAILED", detail: String(err) },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const unitId = String(body.unitId ?? "");
    if (!title || !unitId) {
      return NextResponse.json(
        { ok: false, error: "VALIDATION", detail: "title ve unitId zorunlu" },
        { status: 400 },
      );
    }

    const rows = await getTasks();
    const nextNo = rows.length + 1;
    const code = `V99-T-${String(nextNo).padStart(3, "0")}`;

    const stage = TASK_STAGES.includes(body.stage)
      ? body.stage
      : "KUYRUK";
    const status = HYPEORBIT_TASK_STATUS_V99.includes(body.status)
      ? body.status
      : "PENDING_APPROVAL";

    const [created] = await db
      .insert(tasks)
      .values({
        code,
        title,
        description: String(body.description ?? ""),
        unitId,
        stage,
        status,
        priority: String(body.priority ?? "NORMAL"),
        requiresA2: Boolean(body.requiresA2),
        acceptance: Array.isArray(body.acceptance) ? body.acceptance : [],
        dependencies: Array.isArray(body.dependencies) ? body.dependencies : [],
        delivery: {
          taskIdentity: code,
          unitIdentity: unitId,
          description: String(body.description ?? ""),
          workDone: "—",
          artifacts: "—",
          sources: "—",
          tests: "—",
          acceptance: "—",
          knownIssues: "—",
          uncertain: "—",
          approvals: body.requiresA2 ? "A2 kapısı açıldı" : "A2 gerekmiyor",
          nextStep: "Birim incelemesi",
        },
      })
      .returning();

    await logEvent({
      actor: "HERMES",
      kind: "GOREV",
      level: "INFO",
      message: `Yeni görev oluşturuldu ve ${unitId} birimine atandı: ${title}`,
      ref: code,
    });

    return NextResponse.json({ ok: true, task: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "TASK_CREATE_FAILED", detail: String(err) },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json(
        { ok: false, error: "VALIDATION", detail: "id zorunlu" },
        { status: 400 },
      );
    }
    const patch: Partial<typeof tasks.$inferInsert> = { updatedAt: new Date() };
    if (body.stage && TASK_STAGES.includes(body.stage)) patch.stage = body.stage;
    if (body.status && HYPEORBIT_TASK_STATUS_V99.includes(body.status))
      patch.status = body.status;
    if (body.unitId) patch.unitId = String(body.unitId);
    if (typeof body.attempts === "number") patch.attempts = body.attempts;
    if (body.delivery && typeof body.delivery === "object")
      patch.delivery = body.delivery;

    const [updated] = await db
      .update(tasks)
      .set(patch)
      .where(eq(tasks.id, id))
      .returning();
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "NOT_FOUND" },
        { status: 404 },
      );
    }

    await logEvent({
      actor: String(body.actor ?? "HERMES"),
      unitId: updated.unitId,
      kind: "GOREV",
      level: updated.status === "BLOCKED" ? "WARN" : "INFO",
      message: `${updated.code} durumu güncellendi → ${updated.stage} / ${updated.status}`,
      ref: updated.code,
    });

    return NextResponse.json({ ok: true, task: updated });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "TASK_UPDATE_FAILED", detail: String(err) },
      { status: 500 },
    );
  }
}
