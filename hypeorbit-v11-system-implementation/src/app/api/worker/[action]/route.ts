import { NextResponse } from "next/server";
import { boot, fail, workerOk } from "@/lib/ho/api";
import { claim, complete, gamerStatus, heartbeat } from "@/lib/ho/queue";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ action: string }> };

/** TOZ-GAMER worker_agent endpoints (kimlik: ortam degiskeni, bkz. config_master secrets.env_names). */
export async function POST(req: Request, ctx: Ctx) {
  boot();
  if (!workerOk(req)) return NextResponse.json({ error: "yetkisiz" }, { status: 401 });
  const { action } = await ctx.params;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const b: any = await req.json().catch(() => ({}));
  try {
    switch (action) {
      case "heartbeat":
        return NextResponse.json(await heartbeat({ workerId: String(b.workerId ?? "?"), host: b.host, renderMode: b.renderMode }));
      case "claim": {
        const r = await claim(String(b.workerId ?? "?"));
        return NextResponse.json(r);
      }
      case "complete":
        return NextResponse.json(await complete({ jobCode: String(b.jobCode), artifactB64: String(b.artifactB64), sha256: String(b.sha256), paramHash: b.paramHash ?? null, workerId: String(b.workerId ?? "?") }));
      case "status":
        return NextResponse.json(await gamerStatus());
      default:
        return NextResponse.json({ error: "bilinmeyen" }, { status: 404 });
    }
  } catch (e) {
    return fail(e);
  }
}
