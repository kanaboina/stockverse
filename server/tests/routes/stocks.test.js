import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

vi.mock("../../services/stockService.js", () => ({
  getQuote: vi.fn(),
  searchStocks: vi.fn(),
  getCompanyProfile: vi.fn(),
  getHistoricalData: vi.fn(),
  getTrendingStocks: vi.fn(),
  getMarketStatus: vi.fn(),
}));

// Mock rateLimiter middleware to be a pass-through
vi.mock("../../middleware/rateLimiter.js", () => ({
  apiLimiter: (req, res, next) => next(),
  authLimiter: (req, res, next) => next(),
}));

import stocksRouter from "../../routes/stocks.js";
import {
  getQuote,
  searchStocks,
  getCompanyProfile,
  getHistoricalData,
  getTrendingStocks,
  getMarketStatus,
} from "../../services/stockService.js";
import { createTestApp } from "../helpers/testApp.js";

describe("Stocks Routes (/api/stocks)", () => {
  let app;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp("/api/stocks", stocksRouter);
  });

  describe("GET /api/stocks/search", () => {
    it("returns search matches for query", async () => {
      const mockResults = [{ symbol: "AAPL", name: "Apple Inc" }];
      searchStocks.mockResolvedValueOnce(mockResults);

      const res = await request(app).get("/api/stocks/search?q=AAP");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockResults);
      expect(searchStocks).toHaveBeenCalledWith("AAP");
    });
  });

  describe("GET /api/stocks/quote/:symbol", () => {
    it("returns quote for given symbol", async () => {
      const mockQuote = { symbol: "AAPL", price: 185.0, change: 1.5 };
      getQuote.mockResolvedValueOnce(mockQuote);

      const res = await request(app).get("/api/stocks/quote/AAPL");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockQuote);
      expect(getQuote).toHaveBeenCalledWith("AAPL");
    });
  });

  describe("GET /api/stocks/profile/:symbol", () => {
    it("returns company profile", async () => {
      const mockProfile = { name: "Apple Inc", country: "US" };
      getCompanyProfile.mockResolvedValueOnce(mockProfile);

      const res = await request(app).get("/api/stocks/profile/AAPL");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockProfile);
    });
  });

  describe("GET /api/stocks/history/:symbol", () => {
    it("returns price history series", async () => {
      const mockHistory = [{ date: "2026-08-01", close: 180 }];
      getHistoricalData.mockResolvedValueOnce(mockHistory);

      const res = await request(app).get("/api/stocks/history/AAPL?interval=daily");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockHistory);
      expect(getHistoricalData).toHaveBeenCalledWith("AAPL", "daily");
    });
  });

  describe("GET /api/stocks/trending", () => {
    it("returns list of trending stocks", async () => {
      const mockTrending = [{ symbol: "NVDA", price: 120 }];
      getTrendingStocks.mockResolvedValueOnce(mockTrending);

      const res = await request(app).get("/api/stocks/trending");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockTrending);
    });
  });

  describe("GET /api/stocks/market-status", () => {
    it("returns current market status", async () => {
      getMarketStatus.mockResolvedValueOnce({ isOpen: true, session: "regular" });

      const res = await request(app).get("/api/stocks/market-status");

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ isOpen: true, session: "regular" });
    });
  });
});
