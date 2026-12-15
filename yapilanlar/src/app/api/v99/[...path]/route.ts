import { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { ApiError, isActor } from "@/lib/api";
import { ensureSeed } from "@/lib/seed";
import { logLine } from "@/lib/audit";
import { matchRoute, pathExists } from "@/lib/routes";
import { containsSecret, type Actor } from "@/lib/v99";

export const dynamic = "force-dynamic";

function resolveActor(req: NextRequest): Actor {
  const h = req.headers.get("x-ho-actor");
  if (isActor(h)) return h;
  const c = req.cookies.get("ho_actor")?.value;
  if (isActor(c)) return c;
  // TODO(auth): yerel tek kullanici modu. Uretimde gercek kimlik dogrulama zorunlu.
  return "OZKAN";
}

async function handle(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const requestId = randomUUID();
  const started = Date.now();
  const { path: segments } = await ctx.params;
  try {
    await ensureSeed();
    const m = matchRoute(req.method, segments);
    if (!m) {
      if (pathExists(segments)) throw new ApiError(405, "METHOD_NOT_ALLOWED", `${req.method} bu uçta desteklenmiyor`);
      throw new ApiError(404, "ROUTE_NOT_FOUND", `/v99/${segments.join("/")} bulunamadı`);
    }
    let body: unknown = {};
    if (req.method !== "GET") {
      const raw = await req.text();
      if (raw.trim()) {
        if (containsSecret(raw)) {
          // Kural: .env / token / anahtar hicbir istekte kabul edilmez, hicbir yere yazilmaz.
          throw new ApiError(422, "SECRET_IN_PAYLOAD", "İstek gizli bilgi (anahtar/token/.env) içeriyor; reddedildi ve kaydedilmedi");
        }
        try {
          body = JSON.parse(raw);
        } catch {
          throw new ApiError(400, "INVALID_JSON", "Geçersiz JSON gövdesi");
        }
      }
    }
    const actor = resolveActor(req);
    const data = await m.route.handler({ actor, params: m.params, query: req.nextUrl.searchParams, body });
    logLine("info", "api", { requestId, method: req.method, path: `/v99/${segments.join("/")}`, actor, status: m.route.status ?? 200, ms: Date.now() - started });
    return Response.json({ ok: true, data, requestId }, { status: m.route.status ?? 200 });
  } catch (e) {
    const err = e instanceof ApiError ? e : null;
    if (!err) logLine("error", "api_unhandled", { requestId, error: e instanceof Error ? e.message : "unknown" });
    else logLine("warn", "api_error", { requestId, code: err.code, status: err.status, path: `/v99/${segments.join("/")}` });
    return Response.json(
      {
        ok: false,
        error: {
          code: err?.code ?? "INTERNAL_ERROR",
          message: err?.message ?? "Beklenmeyen sunucu hatası",
          details: err?.details,
          requestId,
        },
      },
      { status: err?.status ?? 500 },
    );
  }
}

export const GET = handle;
export const POST = handle;
