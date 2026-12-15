export type KillSwitch = "ARMED" | "STOPPED";

export interface SystemState {
  killSwitch: KillSwitch;
  gamerOnline: boolean;
  gamerMode: "auto_pull" | "manual_release";
  gamerHeartbeat: string | null;
  lastRunId: string | null;
}

export interface TaskRow {
  id: number;
  ref: string;
  title: string;
  body: string | null;
  kind: string;
  unit: string | null;
  status: string;
  source: string;
  params: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalRow {
  id: number;
  ref: string;
  taskId: number | null;
  jobRef: string | null;
  type: string;
  title: string;
  status: string;
  payload: Record<string, unknown> | null;
  previewPath: string | null;
  lockHash: string | null;
  createdAt: string;
  decidedAt: string | null;
  decisionNote: string | null;
}

export interface JobRow {
  id: number;
  ref: string;
  taskId: number | null;
  title: string;
  stage: string;
  mode: string;
  params: Record<string, unknown> | null;
  lockHash: string | null;
  draftHash: string | null;
  finalHash: string | null;
  draftPath: string | null;
  finalPath: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuditRow {
  id: number;
  ts: string;
  runId: string | null;
  actor: string;
  action: string;
  target: string;
  detail: string | null;
  prev: string;
  sha: string;
}

export interface QRow {
  id: number;
  ref: string;
  filename: string;
  reason: string;
  status: string;
  excerpt: string | null;
  createdAt: string;
}

export interface TestRow {
  id: number;
  runId: string;
  code: string;
  name: string;
  status: string;
  durationMs: number;
  detail: string[] | null;
  sha: string | null;
  createdAt: string;
}

export interface Evidence {
  name: string;
  rel: string;
  sha: string;
  bytes: number;
  mtime: string;
}

export interface StateResponse {
  ok: boolean;
  state: SystemState;
  units: Record<string, { name: string; scope: string }>;
  tasks: TaskRow[];
  approvals: ApprovalRow[];
  jobs: JobRow[];
  audit: AuditRow[];
  quarantine: QRow[];
  tests: TestRow[];
  lastRunId: string | null;
  kv: { key: string; value: unknown }[];
  evidence: Evidence[];
  treeCount: number;
  tree: string[];
  auditSha: string | null;
  serverTime: string;
}

export interface CmdResponse {
  ok: boolean;
  error?: string;
  notes?: string[];
  created?: Record<string, unknown>;
  result?: Record<string, unknown>;
  state?: string;
  suite?: {
    runId: string;
    passed: number;
    failed: number;
    evidencePath: string;
    evidenceSha: string;
    results: {
      code: string;
      name: string;
      status: string;
      durationMs: number;
      detail: string[];
      sha: string;
    }[];
  };
}
