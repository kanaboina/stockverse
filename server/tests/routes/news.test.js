import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

vi.mock("../../services/stockService.js", () => ({
  getMarketNews: vi.fn(),
  getCompanyNews: vi.fn(),
}));

import newsRouter from "../../routes/news.js";
import { getMarketNews, getCompanyNews } from "../../services/stockService.js";
import { createTestApp } from "../helpers/testApp.js";

describe("News Routes (/api/news)", () => {
  let app;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp("/api/news", newsRouter);
  });

  describe("GET /api/news/market", () => {
    it("returns market news items", async () => {
      const mockNews = [{ id: 1, headline: "Tech stocks gain" }];
      getMarketNews.mockResolvedValueOnce(mockNews);

      const res = await request(app).get("/api/news/market?category=general");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockNews);
      expect(getMarketNews).toHaveBeenCalledWith("general");
    });
  });

  describe("GET /api/news/company/:symbol", () => {
    it("returns company specific news", async () => {
      const mockNews = [{ id: 2, headline: "Apple expands production" }];
      getCompanyNews.mockResolvedValueOnce(mockNews);

      const res = await request(app).get("/api/news/company/AAPL");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockNews);
      expect(getCompanyNews).toHaveBeenCalledWith("AAPL");
    });
  });
});
