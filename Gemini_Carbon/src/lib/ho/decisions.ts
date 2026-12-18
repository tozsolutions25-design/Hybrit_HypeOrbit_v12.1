import { loadApproval } from "./owner";
import { decideOutputOrPromotion, type Decision } from "./hermes";
import { decideFriday, type FridayDecision } from "./weekly";
import { decideNotebookBatch } from "./notebooks";
import { decidePromotion } from "./opencode";
import { HoError } from "./util";
import type { LockParams } from "./queue";

/** Single entry for every owner decision. Each handler enforces actor === OZKAN. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function decide(approvalId: number, decision: string, actor: string, params?: Partial<LockParams> & { dropItems?: number[] }): Promise<any> {
  const ap = await loadApproval(approvalId);
  switch (ap.kind) {
    case "OUTPUT":
    case "HIGHRES_PROMOTION":
      return decideOutputOrPromotion(approvalId, decision as Decision, actor, params);
    case "VAULT":
    case "SKILL":
      return decideFriday(approvalId, decision as FridayDecision, actor);
    case "VAULT_BATCH":
      return decideNotebookBatch(approvalId, decision, actor, params);
    case "OPENCODE_PROMOTION":
      return decidePromotion(approvalId, decision === "APPROVE" ? "APPROVE" : "REJECT", actor);
    default:
      throw new HoError("BAD_KIND", `Bilinmeyen onay tipi ${ap.kind}`);
  }
}
