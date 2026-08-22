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

vi.mock("../../models/Watchlist.js", () => ({
  default: {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    findOneAndDelete: vi.fn(),
  },
}));

import watchlistRouter from "../../routes/watchlist.js";
import { getQuote } from "../../services/stockService.js";
import Watchlist from "../../models/Watchlist.js";
import { createTestApp } from "../helpers/testApp.js";

describe("Watchlist Routes (/api/watchlist)", () => {
  let app;
  const mockUser = { _id: "mock_user_id_1" };

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp("/api/watchlist", watchlistRouter, mockUser);
  });

  describe("GET /api/watchlist", () => {
    it("returns user watchlist populated with live quotes", async () => {
      const mockItem = {
        _id: "watch_1",
        symbol: "TSLA",
        name: "Tesla Inc",
        toObject: () => ({ _id: "watch_1", symbol: "TSLA", name: "Tesla Inc" }),
      };

      Watchlist.find.mockReturnValue({
        sort: vi.fn().mockResolvedValue([mockItem]),
      });

      getQuote.mockResolvedValueOnce({
        price: 250,
        change: 3,
        changePercent: 1.2,
      });

      const res = await request(app).get("/api/watchlist");

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].symbol).toBe("TSLA");
      expect(res.body[0].price).toBe(250);
    });
  });

  describe("POST /api/watchlist", () => {
    it("creates a new watchlist entry", async () => {
      Watchlist.findOne.mockResolvedValueOnce(null);
      Watchlist.create.mockResolvedValueOnce({
        _id: "watch_2",
        user: "mock_user_id_1",
        symbol: "AMZN",
        name: "Amazon.com Inc",
      });

      const res = await request(app)
        .post("/api/watchlist")
        .send({ symbol: "AMZN", name: "Amazon.com Inc" });

      expect(res.status).toBe(201);
      expect(res.body.symbol).toBe("AMZN");
      expect(Watchlist.create).toHaveBeenCalledWith({
        user: "mock_user_id_1",
        symbol: "AMZN",
        name: "Amazon.com Inc",
      });
    });

    it("rejects duplicate watchlist items", async () => {
      Watchlist.findOne.mockResolvedValueOnce({ _id: "watch_exists" });

      const res = await request(app)
        .post("/api/watchlist")
        .send({ symbol: "AMZN" });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Already in watchlist");
    });
  });

  describe("DELETE /api/watchlist/:symbol", () => {
    it("removes symbol from user watchlist", async () => {
      Watchlist.findOneAndDelete.mockResolvedValueOnce({ _id: "watch_deleted" });

      const res = await request(app).delete("/api/watchlist/TSLA");

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Removed from watchlist");
      expect(Watchlist.findOneAndDelete).toHaveBeenCalledWith({
        user: "mock_user_id_1",
        symbol: "TSLA",
      });
    });
  });
});
