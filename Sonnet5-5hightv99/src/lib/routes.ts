import type { Actor } from "@/lib/v99";
import { db } from "@/db";
import { agents } from "@/db/schema";
import {
  createTask,
  decideApproval,
  gateStatus,
  getTaskDetail,
  listApprovals,
  listTasks,
  reassignTask,
  requestApproval,
  taskEvent,
} from "@/lib/services/tasks";
import {
  addCandidate,
  addEntry,
  fridayDecision,
  getWeekly,
  graphLinks,
  ingestVault,
  preApprove,
  rebuildIndex,
  registerSkill,
  resetArchive,
} from "@/lib/services/notebooks";
import {
  createBak,
  createBrief,
  createIntake,
  incidentRootCause,
  prepareRelease,
  queryAudit,
  queueGpuJob,
  recordEvidence,
  releaseHalt,
  sentinelHalt,
  setGpuJobStatus,
  setIntakeState,
  telemetry,
  upsertCustomer,
} from "@/lib/services/ops";

export type RouteCtx = {
  actor: Actor;
  params: Record<string, string>;
  query: URLSearchParams;
  body: unknown;
};

export type RouteDef = {
  method: "GET" | "POST";
  path: string; // /v99 oneki olmadan
  group: string;
  summary: string;
  roles: string;
  status?: number;
  handler: (c: RouteCtx) => Promise<unknown>;
};

export const ROUTES: RouteDef[] = [
  // 1. Orkestrasyon
  { method: "POST", path: "/orchestrator/tasks", group: "1. Orkestrasyon (HERMES A1)", summary: "Yeni görev oluştur ve BIRIM-01..05'e ata", roles: "HERMES, OZKAN", status: 201, handler: (c) => createTask(c.actor, c.body) },
  { method: "GET", path: "/orchestrator/tasks", group: "1. Orkestrasyon (HERMES A1)", summary: "Görev listesi (unit/lifecycle/status filtresi)", roles: "herkes", handler: (c) => listTasks({ unit: c.query.get("unit") ?? undefined, lifecycle: c.query.get("lifecycle") ?? undefined, status: c.query.get("status") ?? undefined }) },
  { method: "GET", path: "/orchestrator/tasks/{task_id}", group: "1. Orkestrasyon (HERMES A1)", summary: "Görev durumu, bağımlılıklar, 12 maddelik teslim", roles: "herkes", handler: (c) => getTaskDetail(c.params.task_id) },
  { method: "POST", path: "/orchestrator/tasks/{task_id}/reassign", group: "1. Orkestrasyon (HERMES A1)", summary: "Öncelik / birim güncelle (fallback)", roles: "HERMES, OZKAN", handler: (c) => reassignTask(c.actor, c.params.task_id, c.body) },
  { method: "POST", path: "/orchestrator/tasks/{task_id}/events", group: "1. Orkestrasyon (HERMES A1)", summary: "Durum makinesi: START / HANDOVER / REVIEW / FAIL / CANCEL (ek uç)", roles: "birim sahibi, HERMES, OZKAN(CANCEL)", handler: (c) => taskEvent(c.actor, c.params.task_id, c.body) },
  { method: "GET", path: "/agents", group: "1. Orkestrasyon (HERMES A1)", summary: "Ajan/birim kayıtları (ek uç)", roles: "herkes", handler: async () => db.select().from(agents) },
  // 2. Onay
  { method: "POST", path: "/approvals/a2/requests", group: "2. A2 onay kapıları", summary: "A2 onay talebi aç", roles: "herkes (talep), karar OZKAN", status: 201, handler: (c) => requestApproval(c.actor, c.body) },
  { method: "GET", path: "/approvals/a2", group: "2. A2 onay kapıları", summary: "A2 talepleri (state filtresi) (ek uç)", roles: "herkes", handler: (c) => listApprovals(c.query.get("state") ?? undefined) },
  { method: "POST", path: "/approvals/a2/{approval_id}/decision", group: "2. A2 onay kapıları", summary: "OZKAN nihai kararı (ONAY/RED)", roles: "yalnızca OZKAN", handler: (c) => decideApproval(c.actor, c.params.approval_id, c.body) },
  { method: "GET", path: "/broker/gate-status", group: "2. A2 onay kapıları", summary: "Broker: onay/kanıt/kural uygunluğu (?taskCode=)", roles: "herkes", handler: (c) => gateStatus(c.query.get("taskCode")) },
  // 3. Defter / Cuma
  { method: "GET", path: "/notebooks/weekly/{unit_code}", group: "3. Defter, Cuma çift kapı", summary: "Haftalık defter + Vault adayları", roles: "herkes", handler: (c) => getWeekly(c.params.unit_code) },
  { method: "POST", path: "/notebooks/weekly/{unit_code}/entries", group: "3. Defter, Cuma çift kapı", summary: "Kanıtlı defter girdisi ekle (ek uç)", roles: "ilgili birim, HERMES", status: 201, handler: (c) => addEntry(c.actor, c.params.unit_code, c.body) },
  { method: "POST", path: "/notebooks/weekly/{unit_code}/candidates", group: "3. Defter, Cuma çift kapı", summary: "Vault/Skill adayı ekle (ek uç)", roles: "ilgili birim, HERMES", status: 201, handler: (c) => addCandidate(c.actor, c.params.unit_code, c.body) },
  { method: "POST", path: "/friday/pre-approve", group: "3. Defter, Cuma çift kapı", summary: "1. Kapı: HERMES ön onay süzmesi", roles: "yalnızca HERMES", handler: (c) => preApprove(c.actor, c.body) },
  { method: "POST", path: "/friday/decision", group: "3. Defter, Cuma çift kapı", summary: "2. Kapı: OZKAN final kararı (ek uç)", roles: "yalnızca OZKAN", handler: (c) => fridayDecision(c.actor, c.body) },
  { method: "POST", path: "/friday/reset-archive", group: "3. Defter, Cuma çift kapı", summary: "Silmeden arşivle, 5 yeni defter aç, doğrula", roles: "HERMES, BIRIM-05", handler: (c) => resetArchive(c.actor) },
  // 4. Vault / Skill / Graph
  { method: "POST", path: "/vault/ingest", group: "4. Vault, Skill, Graphify", summary: "3. Kontrol (BIRIM-05) sonrası Vault'a işle", roles: "yalnızca BIRIM-05", status: 201, handler: (c) => ingestVault(c.actor, c.body) },
  { method: "POST", path: "/skills/register", group: "4. Vault, Skill, Graphify", summary: "Onaylı beceriyi 02_SKILL altına kaydet", roles: "yalnızca BIRIM-05", status: 201, handler: (c) => registerSkill(c.actor, c.body) },
  { method: "POST", path: "/graph/rebuild-index", group: "4. Vault, Skill, Graphify", summary: "Graphify ilişki grafını yenile (OPENCODE düğümsüz)", roles: "HERMES, BIRIM-05, OZKAN", handler: (c) => rebuildIndex(c.actor) },
  { method: "GET", path: "/graph/links/{node_id}", group: "4. Vault, Skill, Graphify", summary: "Düğüm bağlantıları + ortak Vault adayları", roles: "herkes", handler: (c) => graphLinks(decodeURIComponent(c.params.node_id)) },
  // 5. Musteri
  { method: "POST", path: "/intake/requests", group: "5. Müşteri ve gelen iş (BIRIM-03)", summary: "Gelen iş/talep kaydı", roles: "BIRIM-03, HERMES, OZKAN", status: 201, handler: (c) => createIntake(c.actor, c.body) },
  { method: "POST", path: "/intake/requests/{code}/state", group: "5. Müşteri ve gelen iş (BIRIM-03)", summary: "Gelen iş durumunu ilerlet (ek uç)", roles: "BIRIM-03, HERMES, OZKAN", handler: (c) => setIntakeState(c.actor, c.params.code, c.body) },
  { method: "POST", path: "/customers/accounts", group: "5. Müşteri ve gelen iş (BIRIM-03)", summary: "Müşteri/hesap kaydı (dış iletişim A2)", roles: "BIRIM-03, HERMES, OZKAN", handler: (c) => upsertCustomer(c.actor, c.body) },
  { method: "POST", path: "/deliverables/evidence", group: "5. Müşteri ve gelen iş (BIRIM-03)", summary: "Onaylı proje/teslim kanıtı", roles: "BIRIM-03, BIRIM-05, HERMES, OZKAN", status: 201, handler: (c) => recordEvidence(c.actor, c.body) },
  // 6. Uretim
  { method: "POST", path: "/media/briefs", group: "6. Üretim ve yerel GPU", summary: "İçerik/marka/kampanya/render briefi", roles: "BIRIM-01, BIRIM-04, HERMES", status: 201, handler: (c) => createBrief(c.actor, c.body) },
  { method: "POST", path: "/web-saas/releases/prepare", group: "6. Üretim ve yerel GPU", summary: "Sürüm paketi hazırla (üretim → A2)", roles: "BIRIM-02, HERMES", status: 201, handler: (c) => prepareRelease(c.actor, c.body) },
  { method: "POST", path: "/gpu/jobs/queue", group: "6. Üretim ve yerel GPU", summary: "TOZ-GAMER GPU işini kuyruğa al", roles: "BIRIM-04, HERMES", status: 201, handler: (c) => queueGpuJob(c.actor, c.body) },
  { method: "POST", path: "/gpu/jobs/{job_id}/status", group: "6. Üretim ve yerel GPU", summary: "Worker durum bildirimi (ek uç)", roles: "BIRIM-04", handler: (c) => setGpuJobStatus(c.actor, c.params.job_id, c.body) },
  { method: "GET", path: "/gpu/telemetry", group: "6. Üretim ve yerel GPU", summary: "GPU/CPU/RAM/disk metrikleri (gerçek, host)", roles: "herkes", handler: () => telemetry() },
  // 7. Guvenlik
  { method: "POST", path: "/sentinel/halt", group: "7. Güvenlik, Sentinel, .bak", summary: "DUR sinyali + izolasyon kaydı", roles: "BIRIM-05, OZKAN", status: 201, handler: (c) => sentinelHalt(c.actor, c.body) },
  { method: "POST", path: "/sentinel/halts/{halt_id}/release", group: "7. Güvenlik, Sentinel, .bak", summary: "DUR kaldır (HERMES onayı) (ek uç)", roles: "HERMES, OZKAN", handler: (c) => releaseHalt(c.actor, c.params.halt_id, c.body) },
  { method: "POST", path: "/backups/bak/create", group: "7. Güvenlik, Sentinel, .bak", summary: ".bak yedeği + SHA-256 doğrulama", roles: "yalnızca BIRIM-05", status: 201, handler: (c) => createBak(c.actor, c.body) },
  { method: "POST", path: "/incidents/root-cause", group: "7. Güvenlik, Sentinel, .bak", summary: "Arıza/kök neden (rutin ≤3 deneme)", roles: "BIRIM-05, HERMES", status: 201, handler: (c) => incidentRootCause(c.actor, c.body) },
  { method: "GET", path: "/audit/events", group: "7. Güvenlik, Sentinel, .bak", summary: "Denetim kayıtları (?actor&entityType&level&action&limit)", roles: "herkes", handler: (c) => queryAudit(c.query) },
];

export function matchRoute(method: string, segments: string[]) {
  for (const r of ROUTES) {
    if (r.method !== method) continue;
    const parts = r.path.split("/").filter(Boolean);
    if (parts.length !== segments.length) continue;
    const params: Record<string, string> = {};
    let ok = true;
    parts.forEach((p, i) => {
      if (p.startsWith("{")) params[p.slice(1, -1)] = segments[i];
      else if (p !== segments[i]) ok = false;
    });
    if (ok) return { route: r, params };
  }
  return null;
}

export function pathExists(segments: string[]) {
  return ROUTES.some((r) => {
    const parts = r.path.split("/").filter(Boolean);
    return parts.length === segments.length && parts.every((p, i) => p.startsWith("{") || p === segments[i]);
  });
}
