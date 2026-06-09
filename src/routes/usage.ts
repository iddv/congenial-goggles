import { Router } from "express";
import { ApiError } from "../middleware/errorHandler";

/**
 * Usage analytics. STUB returning 501 until you implement it.
 *
 * GET /usage aggregates the authenticated tenant's historical usage (the
 * immutable `store.events` log, plus this session's tasks if you choose to
 * include them) over a time window, grouped by tool or by day.
 *
 * See the README § Usage analytics for the exact query parameters, the time-
 * window semantics, and the per-group metrics required (including latency
 * percentiles). This endpoint must never aggregate across tenants.
 */
export const usageRouter = Router();

// GET /usage — README § Usage analytics.
usageRouter.get("/", (_req, _res, next) => {
  next(new ApiError(501, "GET /usage not implemented"));
});
