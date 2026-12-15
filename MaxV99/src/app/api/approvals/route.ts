import { NextResponse } from "next/server";
import { getApprovals, getTasks } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await getApprovals();
    const taskRows = await getTasks();
    const withTask = rows.map((a) => ({
      ...a,
      taskCode: taskRows.find((t) => t.id === a.taskId)?.code ?? null,
    }));
    return NextResponse.json({ ok: true, approvals: withTask });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "APPROVAL_READ_FAILED", detail: String(err) },
      { status: 500 },
    );
  }
}

/** BROKER gate-status — onay kapısı, kanıt ve kural uygunluğu */
export async function POST() {
  try {
    const rows = await getApprovals();
    const gateStatus = {
      HERMES_ON_ONAY: rows.filter(
        (a) => a.gate === "HERMES_ON_ONAY" && a.state === "BEKLIYOR",
      ).length,
      OZKAN_FINAL: rows.filter(
        (a) => a.gate === "OZKAN_FINAL" && a.state === "BEKLIYOR",
      ).length,
      BIRIM05_TEKNIK: rows.filter(
        (a) => a.gate === "BIRIM05_TEKNIK" && a.state !== "ONAYLANDI",
      ).length,
    };
    const blocked = rows.filter((a) => a.state === "DURDURULDU").length;
    return NextResponse.json({
      ok: true,
      gateStatus,
      blocked,
      canProceed: blocked === 0,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "GATE_STATUS_FAILED", detail: String(err) },
      { status: 500 },
    );
  }
}


