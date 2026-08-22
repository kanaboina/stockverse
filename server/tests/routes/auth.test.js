import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

vi.mock("../../middleware/auth.js", () => ({
  default: (req, res, next) => {
    req.user = req.user || { _id: "mock_user_id_1" };
    next();
  },
}));

vi.mock("../../models/User.js", () => ({
  default: {
    findById: vi.fn(),
  },
}));

import authRouter from "../../routes/auth.js";
import User from "../../models/User.js";
import { createTestApp } from "../helpers/testApp.js";

describe("Auth Routes (/api/auth)", () => {
  let app;
  const mockUser = {
    _id: "mock_user_id_1",
    name: "Alex Mercer",
    email: "alex@example.com",
    avatar: "",
    balance: 95000,
    holdings: [],
    save: vi.fn().mockResolvedValue(true),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp("/api/auth", authRouter, mockUser);
    User.findById.mockReturnValue({
      select: vi.fn().mockResolvedValue(mockUser),
    });
  });

  describe("GET /api/auth/me", () => {
    it("returns authenticated user details", async () => {
      const res = await request(app).get("/api/auth/me");

      expect(res.status).toBe(200);
      expect(res.body.name).toBe("Alex Mercer");
      expect(res.body.email).toBe("alex@example.com");
    });
  });

  describe("PUT /api/auth/profile", () => {
    it("updates user profile name and avatar", async () => {
      User.findById.mockResolvedValueOnce(mockUser);

      const res = await request(app)
        .put("/api/auth/profile")
        .send({ name: "Alex Pro Trader", avatar: "https://example.com/pic.jpg" });

      expect(res.status).toBe(200);
      expect(mockUser.name).toBe("Alex Pro Trader");
      expect(mockUser.avatar).toBe("https://example.com/pic.jpg");
      expect(mockUser.save).toHaveBeenCalled();
    });
  });

  describe("POST /api/auth/reset", () => {
    it("resets paper trading account to initial balance", async () => {
      User.findById.mockResolvedValueOnce(mockUser);

      const res = await request(app).post("/api/auth/reset");

      expect(res.status).toBe(200);
      expect(mockUser.balance).toBe(100000);
      expect(mockUser.holdings).toEqual([]);
      expect(mockUser.totalTrades).toBe(0);
      expect(mockUser.save).toHaveBeenCalled();
    });
  });
});
