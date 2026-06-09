import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { store } from "../src/store";

/**
 * Acceptance tests for the work described in the README.
 *
 * These FAIL against the starter repo (the endpoints return 501) and should go
 * green as you implement each task. They encode the contract we expect; if you
 * make a deliberate, defensible choice that differs from a specific assertion,
 * say so out loud — we care more about your reasoning than about matching every
 * status code exactly.
 *
 * `beforeEach` resets the in-memory store so each test starts from the seed.
 */
beforeEach(() => store.reset());

const ACME = "sk_live_acme_7f3a9c2b";
const GLOBEX = "sk_live_globex_4d8e1f6a";
const INITECH = "sk_live_initech_9b2c5a0d";

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

describe("1. Authentication", () => {
  it("rejects a request with no token (401)", async () => {
    const res = await request(createApp()).get("/tasks");
    expect(res.status).toBe(401);
  });

  it("rejects a request with an unknown token (401)", async () => {
    const res = await request(createApp()).get("/tasks").set(auth("sk_live_not_a_real_token"));
    expect(res.status).toBe(401);
  });
});

describe("2. Submit a task — POST /tasks", () => {
  it("creates a queued task and charges the tool's credit cost (201)", async () => {
    const res = await request(createApp())
      .post("/tasks")
      .set(auth(ACME))
      .send({ toolId: "web_search", input: { query: "hello" } });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      tenantId: "tenant_acme",
      toolId: "web_search",
      status: "queued",
      creditsCharged: 5,
    });
    expect(res.body.id).toBeTruthy();
    expect(typeof res.body.createdAt).toBe("string");
  });

  it("rejects a missing toolId (400)", async () => {
    const res = await request(createApp()).post("/tasks").set(auth(ACME)).send({ input: {} });
    expect(res.status).toBe(400);
  });

  it("rejects an unknown toolId (400 or 404)", async () => {
    const res = await request(createApp())
      .post("/tasks")
      .set(auth(ACME))
      .send({ toolId: "nope", input: {} });
    expect([400, 404]).toContain(res.status);
  });

  it("deducts credits so the balance is enforced across requests (402 when exhausted)", async () => {
    const app = createApp();
    // Initech has a 50-credit budget; image_gen costs 25 → the 3rd must fail.
    const first = await request(app).post("/tasks").set(auth(INITECH)).send({ toolId: "image_gen", input: {} });
    const second = await request(app).post("/tasks").set(auth(INITECH)).send({ toolId: "image_gen", input: {} });
    const third = await request(app).post("/tasks").set(auth(INITECH)).send({ toolId: "image_gen", input: {} });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(third.status).toBe(402);
  });
});

describe("3. List tasks — GET /tasks", () => {
  it("returns only the authenticated tenant's tasks", async () => {
    const app = createApp();
    await request(app).post("/tasks").set(auth(ACME)).send({ toolId: "web_search", input: {} });
    await request(app).post("/tasks").set(auth(GLOBEX)).send({ toolId: "llm_completion", input: {} });

    const res = await request(app).get("/tasks").set(auth(ACME));
    expect(res.status).toBe(200);

    const tasks = res.body.tasks ?? res.body;
    expect(Array.isArray(tasks)).toBe(true);
    expect(tasks.length).toBeGreaterThan(0);
    for (const t of tasks) expect(t.tenantId).toBe("tenant_acme");
  });
});

describe("4. Fetch a task — GET /tasks/:id", () => {
  it("returns 404 for a task that does not exist", async () => {
    const res = await request(createApp()).get("/tasks/task_does_not_exist").set(auth(ACME));
    expect(res.status).toBe(404);
  });

  it("does not leak another tenant's task (403 or 404)", async () => {
    const app = createApp();
    const created = await request(app)
      .post("/tasks")
      .set(auth(GLOBEX))
      .send({ toolId: "llm_completion", input: {} });

    const res = await request(app).get(`/tasks/${created.body.id}`).set(auth(ACME));
    expect([403, 404]).toContain(res.status);
  });
});

/**
 * Stretch goals. Not required, and you are NOT expected to complete them all in
 * the time box — choosing which to attempt (and saying why) is part of the
 * exercise. Implement any of these by turning the `it.todo` into a real test,
 * or just demonstrate them via the API and talk through your approach.
 */
describe("stretch goals", () => {
  it.todo("rate-limits task submission per tenant (429 + Retry-After)");
  it.todo("honours an Idempotency-Key header so retries don't double-charge");
  it.todo("paginates GET /tasks via limit/offset (or a cursor)");
  it.todo("exposes a per-tenant usage summary (e.g. GET /usage)");
  it.todo("refunds credits when a task ends in a failed state");
});
