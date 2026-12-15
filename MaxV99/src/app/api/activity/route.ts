import { NextResponse } from "next/server";
import { getActivity } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get("limit") ?? 40), 200);
    const kind = searchParams.get("kind");
    const rows = await getActivity(limit);
    const filtered = kind ? rows.filter((r) => r.kind === kind) : rows;
    return NextResponse.json({ ok: true, events: filtered });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "ACTIVITY_READ_FAILED", detail: String(err) },
      { status: 500 },
    );
  }
}
