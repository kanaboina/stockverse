import { describe, it, expect, vi } from "vitest";
import api, { setApiTokenGetter } from "../api";

describe("API Client Service", () => {
  it("configures base Axios instance with default headers", () => {
    expect(api.defaults.headers["Content-Type"]).toBe("application/json");
  });

  it("sets Authorization header when token getter is configured", async () => {
    const mockGetter = vi.fn().mockResolvedValue("mock-jwt-token-xyz");
    setApiTokenGetter(mockGetter);

    // Run interceptor
    const config = { headers: {} };
    const requestInterceptor = api.interceptors.request.handlers[0].fulfilled;

    const result = await requestInterceptor(config);

    expect(mockGetter).toHaveBeenCalled();
    expect(result.headers.Authorization).toBe("Bearer mock-jwt-token-xyz");
  });
});
