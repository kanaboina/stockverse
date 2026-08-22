import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

vi.mock("../../middleware/auth.js", () => ({
  default: (req, res, next) => {
    req.user = req.user || { _id: "mock_user_id_1" };
    next();
  },
}));

vi.mock("../../services/aiService.js", () => ({
  analyzeStock: vi.fn(),
  chatWithAI: vi.fn(),
  getPortfolioInsights: vi.fn(),
  analyzeSentiment: vi.fn(),
}));

vi.mock("../../services/stockService.js", () => ({
  getQuote: vi.fn(),
  getCompanyNews: vi.fn(),
}));

vi.mock("../../models/User.js", () => ({
  default: {
    findById: vi.fn(),
  },
}));

import aiRouter from "../../routes/ai.js";
import {
  analyzeStock,
  chatWithAI,
  getPortfolioInsights,
  analyzeSentiment,
} from "../../services/aiService.js";
import { getQuote, getCompanyNews } from "../../services/stockService.js";
import User from "../../models/User.js";
import { createTestApp } from "../helpers/testApp.js";

describe("AI Routes (/api/ai)", () => {
  let app;
  const mockUser = {
    _id: "mock_user_id_1",
    balance: 50000,
    holdings: [{ symbol: "AAPL", quantity: 5 }],
    level: 1,
    totalTrades: 3,
    totalPnL: 150,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp("/api/ai", aiRouter, mockUser);
    User.findById.mockResolvedValue(mockUser);
  });

  describe("GET /api/ai/analyze/:symbol", () => {
    it("fetches quote, news and returns AI analysis", async () => {
      getQuote.mockResolvedValueOnce({ symbol: "AAPL", price: 180 });
      getCompanyNews.mockResolvedValueOnce([{ headline: "Strong Q3 report" }]);
      analyzeStock.mockResolvedValueOnce({
        recommendation: "Buy",
        confidenceScore: 90,
      });

      const res = await request(app).get("/api/ai/analyze/AAPL");

      expect(res.status).toBe(200);
      expect(res.body.symbol).toBe("AAPL");
      expect(res.body.analysis.recommendation).toBe("Buy");
      expect(analyzeStock).toHaveBeenCalledWith(
        "AAPL",
        { symbol: "AAPL", price: 180 },
        [{ headline: "Strong Q3 report" }]
      );
    });
  });

  describe("POST /api/ai/chat", () => {
    it("rejects empty chat messages", async () => {
      const res = await request(app).post("/api/ai/chat").send({ message: "" });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Message is required");
    });

    it("processes user question and returns AI response", async () => {
      chatWithAI.mockResolvedValueOnce("Paper trading helps you build confidence! 🚀");

      const res = await request(app)
        .post("/api/ai/chat")
        .send({ message: "How do stop loss orders work?" });

      expect(res.status).toBe(200);
      expect(res.body.response).toContain("Paper trading helps");
    });
  });

  describe("GET /api/ai/portfolio-insights", () => {
    it("generates portfolio insights for user holdings", async () => {
      getPortfolioInsights.mockResolvedValueOnce({
        healthScore: 85,
        diversification: "Good",
      });

      const res = await request(app).get("/api/ai/portfolio-insights");

      expect(res.status).toBe(200);
      expect(res.body.healthScore).toBe(85);
      expect(getPortfolioInsights).toHaveBeenCalledWith(
        mockUser.holdings,
        mockUser.balance,
        mockUser.totalPnL
      );
    });
  });

  describe("POST /api/ai/sentiment", () => {
    it("returns sentiment scores for given headlines", async () => {
      analyzeSentiment.mockResolvedValueOnce({
        overallSentiment: "Bullish",
        score: 80,
      });

      const res = await request(app)
        .post("/api/ai/sentiment")
        .send({ headlines: ["Market reaches all time high"] });

      expect(res.status).toBe(200);
      expect(res.body.overallSentiment).toBe("Bullish");
    });
  });
});
