import type { Request, Response, NextFunction } from "express";
import type { Tenant, Scope } from "./types";
import { ApiError } from "./middleware/errorHandler";

// Typed request augmentation — the idiomatic way to attach data to a request
// (instead of `(req as any).tenant = ...`). Once authenticated, handlers can
// read `req.tenant` and `req.scope`.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      tenant?: Tenant;
      scope?: Scope;
    }
  }
}

/**
 * TODO(candidate): Authenticate the request using a bearer API key.
 *
 * Requirements (see README § Authentication & authorization):
 *   - Read the key from `Authorization: Bearer <api_key>`.
 *   - Resolve it via the store to an { tenantId, scope } record.
 *   - On success attach the tenant AND the key's scope to the request.
 *   - Reject missing / malformed / unknown keys.
 *
 * Note: authentication (who you are) is separate from authorization (whether
 * your key's scope permits the operation). The README specifies which routes
 * require a `write` scope — decide where that check belongs.
 *
 * This stub returns 501 until you implement it.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  void req;
  next(new ApiError(501, "authenticate() not implemented"));
}
