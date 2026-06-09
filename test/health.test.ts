import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

// These tests cover the functionality that ships with the starter repo.
// They should pass immediately, before you write any code.
describe("baseline (provided)", () => {
  it("GET /health returns ok", async () => {
    const res = await request(createApp()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("GET /tools lists the seeded tools", async () => {
    const res = await request(createApp()).get("/tools");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.tools)).toBe(true);
    expect(res.body.tools.length).toBeGreaterThan(0);
  });
});
