export type TaskStatus = "queued" | "running" | "succeeded" | "failed";

export interface Tenant {
  id: string;
  name: string;
  apiToken: string;
  /** Total credits granted to this tenant. */
  creditBudget: number;
  /** Credits left to spend. Initialised from `creditBudget` on load. */
  creditsRemaining: number;
  /** Sustained task-submission rate allowed for this tenant (requests/second). */
  ratePerSecond: number;
}

export interface Tool {
  id: string;
  name: string;
  /** Credits charged each time this tool is invoked. */
  creditCost: number;
  enabled: boolean;
}

export interface Task {
  id: string;
  tenantId: string;
  toolId: string;
  status: TaskStatus;
  /** Arbitrary, tool-specific input payload supplied by the caller. */
  input: unknown;
  creditsCharged: number;
  /** ISO-8601 timestamp. */
  createdAt: string;
  /** Set when the caller supplied an Idempotency-Key (stretch goal). */
  idempotencyKey?: string;
}
