import type { Request, Response, NextFunction } from "express";
import type { Tenant } from "./types";
import { ApiError } from "./middleware/errorHandler";

// Makes `req.tenant` available to downstream handlers once a request has been
// authenticated. (TypeScript declaration merging — this is the typed way to
// attach data to the request, instead of `(req as any).tenant = ...`.)
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      tenant?: Tenant;
    }
  }
}

/**
 * TODO(candidate): Authenticate the request using a bearer token.
 *
 * Requirements (see README § "Your Task" → 1. Authentication):
 *   - Read the token from the `Authorization: Bearer <token>` header.
 *   - Resolve it to a tenant (the store has a helper for this).
 *   - On success: attach the tenant to `req` and continue down the chain.
 *   - On a missing / malformed / unknown token: reject the request.
 *
 * This stub returns 501 so that protected routes fail loudly until you
 * implement it. Replace the body.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  void req;
  next(new ApiError(501, "authenticate() not implemented"));
}
