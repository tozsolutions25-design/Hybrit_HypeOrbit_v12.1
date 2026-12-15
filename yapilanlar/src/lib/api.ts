import { z } from "zod";
import { ACTORS, type Actor } from "@/lib/v99";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export function isActor(v: unknown): v is Actor {
  return typeof v === "string" && (ACTORS as readonly string[]).includes(v);
}

/** Yetki kontrolu: rol izin listesinde degilse 403. */
export function requireRole(actor: Actor, allowed: readonly Actor[], what: string): void {
  if (!allowed.includes(actor)) {
    throw new ApiError(403, "FORBIDDEN_ROLE", `${what} için yetkisiz rol: ${actor}. İzinli: ${allowed.join(", ")}`, {
      actor,
      allowed,
    });
  }
}

export function parse<S extends z.ZodTypeAny>(schema: S, data: unknown): z.infer<S> {
  const r = schema.safeParse(data ?? {});
  if (!r.success) {
    throw new ApiError(
      422,
      "VALIDATION_ERROR",
      "İstek gövdesi doğrulanamadı",
      r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    );
  }
  return r.data;
}

export function fail(status: number, code: string, message: string, details?: unknown): never {
  throw new ApiError(status, code, message, details);
}
