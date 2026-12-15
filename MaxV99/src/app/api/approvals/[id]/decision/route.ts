import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { approvals } from "@/db/schema";
import { getApprovals, logEvent } from "@/lib/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** OZKAN / HERMES / BIRIM-05 kararı — BROKER denetimi ile birlikte */
export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const decision = String(body.decision ?? "").toUpperCase(); // ONAY / RED / DUR
    const actor = String(body.actor ?? "OZKAN");
    const rows = await getApprovals();
    const target = rows.find(
      (a) => a.code === id || a.id === Number(id),
    );
    if (!target) {
      return NextResponse.json(
        { ok: false, error: "NOT_FOUND" },
        { status: 404 },
      );
    }

    if (!["ONAY", "RED", "DUR"].includes(decision)) {
      return NextResponse.json(
        { ok: false, error: "VALIDATION", detail: "decision: ONAY | RED | DUR" },
        { status: 400 },
      );
    }

    // BROKER: DURDURULDU kayıt yalnızca OZKAN (A2) ile açılır —
    // HERMES veya BIRIM-05 ne karar verirse versin açamaz.
    if (target.state === "DURDURULDU" && actor !== "OZKAN") {
      return NextResponse.json(
        {
          ok: false,
          error: "BROKER_HOLD",
          detail: "DURDURULDU kayıt yalnızca OZKAN (A2) kararıyla açılır.",
        },
        { status: 403 },
      );
    }

    const state =
      decision === "ONAY" ? "ONAYLANDI" : decision === "RED" ? "RED" : "DURDURULDU";

    const [updated] = await db
      .update(approvals)
      .set({
        state,
        decidedBy: actor,
        decidedAt: new Date(),
      })
      .where(eq(approvals.id, target.id))
      .returning();

    await logEvent({
      actor,
      kind: "ONAY",
      level:
        state === "ONAYLANDI" ? "INFO" : state === "RED" ? "WARN" : "CRITICAL",
      message: `${target.code} ${state} — ${target.title}`,
      ref: target.code,
    });

    return NextResponse.json({ ok: true, approval: updated });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "APPROVAL_DECISION_FAILED", detail: String(err) },
      { status: 500 },
    );
  }
}
