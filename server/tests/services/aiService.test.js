import { describe, it, expect, vi, beforeEach } from "vitest";

const mockGenerateContent = vi.fn();

vi.mock("@google/generative-ai", () => {
  return {
    GoogleGenerativeAI: class {
      constructor() {
        this.getGenerativeModel = vi.fn().mockReturnValue({
          generateContent: mockGenerateContent,
        });
      }
    },
  };
});

process.env.GEMINI_API_KEY = "test-gemini-key";

import {
  analyzeStock,
  chatWithAI,
  getPortfolioInsights,
  analyzeSentiment,
} from "../../services/aiService.js";

describe("AI Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("analyzeStock", () => {
    it("parses valid JSON response from AI stock analysis", async () => {
      const mockAnalysisResult = {
        technicalSummary: "Strong upward momentum above 200 EMA.",
        newsSentiment: "Bullish",
        sentimentExplanation: "Strong quarterly earnings growth reported.",
        support: 175.0,
        resistance: 185.0,
        riskLevel: "Medium",
        shortTermOutlook: "Positive trend likely to continue.",
        recommendation: "Buy",
        confidenceScore: 85,
      };

      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => JSON.stringify(mockAnalysisResult),
        },
      });

      const stockData = {
        price: 180,
        change: 2.5,
        changePercent: 1.4,
        high: 182,
        low: 179,
        open: 179.5,
        prevClose: 177.5,
      };

      const result = await analyzeStock("AAPL", stockData, [{ headline: "Apple beats EPS estimates" }]);
      expect(result).toEqual(mockAnalysisResult);
    });

    it("throws an error if price data is missing", async () => {
      await expect(analyzeStock("AAPL", null, [])).rejects.toThrow("No quote data available for analysis");
    });
  });

  describe("chatWithAI", () => {
    it("returns chat response text", async () => {
      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => "Diversification is an effective risk management strategy! 📈",
        },
      });

      const response = await chatWithAI("What is diversification?", "Portfolio context");
      expect(response).toContain("Diversification is an effective");
    });
  });

  describe("getPortfolioInsights", () => {
    it("returns parsed portfolio insights", async () => {
      const mockInsights = {
        healthScore: 88,
        diversification: "Good",
        riskProfile: "Moderate",
        recommendation: "Consider rebalancing tech weightings.",
        sectorWarning: "Heavy exposure to technology sector.",
      };

      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => JSON.stringify(mockInsights),
        },
      });

      const holdings = [
        { symbol: "AAPL", quantity: 10, avgPrice: 150, totalInvested: 1500 },
      ];

      const insights = await getPortfolioInsights(holdings, 98500, 200);
      expect(insights).toEqual(mockInsights);
    });
  });

  describe("analyzeSentiment", () => {
    it("returns default neutral sentiment for empty headlines", async () => {
      const sentiment = await analyzeSentiment([]);
      expect(sentiment.overallSentiment).toBe("Neutral");
      expect(sentiment.score).toBe(0);
    });

    it("parses headlines sentiment successfully", async () => {
      const mockSentiment = {
        overallSentiment: "Bullish",
        score: 75,
        summary: "Positive outlook driven by strong earnings results.",
      };

      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => JSON.stringify(mockSentiment),
        },
      });

      const sentiment = await analyzeSentiment(["Company reports record Q4 revenue"]);
      expect(sentiment).toEqual(mockSentiment);
    });
  });
});
