import express from "express";
import { toolsRouter } from "./routes/tools";
import { tasksRouter } from "./routes/tasks";
import { authenticate } from "./auth";
import { errorHandler } from "./middleware/errorHandler";

/**
 * Builds and returns the Express application.
 *
 * Kept as a factory (rather than a top-level `app`) so tests can construct an
 * app instance directly with supertest. The underlying data lives in the
 * shared in-memory `store` (see src/store.ts).
 */
export function createApp(): express.Express {
  const app = express();
  app.use(express.json());

  // --- Public routes -------------------------------------------------------
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/tools", toolsRouter);

  // --- Authenticated routes ------------------------------------------------
  // Everything under /tasks requires a valid bearer token.
  app.use("/tasks", authenticate, tasksRouter);

  // --- Error handling (must be last) --------------------------------------
  app.use(errorHandler);

  return app;
}
