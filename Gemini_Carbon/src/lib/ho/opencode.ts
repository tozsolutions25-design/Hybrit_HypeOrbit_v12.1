import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { hoApprovals, hoTickets } from "@/db/schema";
import { audit } from "./audit";
import { brokerWrite, guardedWrite } from "./guard";
import { rootDir } from "./paths";
import { loadApproval, markApproval, requireOwner } from "./owner";
import { HoError, nowIso, sha256 } from "./util";

export async function openTicket(args: { kind: "FAULT" | "NEW_MODULE"; title: string; description: string; requestedBy: string }) {
  const code = `TKT-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
  const [t] = await db.insert(hoTickets).values({ code, kind: args.kind, title: args.title, status: "OPEN" }).returning();
  await guardedWrite("OPENCODE", "SYSTEM", `opencode_ops/active_tickets/${code}.json`, JSON.stringify({ code, ...args, at: nowIso() }, null, 2));
  await audit("OPENCODE", "TICKET_OPENED", { ticket: code, kind: args.kind, requestedBy: args.requestedBy });
  return t;
}

const BUGGY = `// SIMULE ARIZALI SERVIS: kuyruk gecikme hesabi (ms) - hatali surum
export function avgLatency(samples) {
  return samples.reduce((a, b) => a + b, 0) / (samples.length + 1); // HATA: +1
}
`;
const FIXED = `// OPENCODE DUZELTMESI: bos dizi korumasi eklendi, bolen duzeltildi
export function avgLatency(samples) {
  if (!Array.isArray(samples) || samples.length === 0) return 0;
  return samples.reduce((a, b) => a + b, 0) / samples.length;
}
`;
const TEST = (mod: string) => `import { avgLatency } from "./${mod}";
const cases = [[[10, 20, 30], 20], [[5], 5], [[], 0]];
let fail = 0;
for (const [input, expected] of cases) {
  const got = avgLatency(input);
  const ok = Math.abs(got - expected) < 1e-9;
  console.log((ok ? "PASS" : "FAIL") + " avgLatency(" + JSON.stringify(input) + ") = " + got + " beklenen " + expected);
  if (!ok) fail++;
}
process.exit(fail ? 1 : 0);
`;

function runNode(cwd: string, file: string) {
  try {
    const out = execFileSync(process.execPath, [file], { cwd, timeout: 15000, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { PATH: process.env.PATH ?? "" } as unknown as NodeJS.ProcessEnv });
    return { code: 0, out };
  } catch (e) {
    const err = e as { status?: number; stdout?: string; stderr?: string };
    return { code: err.status ?? 1, out: (err.stdout ?? "") + (err.stderr ?? "") };
  }
}

/** OpenCode works only inside opencode_ops/sandbox_work/<ticket>; promotion requires OZKAN approval. */
export async function runSandbox(ticketCode: string) {
  const dir = path.join(rootDir("SYSTEM"), "opencode_ops", "sandbox_work", ticketCode);
  const relBase = `opencode_ops/sandbox_work/${ticketCode}`;
  await guardedWrite("OPENCODE", "SYSTEM", `${relBase}/service_buggy.mjs`, BUGGY);
  await guardedWrite("OPENCODE", "SYSTEM", `${relBase}/service_fixed.mjs`, FIXED);
  await guardedWrite("OPENCODE", "SYSTEM", `${relBase}/test_buggy.mjs`, TEST("service_buggy.mjs"));
  await guardedWrite("OPENCODE", "SYSTEM", `${relBase}/test_fixed.mjs`, TEST("service_fixed.mjs"));
  const before = runNode(dir, "test_buggy.mjs");
  const after = runNode(dir, "test_fixed.mjs");
  const pass = before.code !== 0 && after.code === 0;
  const proof = [
    `ticket: ${ticketCode}`,
    `ortam : izole sandbox_work (canli dosyaya dokunulmadi)`,
    `--- ARIZA TESTI (hatali surum, beklenen: FAIL) exit=${before.code}`,
    before.out.trim(),
    `--- DUZELTME TESTI (duzeltilmis surum, beklenen: PASS) exit=${after.code}`,
    after.out.trim(),
    `sonuc : ${pass ? "PASS (ariza yeniden uretildi ve duzeltme dogrulandi)" : "FAIL"}`,
  ].join("\n");
  const w = await guardedWrite("OPENCODE", "SYSTEM", `opencode_ops/test_proofs/${ticketCode}_proof.txt`, proof + "\n");
  await db
    .update(hoTickets)
    .set({ status: pass ? "TESTED_AWAITING_APPROVAL" : "TEST_FAILED", proofPath: `opencode_ops/test_proofs/${ticketCode}_proof.txt`, proofSha256: w.sha256 })
    .where(eq(hoTickets.code, ticketCode));
  await audit("OPENCODE", "SANDBOX_TEST", { ticket: ticketCode, pass, proofSha256: w.sha256, brokenExit: before.code, fixedExit: after.code });
  let approvalId: number | null = null;
  if (pass) {
    const [ap] = await db
      .insert(hoApprovals)
      .values({ kind: "OPENCODE_PROMOTION", title: `[${ticketCode}] OpenCode duzeltmesi canliya alinsin mi?`, payload: { ticket: ticketCode, proofSha256: w.sha256, fixedSha256: sha256(FIXED), preview: proof.slice(0, 500) } })
      .returning();
    approvalId = ap.id;
    await audit("HERMES", "APPROVAL_REQUESTED", { approvalId, kind: "OPENCODE_PROMOTION", ticket: ticketCode });
  }
  return { pass, proofSha256: w.sha256, brokenExit: before.code, fixedExit: after.code, approvalId };
}

export async function decidePromotion(approvalId: number, decision: "APPROVE" | "REJECT", actor: string) {
  await requireOwner(actor, `opencode:${decision}`, { approvalId });
  const ap = await loadApproval(approvalId);
  if (ap.kind !== "OPENCODE_PROMOTION" || ap.status !== "PENDING") throw new HoError("BAD_STATE", "Gecersiz onay");
  const ticket = (ap.payload as { ticket: string }).ticket;
  if (decision === "REJECT") {
    await markApproval(ap.id, "REJECTED", decision, "OZKAN");
    await db.update(hoTickets).set({ status: "REJECTED" }).where(eq(hoTickets.code, ticket));
    await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, ticket });
    return { ok: true };
  }
  await markApproval(ap.id, "APPROVED", decision, "OZKAN");
  await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, ticket });
  const src = path.join(rootDir("SYSTEM"), "opencode_ops", "sandbox_work", ticket, "service_fixed.mjs");
  const w = await brokerWrite({ root: "SYSTEM", rel: `core/hermes_orchestrator/${ticket}_latency_service.mjs`, content: fs.readFileSync(src), approvalId: ap.id, purpose: "opencode_promotion" });
  await db.update(hoTickets).set({ status: "LIVE" }).where(eq(hoTickets.code, ticket));
  return { ok: true, sha256: w.sha256 };
}
