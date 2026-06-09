import type { Request, Response, NextFunction, RequestHandler } from "express";

/**
 * Wraps an async route handler so that a rejected promise is forwarded to the
 * error-handling middleware.
 *
 * Express 4 does NOT catch errors thrown from `async` handlers automatically —
 * an unhandled rejection would otherwise leave the request hanging. Wrap any
 * async handler with this:
 *
 *   router.post("/", asyncHandler(async (req, res) => { ... }));
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
