import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";

vi.mock("axios");

import {
  getQuote,
  searchStocks,
  getCompanyProfile,
  getMarketNews,
  getCompanyNews,
  getTrendingStocks,
  getMarketStatus,
} from "../../services/stockService.js";

describe("Stock Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getQuote", () => {
    it("fetches and transforms stock quote successfully", async () => {
      axios.get.mockResolvedValueOnce({
        data: {
          c: 180.5,
          d: 2.5,
          dp: 1.4,
          h: 182.0,
          l: 179.0,
          o: 179.5,
          pc: 178.0,
        },
      });

      const quote = await getQuote("AAPL");

      expect(quote).toEqual({
        symbol: "AAPL",
        price: 180.5,
        change: 2.5,
        changePercent: 1.4,
        high: 182.0,
        low: 179.0,
        open: 179.5,
        prevClose: 178.0,
      });
    });

    it("throws error when API request fails and no cache exists", async () => {
      axios.get.mockRejectedValueOnce(new Error("Network Error"));

      await expect(getQuote("UNKNOWN_SYM")).rejects.toThrow("Failed to fetch quote");
    });
  });

  describe("searchStocks", () => {
    it("searches and filters common stocks", async () => {
      axios.get.mockResolvedValueOnce({
        data: {
          result: [
            { symbol: "AAPL", description: "APPLE INC", type: "Common Stock" },
            { symbol: "AAPL.SW", description: "APPLE INC", type: "ETP" },
          ],
        },
      });

      const results = await searchStocks("AAP");

      expect(results).toEqual([
        { symbol: "AAPL", name: "APPLE INC" },
      ]);
    });
  });

  describe("getCompanyProfile", () => {
    it("fetches company profile details", async () => {
      const mockProfile = {
        name: "Apple Inc",
        ticker: "AAPL",
        finnhubIndustry: "Technology",
        marketCapitalization: 2800000,
      };
      axios.get.mockResolvedValueOnce({ data: mockProfile });

      const profile = await getCompanyProfile("AAPL");
      expect(profile).toEqual(mockProfile);
    });
  });

  describe("getMarketNews", () => {
    it("fetches top market news items", async () => {
      const mockArticles = [
        { id: 1, headline: "Markets Rally on Tech Earnings" },
        { id: 2, headline: "Fed Holds Interest Rates Steady" },
      ];
      axios.get.mockResolvedValueOnce({ data: mockArticles });

      const news = await getMarketNews("general");
      expect(news).toHaveLength(2);
      expect(news[0].headline).toBe("Markets Rally on Tech Earnings");
    });
  });

  describe("getCompanyNews", () => {
    it("fetches company specific news", async () => {
      const mockNews = [{ id: 10, headline: "Apple Releases New Product" }];
      axios.get.mockResolvedValueOnce({ data: mockNews });

      const news = await getCompanyNews("AAPL");
      expect(news).toHaveLength(1);
      expect(news[0].headline).toBe("Apple Releases New Product");
    });
  });

  describe("getMarketStatus", () => {
    it("returns market status from API", async () => {
      axios.get.mockResolvedValueOnce({ data: { isOpen: true, session: "regular" } });

      const status = await getMarketStatus();
      expect(status.isOpen).toBe(true);
    });

    it("returns default closed status on failure", async () => {
      axios.get.mockRejectedValueOnce(new Error("API Error"));

      const status = await getMarketStatus();
      expect(status.isOpen).toBe(false);
    });
  });
});
