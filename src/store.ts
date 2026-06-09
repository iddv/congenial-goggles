import seed from "../data/seed.json";
import type { Tenant, Tool, Task } from "./types";

/**
 * The in-memory data layer for Conductor.
 *
 * This is the ONLY persistence in the service: every collection lives in
 * process memory and is rebuilt from `data/seed.json` on start (and on
 * `reset()`, which the test-suite uses between cases).
 *
 * You are free to add helper methods here, or to read/write the public Maps
 * directly from your route handlers — whichever you find cleaner.
 */
class Store {
  /** Tenants keyed by tenant id. */
  readonly tenants = new Map<string, Tenant>();
  /** Tools keyed by tool id. */
  readonly tools = new Map<string, Tool>();
  /** Tasks keyed by task id. */
  readonly tasks = new Map<string, Task>();

  /** Secondary index: api token -> tenant id, for auth lookups. */
  private readonly tokenIndex = new Map<string, string>();

  constructor() {
    this.load();
  }

  private load(): void {
    for (const t of seed.tenants as Array<Omit<Tenant, "creditsRemaining">>) {
      const tenant: Tenant = { ...t, creditsRemaining: t.creditBudget };
      this.tenants.set(tenant.id, tenant);
      this.tokenIndex.set(tenant.apiToken, tenant.id);
    }
    for (const tool of seed.tools as Tool[]) {
      this.tools.set(tool.id, tool);
    }
    for (const task of (seed.tasks ?? []) as Task[]) {
      this.tasks.set(task.id, task);
    }
  }

  /** Resolve an API token to its tenant, or `undefined` if unknown. */
  getTenantByToken(token: string): Tenant | undefined {
    const tenantId = this.tokenIndex.get(token);
    return tenantId ? this.tenants.get(tenantId) : undefined;
  }

  /** Wipe and reload all collections from the seed. Used by tests. */
  reset(): void {
    this.tenants.clear();
    this.tools.clear();
    this.tasks.clear();
    this.tokenIndex.clear();
    this.load();
  }
}

/** Process-wide singleton store. */
export const store = new Store();
