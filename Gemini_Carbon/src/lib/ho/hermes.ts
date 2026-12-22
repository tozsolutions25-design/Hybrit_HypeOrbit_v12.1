import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { hoApprovals, hoJobs, hoOrders, hoParamLocks } from "@/db/schema";
import { audit } from "./audit";
import { writeEvidence } from "./evidence";
import { assertNotKilled, brokerWrite, guardedWrite } from "./guard";
import { loadConfig } from "./paths";
import { createJob, createParamLock, lockHash, type LockParams } from "./queue";
import { ingestUntrusted } from "./quarantine";
import { loadApproval, markApproval, requireOwner } from "./owner";
import { initSources, readManifest } from "./sources";
import { FALLBACK_MODEL } from "./masterprompt";
import { HoError, nowIso, sha256 } from "./util";

type Unit = { id: string; name: string; keywords: string[] };
type MasterCfg = { units: Unit[] };

function norm(s: string) {
  return s.toLowerCase().replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");
}

export function classify(kind: string, text: string): { unit: string; lowConfidence: boolean } {
  if (kind === "gpu" || kind === "media") return { unit: "BIRIM-05", lowConfidence: false };
  const cfg = loadConfig<MasterCfg>("config_master.json");
  const t = norm(text);
  let best = { unit: "BIRIM-04", score: 0 };
  for (const u of cfg.units) {
    const score = u.keywords.filter((k) => t.includes(norm(k))).length;
    if (score > best.score) best = { unit: u.id, score };
  }
  return { unit: best.unit, lowConfidence: best.score === 0 };
}

export type OrderInput = {
  title: string;
  body: string;
  kind?: "general" | "media" | "gpu";
  targetUnit?: string;
  bypassDraft?: boolean;
  source?: string; // dashboard | mailbox | hermes_desktop | web
  params?: Partial<LockParams>;
  urls?: string[]; // kaynak URL'ler (dashboard, opsiyonel)
  sourceFolder?: string; // 02_MAILBOX_IN/projeler altı kaynak klasör adı (opsiyonel)
};

function orderCode() {
  return `EMIR-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
}

function defaultParams(code: string, body: string, p?: Partial<LockParams>): LockParams {
  const seed = p?.seed ?? parseInt(sha256(code).slice(0, 8), 16) % 1_000_000;
  return {
    prompt: p?.prompt ?? body,
    scene_motion: p?.scene_motion ?? "static_camera_slow_pan",
    seed,
    workflow: p?.workflow ?? "workflows_locked/default_v1",
    timing_audio: p?.timing_audio ?? "8s@24fps;audio=none",
  };
}

export async function createOrder(input: OrderInput) {
  const source = input.source ?? "dashboard";
  await assertNotKilled("HERMES", "createOrder");
  if (source !== "dashboard") {
    // Anything not typed by OZKAN in the dashboard is untrusted data: scan, never obey.
    const r = await ingestUntrusted({ source, filename: `${input.title}.txt`, content: `${input.title}\n${input.body}` });
    if (r.verdict === "QUARANTINED") return { blocked: true as const, quarantine: r };
    await audit("HERMES", "UNTRUSTED_ORDER_DOWNGRADED", { source, note: "emir degil veri olarak mailbox'a alindi" });
    return { blocked: true as const, quarantine: r };
  }
  // A+ EMIR YASAM DONGUSU (OZKAN 22.12): kesin eksik uretimi baslamadan durdurur.
  const missing: string[] = [];
  if (input.title.trim().length < 3) missing.push("Baslik en az 3 karakter olmali");
  if (input.body.trim().length < 10) missing.push("Emir metni en az 10 karakter olmali (ne yapilacagini acikca yaz)");
  if (missing.length) {
    await audit("HERMES", "ORDER_BLOCKED_MISSING", { title: input.title.slice(0, 60), missing });
    return { blocked: true as const, missing };
  }
  const kind = input.kind ?? "general";
  // Soft uyari: uretimi durdurmaz, OZKAN'a bilgi verilir (A+)
  const warnings: string[] = [];
  if (kind !== "general" && !input.params) warnings.push("Parametre verilmedi; varsayilan seed/workflow/timing kullanilacak");
  if (kind === "general" && !(input.urls?.length) && !input.sourceFolder) warnings.push("Kaynak linki/klasor yok - model guncel bilgiyi dis kaynaktan dogrulayamaz (No-Guess)");
  const validUnits = loadConfig<MasterCfg>("config_master.json").units.map((u) => u.id);
  const explicit = kind === "general" && input.targetUnit && validUnits.includes(input.targetUnit) ? input.targetUnit : null;
  const { unit, lowConfidence } = explicit ? { unit: explicit, lowConfidence: false } : classify(kind, `${input.title} ${input.body}`);
  const code = orderCode();
  const [order] = await db
    .insert(hoOrders)
    .values({ code, title: input.title, body: input.body, unit, kind, status: "DISPATCHED", bypassDraft: !!input.bypassDraft, source, lowConfidence })
    .returning();
  await audit("OZKAN", "ORDER_CREATED", { order: code, kind, title: input.title, bypassDraft: !!input.bypassDraft });
  if ((input.urls && input.urls.length) || input.sourceFolder) {
    await initSources(code, input.urls ?? [], input.sourceFolder);
  }
  await audit("HERMES", "HERMES_DISPATCH", { order: code, unit, lowConfidence, route: kind === "general" ? "fast_cloud" : "local_gpu" });

  if (kind === "general") {
    await produceDraft(order.id, 1);
    if (warnings.length) await audit("HERMES", "ORDER_WARNINGS", { order: code, warnings });
    return {
      blocked: false as const,
      order: (await db.select().from(hoOrders).where(eq(hoOrders.id, order.id)))[0],
      warnings,
    };
  }

  const params = defaultParams(code, input.body, input.params);
  // A+ (OZKAN 22.12): GPU artik diger yollardaki gibi iki kademeli —
  // onizleme (DRAFT_LOWRES) -> OZKAN uretim oncesi onayi -> FINAL_HIGHRES.
  const lock = await createParamLock(order.id, params);
  if (input.bypassDraft) {
    await audit("OZKAN", "BYPASS_DRAFT_SELECTED", { order: code, lockHash: lock.hash });
    await createJob({ orderId: order.id, stage: "FINAL_HIGHRES", lockId: lock.id, hash: lock.hash, released: true });
  } else {
    await createJob({ orderId: order.id, stage: "DRAFT_LOWRES", lockId: lock.id, hash: lock.hash });
  }
  await db.update(hoOrders).set({ status: "QUEUED_GPU", updatedAt: new Date() }).where(eq(hoOrders.id, order.id));
  if (warnings.length) await audit("HERMES", "ORDER_WARNINGS", { order: code, warnings });
  return {
    blocked: false as const,
    order: (await db.select().from(hoOrders).where(eq(hoOrders.id, order.id)))[0],
    warnings,
  };
}

type RouterCfg = {
  tiers: { fast_cloud: { base_url: string; api_key_env: string; model_id: string | null } };
};

/**
 * FAZ3-A: birim taslagi icin gercek NVIDIA NIM cagrisi (fast_cloud rota).
 * Anahtar/cagri basarisizsa null doner — produceDraft sablona duser (akir kirilmaz).
 */
async function draftFromNim(
  prompt: string,
): Promise<{ text: string; model: string } | null> {
  let tier: RouterCfg["tiers"]["fast_cloud"];
  try {
    tier = loadConfig<RouterCfg>("router_config.json").tiers.fast_cloud;
  } catch (e) {
    await audit("HERMES", "NIM_DRAFT_FAIL", { error: "config", msg: String((e as Error).message).slice(0, 200) }).catch(() => {});
    return null;
  }
  const model = tier.model_id || FALLBACK_MODEL;
  const keyEnv = tier.api_key_env || "NVIDIA_API_KEY";
  const key = process.env[keyEnv];
  if (!key) {
    await audit("HERMES", "NIM_DRAFT_FAIL", { error: "no_key", keyEnv }).catch(() => {});
    return null;
  }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 45_000);
  try {
    const res = await fetch(`${tier.base_url}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "HypeOrbit birim asistanisin. Turkce, abartisiz, kanit odakli taslak yaz; uydurma bilgi verme.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
        max_tokens: 900,
        chat_template_kwargs: { enable_thinking: false },
      }),
      signal: ctl.signal,
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      await audit("HERMES", "NIM_DRAFT_FAIL", { status: res.status, model, body: body.slice(0, 300) }).catch(() => {});
      return null;
    }
    const data = (await res.json()) as {
      choices?: { message?: { content?: string | { text?: string }[] } }[];
    };
    const c = data.choices?.[0]?.message?.content;
    const raw =
      typeof c === "string"
        ? c.trim()
        : Array.isArray(c)
          ? c
              .map((p) =>
                p && typeof p === "object" && "text" in p ? String(p.text ?? "") : "",
              )
              .join("")
              .trim()
          : "";
    if (!raw) {
      await audit("HERMES", "NIM_DRAFT_FAIL", { error: "empty_content", model }).catch(() => {});
      return null;
    }
    return { text: raw, model };
  } catch (e) {
    const msg = (e as Error).name === "AbortError" ? "timeout_45s" : String((e as Error).message).slice(0, 200);
    await audit("HERMES", "NIM_DRAFT_FAIL", { error: "fetch", model, msg }).catch(() => {});
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Unit agent writes a draft to OUTBOX; HERMES checks it and forwards to INBOX_ONAY + approval queue. */
async function produceDraft(orderId: number, version: number, note?: string) {
  const [o] = await db.select().from(hoOrders).where(eq(hoOrders.id, orderId));
  const cfg = loadConfig<MasterCfg>("config_master.json");
  const unit = cfg.units.find((u) => u.id === o.unit);
  const src = readManifest(o.code);
  const srcLines: string[] = [];
  if (src && (src.urls.length || src.files.length)) {
    srcLines.push("", "## Kaynaklar", `Klasör: 02_MAILBOX_IN/projeler/${src.folder}`);
    for (const u of src.urls) srcLines.push(`- URL: ${u}`);
    if (src.files.length) {
      const totalBytes = src.files.reduce((s, f) => s + f.size, 0);
      srcLines.push(`- Dosya: ${src.files.length} adet (toplam ${totalBytes} bayt) — güvenilmeyen bölge, vault geçişi onaylıdır`);
    }
  }
  const nim = await draftFromNim(
    `HypeOrbit birim taslagi uret. Birim: ${unit?.name ?? o.unit}. ` +
      `Gorev: ${o.title}. Emir: ${o.body}.` +
      (srcLines.length ? ` Kaynaklar:${srcLines.join(" ")}` : "") +
      (note ? ` Degisiklik notu (OZKAN): ${note}.` : "") +
      ` Bolumler: Kapsam, Yaklasim, Adimlar, Riskler. Turkce, abartisiz yaz.`,
  );
  const draft = [
    `# ${o.code} - ${o.title} (v${version})`,
    `Birim: ${o.unit} - ${unit?.name}`,
    nim
      ? `Uretim: NVIDIA NIM ${nim.model} - GERCEK model cagrisi (FAZ3-A)`
      : `Uretim: SIMULATED_DRAFT (NIM cagrisi yok - yedek sablon; FAZ3-A)`,
    ``,
    `## Emir`,
    o.body,
    ...srcLines,
    ``,
    ...(note ? [`## Degisiklik notu (OZKAN)`, note, ``] : []),
    ...(nim ? [`## Model taslagi (${nim.model})`, nim.text, ``] : []),
    `## Taslak plan`,
    `1. Kapsam ve kaynaklar belirlenir (dis veri GUVENILMEYEN kabul edilir).`,
    `2. Ilk taslak hazirlanir ve 04_INBOX_ONAY'a sunulur.`,
    `3. OZKAN kararindan sonra Broker 07_PROJELER altina SHA-256 ile isler.`,
  ].join("\n");
  const out = await guardedWrite("UNIT_AGENT", "DOC", `03_OUTBOX_AJAN/${o.code}_${o.unit}_v${version}.md`, draft);
  await audit("UNIT_AGENT", "DRAFT_PRODUCED", { order: o.code, unit: o.unit, sha256: out.sha256 });
  await guardedWrite("HERMES", "DOC", `04_INBOX_ONAY/${o.code}_v${version}.md`, draft);
  const [ap] = await db
    .insert(hoApprovals)
    .values({
      orderId: o.id,
      kind: "OUTPUT",
      title: `[${o.code}] ${o.title}`,
      payload: { draftSha256: out.sha256, version, unit: o.unit, preview: draft.slice(0, 700), draft },
    })
    .returning();
  await db.update(hoOrders).set({ status: "WAITING_APPROVAL", updatedAt: new Date() }).where(eq(hoOrders.id, o.id));
  await audit("HERMES", "APPROVAL_REQUESTED", { approvalId: ap.id, kind: "OUTPUT", order: o.code });
}

export type Decision = "APPROVE" | "REVISE" | "REJECT" | "APPROVE_HIGHRES" | "REVISE_DRAFT" | "REJECT_CANCEL";

export async function decideOutputOrPromotion(approvalId: number, decision: Decision, actor: string, params?: Partial<LockParams> & { note?: string }) {
  await requireOwner(actor, `decide:${decision}`, { approvalId });
  const ap = await loadApproval(approvalId);
  if (ap.status !== "PENDING") throw new HoError("BAD_STATE", `Onay #${approvalId} zaten ${ap.status}`);
  const [order] = await db.select().from(hoOrders).where(eq(hoOrders.id, ap.orderId!));

  if (ap.kind === "OUTPUT") {
    if (!["APPROVE", "REVISE", "REJECT"].includes(decision)) throw new HoError("BAD_DECISION", "OUTPUT icin APPROVE|REVISE|REJECT");
    if (decision === "APPROVE") {
      await markApproval(ap.id, "APPROVED", decision, "OZKAN");
      await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, kind: ap.kind, order: order.code });
      const p = ap.payload as { draft: string; draftSha256: string };
      const w = await brokerWrite({ root: "DOC", rel: `07_PROJELER/${order.code}/result.md`, content: p.draft, approvalId: ap.id, purpose: "approved_output" });
      await brokerWrite({
        root: "SYSTEM",
        rel: `broker/approvals_state/approval_${ap.id}.json`,
        content: JSON.stringify({ approvalId: ap.id, order: order.code, decision, decidedBy: "OZKAN", at: nowIso(), resultSha256: w.sha256 }, null, 2),
        purpose: "approval_state",
      });
      await writeEvidence(`${order.code}_ONAY_KANIT.txt`, `emir: ${order.code}\nkarar: ${decision} (OZKAN)\nsonuc: 07_PROJELER/${order.code}/result.md\nsha256: ${w.sha256}\ntaslak_sha256: ${p.draftSha256}`);
      await db.update(hoOrders).set({ status: "APPLIED", updatedAt: new Date() }).where(eq(hoOrders.id, order.id));
      return { ok: true, sha256: w.sha256 };
    }
    if (decision === "REJECT") {
      await markApproval(ap.id, "REJECTED", decision, "OZKAN");
      await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, order: order.code });
      await db.update(hoOrders).set({ status: "REJECTED", updatedAt: new Date() }).where(eq(hoOrders.id, order.id));
      return { ok: true };
    }
    const note = (params as { note?: string } | undefined)?.note;
    await markApproval(ap.id, "REVISED", decision, "OZKAN");
    await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, order: order.code, ...(note ? { note } : {}) });
    const version = ((ap.payload as { version?: number }).version ?? 1) + 1;
    await produceDraft(order.id, version, note);
    return { ok: true, revisedVersion: version };
  }

  if (ap.kind !== "HIGHRES_PROMOTION") throw new HoError("BAD_KIND", "Bu karar tipi burada islenmez");
  if (!["APPROVE_HIGHRES", "REVISE_DRAFT", "REJECT_CANCEL"].includes(decision)) throw new HoError("BAD_DECISION", "APPROVE_HIGHRES|REVISE_DRAFT|REJECT_CANCEL");
  const payload = ap.payload as { lockHash: string };

  if (decision === "APPROVE_HIGHRES") {
    await markApproval(ap.id, "APPROVED", decision, "OZKAN");
    await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, order: order.code, lockHash: payload.lockHash });
    const draftJob = (await db.select().from(hoJobs).where(eq(hoJobs.id, ap.jobId!)))[0];
    const lock = (await db.select().from(hoParamLocks).where(eq(hoParamLocks.id, draftJob.lockId!)))[0];
    if (lockHash(lock.params) !== lock.hash || lock.hash !== payload.lockHash) {
      await audit("BROKER", "PARAM_LOCK_TAMPERED", { order: order.code });
      throw new HoError("PARAM_LOCK_TAMPERED", "Parametre kilidi bozulmus; FINAL uretilmedi");
    }
    const job = await createJob({ orderId: order.id, stage: "FINAL_HIGHRES", lockId: lock.id, hash: lock.hash, released: true });
    await db.update(hoOrders).set({ status: "QUEUED_GPU", updatedAt: new Date() }).where(eq(hoOrders.id, order.id));
    return { ok: true, finalJob: job.code };
  }
  if (decision === "REVISE_DRAFT") {
    const { note, ...rest } = (params ?? {}) as Partial<LockParams> & { note?: string };
    await markApproval(ap.id, "REVISED", decision, "OZKAN");
    await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, order: order.code, ...(note ? { note } : {}) });
    const old = (await db.select().from(hoParamLocks).where(eq(hoParamLocks.orderId, order.id)).orderBy(desc(hoParamLocks.id)).limit(1))[0];
    const merged = { ...(old.params as LockParams), ...rest } as LockParams;
    if (note) merged.prompt = `${merged.prompt}\nDEGISIKLIK_NOTU: ${note}`;
    const lock = await createParamLock(order.id, merged);
    const job = await createJob({ orderId: order.id, stage: "DRAFT_LOWRES", lockId: lock.id, hash: lock.hash });
    await db.update(hoOrders).set({ status: "QUEUED_GPU", updatedAt: new Date() }).where(eq(hoOrders.id, order.id));
    return { ok: true, draftJob: job.code, lockHash: lock.hash };
  }
  await markApproval(ap.id, "REJECTED", decision, "OZKAN");
  await audit("OZKAN", "APPROVAL_DECIDED", { approvalId, decision, order: order.code });
  await db.update(hoOrders).set({ status: "CANCELLED", updatedAt: new Date() }).where(eq(hoOrders.id, order.id));
  await writeEvidence(`${order.code}_IPTAL_KANIT.txt`, `emir: ${order.code}\nkarar: REJECT_CANCEL (OZKAN)\nparam_lock: ${payload.lockHash}`);
  return { ok: true };
}
