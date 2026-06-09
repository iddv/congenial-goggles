import express from "express";
import { toolsRouter } from "./routes/tools";
import { tasksRouter } from "./routes/tasks";
import { usageRouter } from "./routes/usage";
import { authenticate } from "./auth";
import { errorHandler } from "./middleware/errorHandler";

/**
 * Builds and returns the Express application.
 *
 * Kept as a factory so tests can construct an app with supertest. State lives
 * in the shared in-memory `store` (see src/store.ts).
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
  app.use("/tasks", authenticate, tasksRouter);
  app.use("/usage", authenticate, usageRouter);

  // --- Error handling (must be last) --------------------------------------
  app.use(errorHandler);

  return app;
}
