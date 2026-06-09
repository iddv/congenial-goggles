import { Router } from "express";
import { ApiError } from "../middleware/errorHandler";

/**
 * Task routes.
 *
 * Every handler below is a STUB that returns 501 until you implement it.
 * See README § "Your Task" for the full specification of each endpoint.
 *
 * This router is mounted under `/tasks` and is already protected by the
 * `authenticate` middleware (see src/app.ts), so by the time a request reaches
 * these handlers you can assume `req.tenant` is set — once you've implemented
 * authentication.
 */
export const tasksRouter = Router();

// POST /tasks — submit a new task. README → 2. Submit a task.
tasksRouter.post("/", (_req, _res, next) => {
  next(new ApiError(501, "POST /tasks not implemented"));
});

// GET /tasks — list the authenticated tenant's tasks. README → 3. List tasks.
tasksRouter.get("/", (_req, _res, next) => {
  next(new ApiError(501, "GET /tasks not implemented"));
});

// GET /tasks/:id — fetch one task by id. README → 4. Fetch a task.
tasksRouter.get("/:id", (_req, _res, next) => {
  next(new ApiError(501, "GET /tasks/:id not implemented"));
});
