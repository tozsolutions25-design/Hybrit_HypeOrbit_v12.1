import { NextResponse } from "next/server";
import { getUnits } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await getUnits();
    return NextResponse.json({ ok: true, units: rows });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "UNIT_READ_FAILED", detail: String(err) },
      { status: 500 },
    );
  }
}
