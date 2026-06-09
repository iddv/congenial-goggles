import seed from "../data/seed.json";
import eventsData from "../data/events.json";
import type { Tenant, Tool, Task, ApiKey, UsageEvent } from "./types";

/**
 * The in-memory data layer for Conductor.
 *
 * This is the ONLY persistence in the service. Everything is rebuilt from the
 * seed files on start (and on `reset()`).
 *
 *  - `tenants`, `tools`, `tasks`  — mutable collections keyed by id.
 *  - `events`                     — immutable historical usage log (analytics).
 *  - api keys                     — resolved via `getApiKey()`.
 *
 * Add helper methods here or read the Maps directly from handlers — your call.
 */
class Store {
  readonly tenants = new Map<string, Tenant>();
  readonly tools = new Map<string, Tool>();
  readonly tasks = new Map<string, Task>();

  /** Immutable historical usage records. Do not mutate. */
  readonly events: readonly UsageEvent[] = [];

  /** Secondary index: api key string -> ApiKey record (tenant + scope). */
  private readonly keyIndex = new Map<string, ApiKey>();

  constructor() {
    this.load();
  }

  private load(): void {
    for (const t of seed.tenants as Array<Omit<Tenant, "creditsRemaining">>) {
      this.tenants.set(t.id, { ...t, creditsRemaining: t.creditBudget });
    }
    for (const k of seed.apiKeys as ApiKey[]) {
      this.keyIndex.set(k.key, k);
    }
    for (const tool of seed.tools as Tool[]) {
      this.tools.set(tool.id, tool);
    }
    for (const task of (seed.tasks ?? []) as Task[]) {
      this.tasks.set(task.id, { ...task });
    }
    (this as { events: readonly UsageEvent[] }).events = eventsData as UsageEvent[];
  }

  /** Resolve an API key string to its record (tenant + scope), or undefined. */
  getApiKey(key: string): ApiKey | undefined {
    return this.keyIndex.get(key);
  }

  /** Wipe and reload all mutable collections from the seed. Used by tests. */
  reset(): void {
    this.tenants.clear();
    this.tools.clear();
    this.tasks.clear();
    this.keyIndex.clear();
    this.load();
  }
}

export const store = new Store();
