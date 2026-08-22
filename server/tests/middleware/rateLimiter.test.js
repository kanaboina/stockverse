import { describe, it, expect } from "vitest";
import { apiLimiter, authLimiter } from "../../middleware/rateLimiter.js";

describe("Rate Limiter Middleware", () => {
  it("exports apiLimiter and authLimiter middleware functions", () => {
    expect(typeof apiLimiter).toBe("function");
    expect(typeof authLimiter).toBe("function");
  });
});
