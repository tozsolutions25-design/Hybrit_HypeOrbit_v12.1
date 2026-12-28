import { NextResponse } from "next/server";
import { fail, boot, ownerOk } from "@/lib/ho/api";
import { recentAudit, verifyChain } from "@/lib/ho/audit";
import { decide } from "@/lib/ho/decisions";
import { createOrder } from "@/lib/ho/hermes";
import { environmentAudit } from "@/lib/ho/health";
import { optimizePrompt } from "@/lib/ho/masterprompt";
import { getVaultSnapshot, listOutputs, readOutputRaw, readSafeFile } from "@/lib/ho/inspect";
import { openTicket, runSandbox } from "@/lib/ho/opencode";
import { listNotebooks, weekendMeeting } from "@/lib/ho/notebooks";
import { decideQuarantine, ingestUntrusted } from "@/lib/ho/quarantine";
import { release, setMode, setOffline } from "@/lib/ho/queue";
import { recoverFromStop, triggerStop } from "@/lib/ho/sentinel";
import { addUrls, getOrderSources, listFolders, scanFolder, uploadFiles } from "@/lib/ho/sources";
import { latestSim, resetToBlank, runFullSimulation } from "@/lib/ho/sim";
import { dashboardState, listEvidence, readEvidence } from "@/lib/ho/state";
import { addNote, archiveWeek, fridaySummary, graphify, verifyGraph } from "@/lib/ho/weekly";
import { realWorkerTick } from "@/lib/ho/worker";
import { ensureAutoTick } from "@/lib/ho/autotick";
import { isoWeek } from "@/lib/ho/util";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

type Ctx = { params: Promise<{ action: string }> };

export async function GET(req: Request, ctx: Ctx) {
  boot();
  if (!ownerOk(req)) return NextResponse.json({ error: "yetkisiz" }, { status: 401 });
  ensureAutoTick();
  const { action } = await ctx.params;
  const url = new URL(req.url);
  try {
    switch (action) {
      case "state":
        return NextResponse.json(await dashboardState());
      case "audit": {
        const rows = await recentAudit(120);
        const chain = url.searchParams.get("verify") ? await verifyChain() : null;
        return NextResponse.json({ rows, chain });
      }
      case "env":
        return NextResponse.json({ items: await environmentAudit() });
      case "evidence": {
        const f = url.searchParams.get("file");
        if (!f) return NextResponse.json({ files: listEvidence() });
        const txt = readEvidence(f);
        return txt === null ? NextResponse.json({ error: "yok" }, { status: 404 }) : new NextResponse(txt, { headers: { "content-type": "text/plain; charset=utf-8" } });
      }
      case "vault":
        return NextResponse.json(getVaultSnapshot());
      case "file": {
        if (url.searchParams.get("raw")) {
          const relRaw = url.searchParams.get("rel") ?? "";
          const r = readOutputRaw(relRaw);
          if (!r) return NextResponse.json({ error: "Dosya bulunamadi veya erisim engellendi" }, { status: 404 });
          const headers: Record<string, string> = { "content-type": r.mime, "cache-control": "no-store" };
          if (url.searchParams.get("download")) {
            const name = relRaw.split("/").pop() || "cikti";
            const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
            headers["content-disposition"] =
              `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`;
          }
          return new NextResponse(new Uint8Array(r.buf), { headers });
        }
        const root = url.searchParams.get("root") ?? "DOC";
        const rel = url.searchParams.get("rel") ?? "";
        const f = readSafeFile(root, rel);
        return f ? NextResponse.json(f) : NextResponse.json({ error: "Dosya bulunamadi veya erisim engellendi" }, { status: 404 });
      }
      case "outputs":
        return NextResponse.json({ files: listOutputs() });
      case "graph":
        return NextResponse.json(await verifyGraph().catch(() => ({ checked: 0, mismatches: [] })));
      case "sim":
        return NextResponse.json({ latest: await latestSim() });
      case "sources": {
        const op = url.searchParams.get("op");
        if (op === "folders") return NextResponse.json({ folders: listFolders() });
        const code = url.searchParams.get("code");
        if (!code) return NextResponse.json({ error: "code gerekli" }, { status: 400 });
        return NextResponse.json(getOrderSources(code));
      }
      case "notebooks":
        return NextResponse.json(listNotebooks(url.searchParams.get("week") ?? undefined));
      default:
        return NextResponse.json({ error: "bilinmeyen" }, { status: 404 });
    }
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: Request, ctx: Ctx) {
  boot();
  if (!ownerOk(req)) return NextResponse.json({ error: "yetkisiz" }, { status: 401 });
  ensureAutoTick();
  const { action } = await ctx.params;
   
  const b: any = await req.json().catch(() => ({}));
  try {
    switch (action) {
      case "order": {
        const r = await createOrder({
          title: String(b.title ?? "").slice(0, 200),
          body: String(b.body ?? "").slice(0, 8000),
          kind: b.kind,
          targetUnit: typeof b.targetUnit === "string" && b.targetUnit ? b.targetUnit : undefined,
          bypassDraft: !!b.bypassDraft,
          params: b.params && typeof b.params === "object" ? b.params : undefined,
          urls: Array.isArray(b.urls) ? b.urls.map(String).slice(0, 20) : undefined,
          sourceFolder: typeof b.sourceFolder === "string" && b.sourceFolder ? b.sourceFolder : undefined,
          source: "dashboard",
        });
        return NextResponse.json(r);
      }
      case "optimize-prompt":
        return NextResponse.json(
          await optimizePrompt({ kind: String(b.kind ?? "general"), text: String(b.text ?? "").slice(0, 12000) }),
        );
      case "sources": {
        const op = String(b.op ?? "");
        const code = String(b.code ?? "");
        if (op === "add-url") return NextResponse.json(await addUrls(code, b.urls));
        if (op === "scan") return NextResponse.json(await scanFolder(code, typeof b.folder === "string" ? b.folder : undefined));
        if (op === "upload") return NextResponse.json(await uploadFiles(code, b.files));
        return NextResponse.json({ error: "op" }, { status: 400 });
      }
      case "decide":
        return NextResponse.json(await decide(Number(b.id), String(b.decision), "OZKAN", b.params));
      case "mode":
        await setMode(String(b.mode), "OZKAN");
        return NextResponse.json({ ok: true });
      case "release":
        await release(String(b.job), "OZKAN");
        return NextResponse.json({ ok: true });
      case "gamer": {
        if (b.op === "tick") return NextResponse.json(await realWorkerTick());
        if (b.op === "online") {
          return NextResponse.json(
            { error: "GAMER online yalniz gercek worker heartbeat ile degistirilebilir", code: "GAMER_ONLINE_MANUAL_BLOCKED" },
            { status: 400 },
          );
        }
        if (b.op === "offline") {
          await setOffline("dashboard");
          return NextResponse.json({ ok: true });
        }
        return NextResponse.json({ error: "op" }, { status: 400 });
      }
      case "stop":
        return NextResponse.json(await triggerStop("OZKAN", String(b.reason ?? "dashboard STOP")));
      case "recover":
        return NextResponse.json(await recoverFromStop("OZKAN"));
      case "ingest":
        return NextResponse.json(await ingestUntrusted({ source: String(b.source ?? "external_file"), filename: String(b.filename ?? "girdi.txt"), content: String(b.content ?? "") }));
      case "quarantine":
        return NextResponse.json(await decideQuarantine(Number(b.id), String(b.action ?? "")));
      case "note":
        return NextResponse.json(await addNote({ week: String(b.week ?? isoWeek(new Date())), unit: String(b.unit), tag: b.tag, title: String(b.title), content: String(b.content) }));
      case "friday":
        return NextResponse.json(await fridaySummary(String(b.week ?? isoWeek(new Date()))));
      case "notebook_meeting":
        return NextResponse.json(await weekendMeeting(String(b.week ?? isoWeek(new Date()))));
      case "archive":
        return NextResponse.json(await archiveWeek(String(b.week)));
      case "graphify": {
        const g = await graphify();
        return NextResponse.json({ ok: true, nodeCount: g.nodes.length, edgeCount: g.edges.length, sha256: g.sha256 });
      }
      case "ticket":
        return NextResponse.json(await openTicket({ kind: b.kind === "NEW_MODULE" ? "NEW_MODULE" : "FAULT", title: String(b.title), description: String(b.description ?? ""), requestedBy: "OZKAN" }));
      case "sandbox":
        return NextResponse.json(await runSandbox(String(b.ticket)));
      case "sim-run": {
        const r = await runFullSimulation();
        return NextResponse.json({ allPass: r.allPass, reportRel: r.reportRel, reportSha256: r.reportSha256 });
      }
      case "reset":
        await resetToBlank();
        return NextResponse.json({ ok: true });
      default:
        return NextResponse.json({ error: "bilinmeyen" }, { status: 404 });
    }
  } catch (e) {
    return fail(e);
  }
}
