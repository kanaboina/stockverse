import { describe, it, expect } from "vitest";
import mongoose from "mongoose";
import Transaction from "../../models/Transaction.js";

describe("Transaction Model", () => {
  it("validates required fields for a BUY transaction", () => {
    const userId = new mongoose.Types.ObjectId();
    const transaction = new Transaction({
      user: userId,
      symbol: "TSLA",
      name: "Tesla Inc",
      type: "BUY",
      quantity: 10,
      price: 250.5,
      total: 2505,
    });

    const error = transaction.validateSync();
    expect(error).toBeUndefined();
    expect(transaction.symbol).toBe("TSLA");
    expect(transaction.type).toBe("BUY");
    expect(transaction.pnl).toBe(0);
  });

  it("validates SELL transaction and records pnl", () => {
    const userId = new mongoose.Types.ObjectId();
    const transaction = new Transaction({
      user: userId,
      symbol: "TSLA",
      name: "Tesla Inc",
      type: "SELL",
      quantity: 5,
      price: 300,
      total: 1500,
      pnl: 247.5,
    });

    const error = transaction.validateSync();
    expect(error).toBeUndefined();
    expect(transaction.pnl).toBe(247.5);
  });

  it("fails validation if required fields are missing or type is invalid", () => {
    const invalidTransaction = new Transaction({
      symbol: "AAPL",
      type: "HOLD", // Invalid enum
    });

    const error = invalidTransaction.validateSync();
    expect(error).toBeDefined();
    expect(error.errors.user).toBeDefined();
    expect(error.errors.type).toBeDefined();
    expect(error.errors.quantity).toBeDefined();
  });
});
