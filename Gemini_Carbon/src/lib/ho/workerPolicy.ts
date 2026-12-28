export type ClaimRenderMode = "real" | "simulated" | "unsupported";

const REAL_RENDER_STAGES = new Set(["DRAFT_LOWRES", "FINAL_HIGHRES"]);

/** Only the two media stages have a real AgentBridge/ComfyUI render path. */
export function canUseRealRender(stage: string): boolean {
  return REAL_RENDER_STAGES.has(stage);
}

/**
 * Production mode must fail closed: an unsupported stage is never converted
 * into a simulated render just to make the job appear complete.
 */
export function renderModeForClaim(stage: string, real: boolean): ClaimRenderMode {
  if (!real) return "simulated";
  return canUseRealRender(stage) ? "real" : "unsupported";
}
