import { describe, it, expect } from "vitest";
import mongoose from "mongoose";
import Watchlist from "../../models/Watchlist.js";

describe("Watchlist Model", () => {
  it("validates valid watchlist item fields", () => {
    const userId = new mongoose.Types.ObjectId();
    const item = new Watchlist({
      user: userId,
      symbol: "NVDA",
      name: "NVIDIA Corp",
      alertPrice: 120.0,
      notes: "Monitor for dip",
    });

    const error = item.validateSync();
    expect(error).toBeUndefined();
    expect(item.symbol).toBe("NVDA");
    expect(item.name).toBe("NVIDIA Corp");
    expect(item.notes).toBe("Monitor for dip");
    expect(item.addedAt).toBeInstanceOf(Date);
  });

  it("fails validation without user or symbol or name", () => {
    const item = new Watchlist({});
    const error = item.validateSync();
    expect(error).toBeDefined();
    expect(error.errors.user).toBeDefined();
    expect(error.errors.symbol).toBeDefined();
    expect(error.errors.name).toBeDefined();
  });
});
