import { NextResponse } from "next/server";
import { db } from "@/db";
import { approvals, queueJobs, tasks } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import {
  assertArmed,
  audit,
  brokerWrite,
  getSystemState,
  gamerTick,
  lockParamsFile,
  nowIso,
  paramLock,
  releaseJob,
  routeUnit,
  setKv,
  sha256,
  stamp,
  UNITS,
  writeFileScoped,
} from "@/lib/hypeorbit";
import { runSuite } from "@/lib/vtests";

export const dynamic = "force-dynamic";

type Body = {
  action: string;
  payload?: Record<string, unknown>;
};

async function pushApproval(input: {
  taskId?: number;
  jobRef?: string;
  type: string;
  title: string;
  payload: Record<string, unknown>;
  previewPath?: string;
  lockHash?: string;
}) {
  const ref = `APR-${stamp()}-${Math.floor(Math.random() * 900 + 100)}`;
  const rows = await db
    .insert(approvals)
    .values({
      ref,
      taskId: input.taskId ?? null,
      jobRef: input.jobRef ?? null,
      type: input.type,
      title: input.title,
      status: "WAITING",
      payload: input.payload,
      previewPath: input.previewPath ?? null,
      lockHash: input.lockHash ?? null,
    })
    .returning();
  await audit({
    actor: "hermes",
    action: "ONAY_KUYRUGU",
    target: ref,
    detail: `${input.type} | ${input.title}`,
  });
  return rows[0];
}

/** TOZ-GAMER isci simulasyonu: CLAIMED isleri DRAFT_LOWRES'e cevirir. */
async function workerTick(): Promise<string[]> {
  const notes: string[] = [];
  const claimed = await db
    .select()
    .from(queueJobs)
    .where(eq(queueJobs.stage, "CLAIMED"))
    .orderBy(queueJobs.id)
    .limit(3);

  for (const job of claimed) {
    const params = (job.params ?? {}) as Record<string, unknown>;
    const res = (params.draftResolution as string) ?? "832x480";
    const body = `DRAFT_LOWRES ${job.ref}\nparam_lock=${job.lockHash}\nresolution=${res}\nworker=TOZ-GAMER/worker_agent\ngenerated=${nowIso()}\n`;
    const w = writeFileScoped(
      `E__LOCAL/gpu_work/stage1_lowres/${job.ref}_draft.png.txt`,
      body,
    );
    const sha = "sha" in w ? w.sha : sha256(body);
    await db
      .update(queueJobs)
      .set({
        stage: "WAITING_APPROVAL",
        draftHash: sha,
        draftPath: `E__LOCAL/gpu_work/stage1_lowres/${job.ref}_draft.png.txt`,
        updatedAt: new Date(),
      })
      .where(eq(queueJobs.id, job.id));
    await pushApproval({
      taskId: job.taskId ?? undefined,
      jobRef: job.ref,
      type: "HIGHRES_PROMOTION",
      title: `${job.ref} - ${job.title} (DRAFT_LOWRES onizleme)`,
      payload: {
        draftHash: sha,
        lockHash: job.lockHash,
        resolution: res,
        params,
      },
      previewPath: `E__LOCAL/gpu_work/stage1_lowres/${job.ref}_draft.png.txt`,
      lockHash: job.lockHash ?? undefined,
    });
    if (job.taskId) {
      await db
        .update(tasks)
        .set({ status: "WAITING_APPROVAL", updatedAt: new Date() })
        .where(eq(tasks.id, job.taskId));
    }
    await audit({
      actor: "worker_agent",
      action: "DRAFT_LOWRES_URETILDI",
      target: job.ref,
      detail: `sha256=${sha} res=${res}`,
    });
    notes.push(`${job.ref}: DRAFT_LOWRES hazir (sha ${sha.slice(0, 12)}...)`);
  }
  return notes;
}

async function promoteHighres(approvalRef: string, note?: string) {
  const rows = await db
    .select()
    .from(approvals)
    .where(eq(approvals.ref, approvalRef))
    .limit(1);
  if (!rows.length) throw new Error("Onay kaydi bulunamadi");
  const apr = rows[0];
  if (apr.status === "APPROVED") throw new Error("Onay zaten verilmis");
  if (apr.status !== "WAITING") throw new Error(`Onay durumu: ${apr.status}`);
  if (!apr.jobRef) throw new Error("HIGHRES_PROMOTION icin isRef yok");

  const jobRows = await db
    .select()
    .from(queueJobs)
    .where(eq(queueJobs.ref, apr.jobRef))
    .limit(1);
  if (!jobRows.length) throw new Error("Is bulunamadi");
  const job = jobRows[0];

  const params = (job.params ?? {}) as Record<string, unknown>;
  const relock = paramLock(params);
  if (job.lockHash && relock !== job.lockHash) {
    await db
      .update(queueJobs)
      .set({ stage: "BLOCKED", updatedAt: new Date() })
      .where(eq(queueJobs.id, job.id));
    throw new Error("PARAM_LOCK_ BOZULDU - terfi engellendi");
  }

  await db
    .update(approvals)
    .set({
      status: "APPROVED",
      decidedAt: new Date(),
      decisionNote: note ?? "APPROVE_HIGHRES",
    })
    .where(eq(approvals.id, apr.id));

  const finalRes = (params.finalResolution as string) ?? "1920x1080";
  const body = `FINAL_HIGHRES ${job.ref}\nparam_lock=${relock}\nresolution=${finalRes}\nseed=${params.seed ?? "-"}\nworkflow=${params.workflow ?? "-"}\ngenerated=${nowIso()}\n`;
  const w = writeFileScoped(
    `E__LOCAL/gpu_work/stage2_highres/${job.ref}_final.png.txt`,
    body,
  );
  const sha = "sha" in w ? w.sha : sha256(body);

  await db
    .update(queueJobs)
    .set({
      stage: "DONE",
      finalHash: sha,
      finalPath: `E__LOCAL/gpu_work/stage2_highres/${job.ref}_final.png.txt`,
      updatedAt: new Date(),
    })
    .where(eq(queueJobs.id, job.id));

  const sealed = await brokerWrite({
    actor: "broker",
    relPath: `D__HYPEORBIT_Doc/06_MEDYA_VE_VERI/final_highres/${job.ref}_kanit.txt`,
    content: `${body}sha256=${sha}\nonay=${apr.ref}\nlock_eslesti=${relock === job.lockHash}\n`,
    force: true,
  });

  if (job.taskId) {
    await db
      .update(tasks)
      .set({ status: "COMPLETED", updatedAt: new Date() })
      .where(eq(tasks.id, job.taskId));
  }

  await audit({
    actor: "ozkan",
    action: "APPROVE_HIGHRES",
    target: job.ref,
    detail: `lock=${relock} final_sha256=${sha} kanit=${sealed.code}`,
  });
  return { sha, lock: relock, evidence: sealed };
}

async function decideTaskPublish(
  approvalRef: string,
  decision: "APPROVE" | "REVISE" | "REJECT",
  note?: string,
) {
  const rows = await db
    .select()
    .from(approvals)
    .where(eq(approvals.ref, approvalRef))
    .limit(1);
  if (!rows.length) throw new Error("Onay kaydi bulunamadi");
  const apr = rows[0];

  if (decision === "APPROVE") {
    await db
      .update(approvals)
      .set({ status: "APPROVED", decidedAt: new Date(), decisionNote: note ?? "ONAY" })
      .where(eq(approvals.id, apr.id));
    const out = await brokerWrite({
      actor: "broker",
      relPath: `D__HYPEORBIT_Doc/04_INBOX_ONAY/${apr.ref}_karar.txt`,
      content: `KARAR: ONAY\nonay=${apr.ref}\nkonu=${apr.title}\nkarar_zamani=${nowIso()}\nnot=${note ?? "-"}\n`,
      force: true,
    });
    if (apr.taskId) {
      await db
        .update(tasks)
        .set({ status: "COMPLETED", updatedAt: new Date() })
        .where(eq(tasks.id, apr.taskId));
    }
    await audit({
      actor: "ozkan",
      action: "ONAY_VERILDI",
      target: apr.ref,
      detail: `${apr.title} kanit=${out.code} sha256=${out.sha ?? ""}`,
    });
    return { sha: out.sha, code: out.code };
  }

  if (decision === "REVISE") {
    await db
      .update(approvals)
      .set({ status: "REVISED", decidedAt: new Date(), decisionNote: note ?? "REVIZE" })
      .where(eq(approvals.id, apr.id));
    if (apr.taskId) {
      await db
        .update(tasks)
        .set({ status: "DRAFT_READY", updatedAt: new Date() })
        .where(eq(tasks.id, apr.taskId));
    }
    if (apr.jobRef) {
      await db
        .update(queueJobs)
        .set({ stage: "QUEUED", updatedAt: new Date() })
        .where(eq(queueJobs.ref, apr.jobRef));
    }
    await audit({
      actor: "ozkan",
      action: "REVIZE_ISTENDI",
      target: apr.ref,
      detail: note ?? "REVISE_DRAFT",
    });
    return { sha: null, code: "REVISED" };
  }

  await db
    .update(approvals)
    .set({ status: "REJECTED", decidedAt: new Date(), decisionNote: note ?? "RED" })
    .where(eq(approvals.id, apr.id));
  if (apr.taskId) {
    await db
      .update(tasks)
      .set({ status: "CANCELLED", updatedAt: new Date() })
      .where(eq(tasks.id, apr.taskId));
  }
  if (apr.jobRef) {
    await db
      .update(queueJobs)
      .set({ stage: "CANCELLED", updatedAt: new Date() })
      .where(eq(queueJobs.ref, apr.jobRef));
  }
  await audit({
    actor: "ozkan",
    action: "RED_EDILDI",
    target: apr.ref,
    detail: note ?? "REJECT_CANCEL",
  });
  return { sha: null, code: "REJECTED" };
}

async function sealVaultEntry(approvalRef: string, note?: string) {
  const rows = await db
    .select()
    .from(approvals)
    .where(eq(approvals.ref, approvalRef))
    .limit(1);
  if (!rows.length) throw new Error("Onay kaydi bulunamadi");
  const apr = rows[0];
  const payload = (apr.payload ?? {}) as Record<string, string>;
  const noteRel = payload.noteRel ?? "";
  const week = payload.week ?? "2026-W50";

  const { readFileScoped } = await import("@/lib/hypeorbit");
  const noteBody = noteRel ? readFileScoped(noteRel) : null;
  if (!noteBody) throw new Error("Haftalik not bulunamadi (DOGRULANAMADI)");
  const noteSha = sha256(noteBody);

  await db
    .update(approvals)
    .set({
      status: "APPROVED",
      decidedAt: new Date(),
      decisionNote: note ?? "ONAY_VAULT",
    })
    .where(eq(approvals.id, apr.id));

  const sealed = await brokerWrite({
    actor: "broker",
    relPath: `D__HYPEORBIT_Doc/01_VAULT/01_Icerik_Medya_Marka/${week}_${apr.ref}.md`,
    content: `${noteBody}\n---\nKUNYE\nsha256(not)=${noteSha}\nonay=${apr.ref}\nkarar=${note ?? "ONAY_VAULT"}\n`,
    force: true,
  });
  await brokerWrite({
    actor: "broker",
    relPath: `D__HYPEORBIT_Doc/01_VAULT/00_Haftalik_Not_Defterleri/ARSIV/${week}_${apr.ref}.md`,
    content: noteBody,
    force: true,
  });

  const graphPath = "D__HYPEORBIT_Doc/05_GRAPH/graph_haritasi.json";
  const { readFileScoped: rf } = await import("@/lib/hypeorbit");
  let graph: Record<string, unknown> = { nodes: [], edges: [], generatedAt: nowIso() };
  const gRaw = rf(graphPath);
  if (gRaw) {
    try {
      graph = JSON.parse(gRaw);
    } catch {
      /* yeni baslat */
    }
  }
  const nodes = (graph.nodes as unknown[]) ?? [];
  const edges = (graph.edges as unknown[]) ?? [];
  nodes.push({ id: apr.ref, label: apr.title, type: "vault_onayli", sha: noteSha });
  edges.push({ from: week, to: apr.ref, rel: "vault_onay" });
  graph = { ...graph, generatedAt: nowIso(), source: "01_VAULT", nodes, edges };
  const gw = await brokerWrite({
    actor: "graphify",
    relPath: graphPath,
    content: JSON.stringify(graph, null, 2),
    force: true,
  });
  await audit({
    actor: "broker",
    action: "VAULT_ISLENDI",
    target: apr.ref,
    detail: `sha256(not)=${noteSha} graph=${gw.code}`,
  });
  return { sha: noteSha, graph: gw.code };
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "GECERSIZ_JSON" }, { status: 400 });
  }
  const p = (body.payload ?? {}) as Record<string, never>;
  const runId = "DASHBOARD";

  try {
    switch (body.action) {
      case "create_task": {
        await assertArmed();
        const title = String(p.title ?? "").trim();
        if (!title) throw new Error("Baslik bos olamaz");
        const kind = (p.kind as string) === "MEDIA" ? "MEDIA" : "TASK";
        const unit = routeUnit(title, String(p.body ?? ""));
        const ref = `TSK-${stamp()}-${Math.floor(Math.random() * 900 + 100)}`;
        const rows = await db
          .insert(tasks)
          .values({
            ref,
            title,
            body: String(p.body ?? ""),
            kind,
            unit,
            status: "QUEUED",
            source: "DASHBOARD",
            params: { runId },
          })
          .returning();
        await audit({
          actor: "ozkan_dashboard",
          action: "EMIR_ALINDI",
          target: ref,
          detail: `${title} -> ${unit}`,
        });
        await db
          .update(tasks)
          .set({ status: "ROUTED", updatedAt: new Date() })
          .where(eq(tasks.id, rows[0].id));
        await audit({
          actor: "hermes",
          action: "BIRIME_DAGITILDI",
          target: ref,
          detail: `${unit} - ${UNITS[unit]?.name ?? ""}`,
        });

        if (kind === "MEDIA") {
          const jobRef = `JOB-${stamp()}`;
          const params = {
            prompt: title,
            seed: Math.floor(Math.random() * 9_000_000) + 100_000,
            workflow: "sdxl_locked_recipe",
            draftResolution: "832x480",
            finalResolution: "1920x1080",
            ...(typeof p.params === "object" && p.params ? p.params : {}),
          };
          const lock = lockParamsFile(jobRef, params);
          const st = await getSystemState();
          await db.insert(queueJobs).values({
            ref: jobRef,
            taskId: rows[0].id,
            title,
            stage: st.gamerOnline ? "QUEUED" : "QUEUED",
            mode: st.gamerMode,
            params,
            lockHash: lock.lockHash,
          });
          await db
            .update(tasks)
            .set({ status: "QUEUED", updatedAt: new Date() })
            .where(eq(tasks.id, rows[0].id));
          await audit({
            actor: "queue_manager",
            action: "KUYRUGA_ALINDI",
            target: jobRef,
            detail: `gamer=${st.gamerOnline ? "ONLINE" : "OFFLINE"} lock=${lock.lockHash.slice(0, 16)}`,
          });
          return NextResponse.json({
            ok: true,
            created: { ref, unit, jobRef, stage: "QUEUED", lockHash: lock.lockHash },
          });
        }

        const outbox = await brokerWrite({
          actor: "hermes",
          relPath: `D__HYPEORBIT_Doc/03_OUTBOX_AJAN/${ref}_taslak.md`,
          content: `# ${ref} taslak\n\nBirim: ${unit}\nKonu: ${title}\nDurum: DRAFT_READY\nUretim: hermes_orchestrator / model=nemotron-fast\n`,
        });
        await db
          .update(tasks)
          .set({ status: "DRAFT_READY", updatedAt: new Date() })
          .where(eq(tasks.id, rows[0].id));
        const apr = await pushApproval({
          taskId: rows[0].id,
          type: "TASK_PUBLISH",
          title: `${ref} - ${title}`,
          payload: { outbox: outbox.path ?? "", sha: outbox.sha ?? "" },
          previewPath: outbox.path ?? undefined,
        });
        await db
          .update(tasks)
          .set({ status: "WAITING_APPROVAL", updatedAt: new Date() })
          .where(eq(tasks.id, rows[0].id));
        return NextResponse.json({
          ok: true,
          created: { ref, unit, approval: apr.ref, draftSha: outbox.sha },
        });
      }

      case "decide": {
        const ref = String(p.ref ?? "");
        const decision = String(p.decision ?? "APPROVE") as
          | "APPROVE"
          | "REVISE"
          | "REJECT";
        const note = p.note ? String(p.note) : undefined;
        const rows = await db
          .select()
          .from(approvals)
          .where(eq(approvals.ref, ref))
          .limit(1);
        if (!rows.length) throw new Error("Onay kaydi bulunamadi");
        const type = rows[0].type;
        if (type === "HIGHRES_PROMOTION") {
          if (decision !== "APPROVE") {
            const r = await decideTaskPublish(ref, decision, note);
            return NextResponse.json({ ok: true, result: r });
          }
          const r = await promoteHighres(ref, note);
          return NextResponse.json({ ok: true, result: r });
        }
        if (type === "VAULT_ENTRY") {
          if (decision !== "APPROVE") {
            const r = await decideTaskPublish(ref, decision, note);
            return NextResponse.json({ ok: true, result: r });
          }
          const r = await sealVaultEntry(ref, note ?? "ONAY_VAULT");
          return NextResponse.json({ ok: true, result: r });
        }
        const r = await decideTaskPublish(ref, decision, note);
        return NextResponse.json({ ok: true, result: r });
      }

      case "gamer": {
        if (typeof p.online === "boolean") {
          await setKv("gamer_online", p.online);
          if (p.online) await setKv("gamer_heartbeat", nowIso());
          await audit({
            actor: "operator",
            action: p.online ? "GAMER_ONLINE" : "GAMER_OFFLINE",
            target: "TOZ-GAMER",
            detail: `E:/LOCAL worker_agent ${p.online ? "baglandi" : "kapandi"}`,
          });
        }
        if (p.mode === "auto_pull" || p.mode === "manual_release") {
          await setKv("gamer_mode", p.mode);
          await audit({
            actor: "operator",
            action: "KUYRUK_MODU",
            target: "TOZ-GAMER",
            detail: p.mode,
          });
        }
        const notes = p.online === true ? (await gamerTick()).notes : [];
        const workerNotes = await workerTick();
        return NextResponse.json({ ok: true, notes: [...notes, ...workerNotes] });
      }

      case "pull": {
        const t = await gamerTick();
        const w = await workerTick();
        return NextResponse.json({ ok: true, notes: [...t.notes, ...w] });
      }

      case "release": {
        const r = await releaseJob(String(p.ref ?? ""));
        if (!r.ok) return NextResponse.json({ ok: false, error: r.message });
        const w = await workerTick();
        return NextResponse.json({ ok: true, notes: [r.message, ...w] });
      }

      case "stop": {
        await setKv("kill_switch", "STOPPED");
        await audit({
          actor: "sentinel",
          action: "KILL_SWITCH_STOP",
          target: "system",
          detail: "Dashboard STOP butonu ile acil durdurma",
        });
        return NextResponse.json({ ok: true, state: "STOPPED" });
      }

      case "resume": {
        await setKv("kill_switch", "ARMED");
        await audit({
          actor: "ozkan",
          action: "KILL_SWITCH_RESUME",
          target: "system",
          detail: "Kontrollu geri alma",
        });
        return NextResponse.json({ ok: true, state: "ARMED" });
      }

      case "run_tests": {
        const r = await runSuite();
        return NextResponse.json({ ok: true, suite: r });
      }

      default:
        return NextResponse.json(
          { ok: false, error: `BILINMEYEN_KOMUT: ${body.action}` },
          { status: 400 },
        );
    }
  } catch (e) {
    const msg = (e as Error).message;
    await audit({
      actor: "system",
      action: "KOMUT_HATASI",
      target: body.action,
      detail: msg,
    }).catch(() => undefined);
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}
