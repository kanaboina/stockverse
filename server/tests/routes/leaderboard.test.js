import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

vi.mock("../../models/User.js", () => ({
  default: {
    find: vi.fn(),
  },
}));

import leaderboardRouter from "../../routes/leaderboard.js";
import User from "../../models/User.js";
import { createTestApp } from "../helpers/testApp.js";

describe("Leaderboard Routes (/api/leaderboard)", () => {
  let app;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp("/api/leaderboard", leaderboardRouter);
  });

  describe("GET /api/leaderboard", () => {
    it("returns ranked users with net worth and win rate calculation", async () => {
      const mockUsers = [
        {
          name: "TopTrader",
          avatar: "",
          totalPnL: 5000,
          totalTrades: 20,
          profitableTrades: 15,
          level: 4,
          xp: 800,
          holdings: [{ quantity: 10, avgPrice: 100 }],
          balance: 104000,
          initialBalance: 100000,
          achievements: [{ id: "first_trade" }],
        },
      ];

      const limitMock = vi.fn().mockResolvedValue(mockUsers);
      const sortMock = vi.fn().mockReturnValue({ limit: limitMock });
      const selectMock = vi.fn().mockReturnValue({ sort: sortMock });
      User.find.mockReturnValue({ select: selectMock });

      const res = await request(app).get("/api/leaderboard?type=pnl");

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].rank).toBe(1);
      expect(res.body[0].name).toBe("TopTrader");
      expect(res.body[0].netWorth).toBe(105000); // 104000 + 1000
      expect(res.body[0].winRate).toBe("75.0"); // (15 / 20) * 100
    });
  });
});
