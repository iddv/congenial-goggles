# Conductor

A back-end service for an AI-agent platform. **Conductor** lets tenants run
*tools* (web search, LLM completions, code execution, image generation, …) as
*tasks*, meters those tasks against a prepaid **credit budget** and a per-tenant
**rate limit**, exposes the task lifecycle, and reports **usage analytics** over
a historical event log.

This repo is a **starter**: a small working Express + TypeScript service. Your
job is to extend it.

> ⏱️ **Time-boxed (~60 min). This spec is intentionally larger than you can
> finish — even with AI.** You are **not** expected to complete everything.
> **Scoping, sequencing, and knowing what to cut are a core part of the
> assessment.** A correct, clean vertical slice beats broad half-working code.
> Think out loud and justify your decisions.
>
> 🧪 **There is no test harness for the work below.** You get this README and a
> dataset — derive the contract, implement it, and verify it yourself (curl,
> a scratch script, or tests you write). This mirrors how the real task works.

## Please read this entire file before writing any code.

## Tech stack

- **Node.js 22**, **TypeScript**, **Express 4**, **Vitest** (+ supertest) available.
- All state is **in-memory** (`src/store.ts`), rebuilt from `data/*.json` on start.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000 (watch mode)
npm run typecheck  # tsc --noEmit
npm test           # only baseline smoke tests ship; add your own as you like
```

```bash
curl localhost:3000/health
curl localhost:3000/tools
curl -X POST localhost:3000/tasks \
  -H 'Authorization: Bearer sk_live_acme_write_7f3a9c2b' \
  -H 'Content-Type: application/json' \
  -d '{ "toolId": "web_search", "input": { "query": "hello" } }'
```

## Project layout

```
src/
  app.ts                 # builds the app, wires routes ← see how things connect
  store.ts               # in-memory data: tenants, tools, tasks, events + reset()
  types.ts               # domain types
  auth.ts                # authenticate() ← STUB, you implement
  routes/
    tools.ts             # GET /tools — implemented reference
    tasks.ts             # task endpoints ← STUBS
    usage.ts             # GET /usage analytics ← STUB
  middleware/            # ApiError + central error handler + asyncHandler (provided)
data/
  seed.json              # tenants, api keys, tools, in-flight tasks
  events.json            # 240 immutable historical usage events (for analytics)
```

## Data model & dataset

- **Tenant** — `plan`, `creditBudget`, live `creditsRemaining`, `ratePerSecond`,
  `burst`.
- **API key** — belongs to a tenant and carries a **scope** of `read` or
  `write`. Each tenant has one of each.
- **Tool** — `creditCost`, `enabled`.
- **Task** — `status` (`queued`→`running`→`succeeded`/`failed`/`canceled`),
  `input`, `creditsCharged`, `createdAt`, `updatedAt`.
- **UsageEvent** (`data/events.json`) — immutable log of past runs with
  `tenantId`, `toolId`, `status`, `creditsCharged`, `latencyMs`, `timestamp`
  (ISO-8601 **UTC**). Used only by analytics.

| Tenant  | Plan       | Budget | rate/s | burst | write key                       | read key                       |
| ------- | ---------- | ------ | ------ | ----- | ------------------------------- | ------------------------------ |
| Acme    | pro        | 500    | 5      | 10    | `sk_live_acme_write_7f3a9c2b`   | `sk_live_acme_read_1a2b3c4d`   |
| Globex  | pro        | 200    | 5      | 10    | `sk_live_globex_write_4d8e1f6a` | `sk_live_globex_read_5e6f7a8b` |
| Initech | free       | 50     | 1      | 2     | `sk_live_initech_write_9b2c5a0d`| `sk_live_initech_read_0d1e2f3a`|
| Hooli   | enterprise | 5000   | 20     | 40    | `sk_live_hooli_write_3c4d5e6f`  | `sk_live_hooli_read_7a8b9c0d`  |

Tools: `web_search` (5), `llm_completion` (10), `data_extract` (8),
`code_exec` (15), `transcribe` (12), `image_gen` (25), `send_email` (2),
`legacy_scrape` (4, **disabled**).

---

## Your task

`authenticate` is a stub and every task/usage endpoint returns `501`. Implement
the following. **All data is tenant-scoped: a tenant must never see, touch, or
aggregate another tenant's data.**

### Authentication & authorization
Bearer **API key** → `{ tenant, scope }`. Reject missing/unknown keys (`401`).
**Mutating endpoints (POST/PATCH) require a `write` scope**; a valid `read` key
on a mutation is `403`. Reads are allowed with either scope.

### Core

1. **`POST /tasks`** — body `{ toolId, input }`.
   - Validate the body (`400`). Tool must exist and be **enabled** (decide and
     justify the code for unknown vs disabled).
   - Charge the tool's `creditCost` against `creditsRemaining`; `402` if the
     tenant can't afford it. The deduction and the task creation must be
     **consistent** (never charge without recording the task, or vice-versa).
   - Create a `queued` task; return `201` with the task.

2. **`GET /tasks`** — the tenant's tasks, newest first. Filters: `status`,
   `toolId`, `createdAfter` (**inclusive**), `createdBefore` (**exclusive**),
   all ISO-8601 UTC. **Pagination:** `limit` (default 20, max 100) + an opaque
   `cursor`; return a `nextCursor` when more remain. Pagination must be stable
   if new tasks are created between page fetches.

3. **`GET /tasks/:id`** — one task. `404` if absent; another tenant's task must
   not leak.

4. **`PATCH /tasks/:id`** — body `{ status }`. Enforce the state machine:
   `queued → running → succeeded | failed | canceled`; `queued → canceled` is
   allowed; any other transition is `409`. On a transition **into `failed`,
   refund** the task's `creditsCharged` to the tenant.

### Advanced (pick what time allows — you will not finish all of these)

5. **Rate limiting** — per-tenant **token bucket** (capacity `burst`, refill
   `ratePerSecond`) on task submission. On exhaustion `429` with `Retry-After`
   and an `X-RateLimit-Remaining` header.

6. **Idempotency** — `POST /tasks` honours an `Idempotency-Key` header, scoped
   per tenant: the same key returns the original task with **no second charge**;
   the same key with a **different body** is `409`.

7. **`POST /tasks/batch`** — body `{ tasks: [...] }` (cap 50). **Partial
   success:** charge/create the ones that pass, reject the rest individually;
   respond `207` with a per-item result (status + task or error). Credits and
   rate limits apply per item.

8. **`GET /usage`** — analytics over the tenant's `events` (and, if you choose,
   this session's tasks). Query: `from` (**inclusive**), `to` (**exclusive**),
   ISO-8601 UTC; `groupBy` = `tool` | `day` (UTC calendar day). For each group
   return: `count`, `totalCredits`, `successRate`, and `p50` / `p95`
   `latencyMs`. Define your percentile method and be ready to defend it.

### Deliberately unspecified
Error-body shape, unknown-vs-disabled tool status code, whether `GET /usage`
includes live tasks, exact cursor encoding, percentile interpolation. Make a
pragmatic, consistent call and explain it.

---

## How you'll be assessed
- **Scoping & prioritisation** — right things, right order; explicit, sensible cuts.
- **Pragmatic decisions** — defensible calls on the ambiguous and the subtle
  (tenancy, scopes, window boundaries, percentiles, partial failure).
- **Correctness** — the details bite here; AI will get some of them subtly wrong.
- **Clean, working code** — readable, consistent, reuses what's provided.
- **Quick execution & communication** — a working slice, narrated.
- **AI control** — use it freely, but understand, review, and fix its output.
  Don't one-shot.

Read before you code. Good luck.
