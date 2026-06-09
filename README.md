# Conductor

A back-end service for an AI-agent platform. **Conductor** accepts *tasks* — a
tenant asking us to run a *tool* (web search, an LLM completion, code execution,
image generation, …) — meters those tasks against each tenant's prepaid
**credit budget**, and records them so they can be listed and inspected.

This repository is a **starter**: a small, working Express + TypeScript service
with a couple of endpoints already implemented. Your job is to extend it.

> ⏱️ **Time-boxed (~60 min).** This spec intentionally contains more than you can
> finish in the time. **How you scope, prioritise, and sequence the work is part
> of what we're assessing** — we'd rather see the core done cleanly with clear
> reasoning than everything done half-way. Talk us through your decisions as you
> go.

---

## Please read this whole file before writing any code.

## Tech stack

- **Node.js 22**, **TypeScript**, **Express 4**
- **Vitest** + **supertest** for tests
- All state is **in-memory** — there is no database. The data layer
  (`src/store.ts`) loads `data/seed.json` on start and resets between tests.

## Getting started

```bash
npm install
npm run dev        # starts the server on http://localhost:3000 (watch mode)
npm test           # runs the test suite (vitest)
npm run test:watch # re-runs tests on change
npm run typecheck  # tsc --noEmit
```

Quick manual check once the server is up:

```bash
curl localhost:3000/health
curl localhost:3000/tools
curl -X POST localhost:3000/tasks \
  -H 'Authorization: Bearer sk_live_acme_7f3a9c2b' \
  -H 'Content-Type: application/json' \
  -d '{ "toolId": "web_search", "input": { "query": "hello" } }'
```

## Project layout

```
src/
  index.ts                 # server bootstrap (listen)
  app.ts                   # builds the Express app, wires up routes  ← see how things connect
  store.ts                 # in-memory data layer (tenants, tools, tasks) + reset()
  types.ts                 # domain types
  auth.ts                  # authenticate() middleware                ← STUB, you implement
  routes/
    tools.ts               # GET /tools — fully implemented reference
    tasks.ts               # task endpoints                          ← STUBS, you implement
  middleware/
    errorHandler.ts        # ApiError + central error handler (provided)
    asyncHandler.ts        # wrap async handlers so errors propagate (provided)
data/
  seed.json                # tenants, tools, and some historical tasks
test/
  health.test.ts           # provided, passes out of the box
  tasks.acceptance.test.ts # the contract for your work — fails until you implement it
```

## Domain model

- **Tenant** — a customer. Has an `apiToken`, a `creditBudget`, a live
  `creditsRemaining` balance, and a `ratePerSecond` limit.
- **Tool** — something a task can invoke. Has a `creditCost` and an `enabled`
  flag.
- **Task** — one invocation of a tool by a tenant. Has a `status`
  (`queued` → `running` → `succeeded`/`failed`), the `input` payload, and how
  many `creditsCharged`.

### Seed data you can use

| Tenant   | API token                  | Budget | Rate/s |
| -------- | -------------------------- | ------ | ------ |
| Acme     | `sk_live_acme_7f3a9c2b`    | 500    | 5      |
| Globex   | `sk_live_globex_4d8e1f6a`  | 200    | 2      |
| Initech  | `sk_live_initech_9b2c5a0d` | 50     | 1      |

Tools include `web_search` (5), `llm_completion` (10), `data_extract` (8),
`code_exec` (15), `image_gen` (25), `send_email` (2), and `legacy_scrape` (4,
**disabled**).

---

## Your task

Authentication is currently a stub and the task endpoints all return `501`.
Implement the following. The acceptance suite in
`test/tasks.acceptance.test.ts` describes the expected behaviour.

### Core

1. **Authentication** (`src/auth.ts`)
   Bearer-token auth: read `Authorization: Bearer <token>`, resolve it to a
   tenant, attach it to the request, and continue. Reject missing/unknown
   tokens. Everything under `/tasks` is already wired to go through this.

2. **Submit a task** — `POST /tasks`
   Body: `{ "toolId": string, "input": unknown }`. Validate the input. The tool
   must exist (and consider what to do if it's disabled). Charge the tool's
   `creditCost` against the tenant's `creditsRemaining`; reject if they can't
   afford it. On success create a `queued` task and return it with `201`.

3. **List tasks** — `GET /tasks`
   Return the **authenticated tenant's** tasks only. Support filtering by
   `?status=`. (Pagination is a stretch goal — see below.)

4. **Fetch a task** — `GET /tasks/:id`
   Return one task. `404` if it doesn't exist; a tenant must not be able to read
   another tenant's task.

### Stretch (pick what the time allows — you are not expected to do them all)

5. **Rate limiting** — limit task submission to each tenant's `ratePerSecond`
   (a token-bucket is a natural fit). Return `429` with a `Retry-After`.
6. **Idempotency** — accept an `Idempotency-Key` header on `POST /tasks` so a
   retried request returns the original task instead of creating/charging twice.
7. **Lifecycle & refunds** — a way to move a task to `succeeded`/`failed`, and
   refund credits on failure.
8. **Usage summary** — e.g. `GET /usage`: tasks run, credits spent/remaining.

### Deliberately unspecified

Some things are left for you to decide and justify — for example: the exact
error-response shape, whether an unknown vs disabled tool is `404` vs `422`,
whether credits are *reserved* then *settled* or simply *charged* up front, and
which pagination style to use. Make a pragmatic call, keep it consistent, and be
ready to explain it.

---

## How you'll be assessed

- **Scoping & prioritisation** — did you do the right things in the right order?
- **Pragmatic decision-making** — sensible calls on the ambiguous bits.
- **Clean, working code** — correct, readable, consistent with the codebase.
- **Quick execution** — a working vertical slice beats a perfect unfinished one.
- **Communication** — think out loud; explain trade-offs.
- **Use of AI** — you're encouraged to use AI tooling, but stay in control:
  understand, review, and improve what it produces. Don't one-shot it.

Good luck — and remember to **read before you code**.
