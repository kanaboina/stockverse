import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

// Mock middleware & services & models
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
    create: vi.fn(),
    find: vi.fn(),
    countDocuments: vi.fn(),
  },
}));

import tradingRouter from "../../routes/trading.js";
import { getQuote } from "../../services/stockService.js";
import User from "../../models/User.js";
import Transaction from "../../models/Transaction.js";
import { createTestApp } from "../helpers/testApp.js";

describe("Trading Routes (/api/trading)", () => {
  let app;
  const mockUser = {
    _id: "mock_user_id_1",
    balance: 10000,
    initialBalance: 100000,
    holdings: [],
    achievements: [],
    totalTrades: 0,
    profitableTrades: 0,
    totalPnL: 0,
    xp: 0,
    level: 1,
    save: vi.fn().mockResolvedValue(true),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp("/api/trading", tradingRouter, mockUser);
    User.findById.mockResolvedValue(mockUser);
  });

  describe("POST /api/trading/buy", () => {
    it("rejects invalid symbol or quantity", async () => {
      const res = await request(app)
        .post("/api/trading/buy")
        .send({ symbol: "", quantity: 0 });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Invalid symbol or quantity");
    });

    it("rejects purchase when user has insufficient balance", async () => {
      getQuote.mockResolvedValueOnce({ symbol: "AAPL", price: 200 });
      mockUser.balance = 100; // Only \$100 available

      const res = await request(app)
        .post("/api/trading/buy")
        .send({ symbol: "AAPL", quantity: 2 }); // \$400 required

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("Insufficient balance");
    });

    it("successfully buys shares and updates balance and holdings", async () => {
      getQuote.mockResolvedValueOnce({ symbol: "AAPL", price: 150 });
      mockUser.balance = 5000;
      mockUser.holdings = [];
      mockUser.totalTrades = 0;
      Transaction.create.mockResolvedValueOnce({});

      const res = await request(app)
        .post("/api/trading/buy")
        .send({ symbol: "AAPL", quantity: 10 });

      expect(res.status).toBe(200);
      expect(mockUser.balance).toBe(3500); // 5000 - 1500
      expect(mockUser.holdings).toHaveLength(1);
      expect(mockUser.holdings[0].symbol).toBe("AAPL");
      expect(mockUser.holdings[0].quantity).toBe(10);
      expect(Transaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "BUY",
          symbol: "AAPL",
          quantity: 10,
          price: 150,
          total: 1500,
        })
      );
      expect(mockUser.save).toHaveBeenCalled();
    });
  });

  describe("POST /api/trading/sell", () => {
    it("rejects sell order if user does not own enough shares", async () => {
      mockUser.holdings = [{ symbol: "AAPL", quantity: 2, avgPrice: 150, totalInvested: 300 }];

      const res = await request(app)
        .post("/api/trading/sell")
        .send({ symbol: "AAPL", quantity: 5 });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("Insufficient shares");
    });

    it("successfully sells shares with profit calculation", async () => {
      mockUser.balance = 3000;
      mockUser.holdings = [{ symbol: "AAPL", quantity: 10, avgPrice: 150, totalInvested: 1500 }];
      getQuote.mockResolvedValueOnce({ symbol: "AAPL", price: 180 });
      Transaction.create.mockResolvedValueOnce({});

      const res = await request(app)
        .post("/api/trading/sell")
        .send({ symbol: "AAPL", quantity: 10 });

      expect(res.status).toBe(200);
      expect(mockUser.balance).toBe(4800); // 3000 + 1800
      expect(mockUser.holdings).toHaveLength(0); // sold all 10
      expect(res.body.pnl).toBe(300); // (180 - 150) * 10
      expect(Transaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SELL",
          symbol: "AAPL",
          quantity: 10,
          price: 180,
          total: 1800,
          pnl: 300,
        })
      );
    });
  });

  describe("GET /api/trading/history", () => {
    it("returns paginated user transaction history", async () => {
      const mockTransactions = [
        { symbol: "AAPL", type: "BUY", quantity: 10, price: 150, total: 1500 },
      ];
      const sortMock = vi.fn().mockReturnThis();
      const skipMock = vi.fn().mockReturnThis();
      const limitMock = vi.fn().mockResolvedValue(mockTransactions);

      Transaction.find.mockReturnValue({
        sort: sortMock,
        skip: skipMock,
        limit: limitMock,
      });
      Transaction.countDocuments.mockResolvedValue(1);

      const res = await request(app).get("/api/trading/history?page=1&limit=20");

      expect(res.status).toBe(200);
      expect(res.body.transactions).toHaveLength(1);
      expect(res.body.total).toBe(1);
      expect(res.body.page).toBe(1);
    });
  });
});
