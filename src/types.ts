export type TaskStatus = "queued" | "running" | "succeeded" | "failed" | "canceled";

export type Scope = "read" | "write";

export type PlanId = "free" | "pro" | "enterprise";

export interface Tenant {
  id: string;
  name: string;
  plan: PlanId;
  /** Total credits granted. */
  creditBudget: number;
  /** Credits left to spend. Initialised from `creditBudget` on load. */
  creditsRemaining: number;
  /** Sustained submission rate (tokens/second) for the token-bucket limiter. */
  ratePerSecond: number;
  /** Maximum burst (bucket capacity) for the limiter. */
  burst: number;
}

export interface ApiKey {
  key: string;
  tenantId: string;
  scope: Scope;
}

export interface Tool {
  id: string;
  name: string;
  creditCost: number;
  enabled: boolean;
}

export interface Task {
  id: string;
  tenantId: string;
  toolId: string;
  status: TaskStatus;
  input: unknown;
  creditsCharged: number;
  createdAt: string;
  updatedAt: string;
  idempotencyKey?: string;
}

/** Immutable historical usage record. Powers GET /usage analytics. */
export interface UsageEvent {
  id: string;
  tenantId: string;
  toolId: string;
  taskId: string;
  status: TaskStatus;
  creditsCharged: number;
  latencyMs: number;
  /** ISO-8601 UTC timestamp. */
  timestamp: string;
}
