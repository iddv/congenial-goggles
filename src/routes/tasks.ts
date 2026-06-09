import { Router } from "express";
import { ApiError } from "../middleware/errorHandler";

/**
 * Task routes. Every handler is a STUB returning 501 until you implement it.
 * See the README for the full contract of each endpoint.
 *
 * Mounted under `/tasks` behind `authenticate` (see src/app.ts), so once you've
 * implemented auth you can assume `req.tenant` and `req.scope` are set.
 */
export const tasksRouter = Router();

// POST /tasks — submit a task. (write scope) README § Submit a task.
tasksRouter.post("/", (_req, _res, next) => {
  next(new ApiError(501, "POST /tasks not implemented"));
});

// POST /tasks/batch — submit many tasks, partial success. (write scope)
tasksRouter.post("/batch", (_req, _res, next) => {
  next(new ApiError(501, "POST /tasks/batch not implemented"));
});

// GET /tasks — list the tenant's tasks (filter, paginate). README § List tasks.
tasksRouter.get("/", (_req, _res, next) => {
  next(new ApiError(501, "GET /tasks not implemented"));
});

// GET /tasks/:id — fetch one task. README § Fetch a task.
tasksRouter.get("/:id", (_req, _res, next) => {
  next(new ApiError(501, "GET /tasks/:id not implemented"));
});

// PATCH /tasks/:id — transition status (state machine). (write scope)
tasksRouter.patch("/:id", (_req, _res, next) => {
  next(new ApiError(501, "PATCH /tasks/:id not implemented"));
});
