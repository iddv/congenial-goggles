import { Router } from "express";
import { store } from "../store";

/**
 * Tool catalogue routes.
 *
 * This router is fully implemented and is provided as a reference for the
 * conventions used in this codebase (router-per-resource, reading from the
 * in-memory `store`, JSON responses shaped as `{ <resource>: ... }`).
 */
export const toolsRouter = Router();

// GET /tools — list every tool in the catalogue.
toolsRouter.get("/", (_req, res) => {
  res.json({ tools: [...store.tools.values()] });
});
