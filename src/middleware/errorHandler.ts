import type { Request, Response, NextFunction } from "express";

/**
 * An error with an associated HTTP status. Throw (or `next(...)`) one of these
 * from anywhere in a handler and the central error handler below will turn it
 * into a JSON response with the right status code.
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Central Express error-handling middleware. Must be registered last. */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message, details: err.details });
    return;
  }
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "internal_server_error" });
}
