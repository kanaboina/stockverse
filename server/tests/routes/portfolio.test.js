import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

vi.mock("../../middleware/auth.js", () => ({
  default: (req, res, next) => {
    req.user = req.user || { _id: "mock_user_id_1" };
    next();
  },
}));

vi.mock("../../services/stockService.js", () => ({
  getQuote: vi.fn(),
}));

vi.mock("../../models/User.js", () => ({
  default: {
    findById: vi.fn(),
  },
}));

vi.mock("../../models/Transaction.js", () => ({
  default: {
    find: vi.fn(),
  },
}));

import portfolioRouter from "../../routes/portfolio.js";
import { getQuote } from "../../services/stockService.js";
import User from "../../models/User.js";
import Transaction from "../../models/Transaction.js";
import { createTestApp } from "../helpers/testApp.js";

describe("Portfolio Routes (/api/portfolio)", () => {
  let app;
  const mockUser = {
    _id: "mock_user_id_1",
    balance: 50000,
    initialBalance: 100000,
    holdings: [
      {
        symbol: "MSFT",
        name: "Microsoft Corp",
        quantity: 10,
        avgPrice: 300,
        totalInvested: 3000,
      },
    ],
    totalTrades: 5,
    profitableTrades: 3,
    level: 2,
    xp: 250,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp("/api/portfolio", portfolioRouter, mockUser);
  });

  describe("GET /api/portfolio", () => {
    it("returns portfolio summary with live prices and metrics", async () => {
      User.findById.mockReturnValue({
        select: vi.fn().mockResolvedValue(mockUser),
      });

      getQuote.mockResolvedValueOnce({
        price: 350,
        change: 5,
        changePercent: 1.45,
      });

      const res = await request(app).get("/api/portfolio");

      expect(res.status).toBe(200);
      expect(res.body.balance).toBe(50000);
      expect(res.body.totalInvested).toBe(3000);
      expect(res.body.totalCurrentValue).toBe(3500); // 10 * 350
      expect(res.body.totalPnL).toBe(500);
      expect(res.body.netWorth).toBe(53500);
      expect(res.body.winRate).toBe("60.0");
      expect(res.body.holdings[0].symbol).toBe("MSFT");
    });
  });

  describe("GET /api/portfolio/performance", () => {
    it("returns portfolio performance curve over time", async () => {
      const mockTransactions = [
        { type: "BUY", total: 3000, createdAt: new Date("2026-01-01") },
        { type: "SELL", total: 3500, createdAt: new Date("2026-01-02") },
      ];

      Transaction.find.mockReturnValue({
        sort: vi.fn().mockResolvedValue(mockTransactions),
      });

      const res = await request(app).get("/api/portfolio/performance");

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(2);
    });
  });
});
