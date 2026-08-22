import { describe, it, expect, vi } from "vitest";
import User from "../../models/User.js";
import bcrypt from "bcryptjs";

describe("User Model", () => {
  it("initializes with default values for virtual paper trading", () => {
    const user = new User({
      name: "Alex Mercer",
      email: "alex@example.com",
    });

    expect(user.balance).toBe(100000);
    expect(user.initialBalance).toBe(100000);
    expect(user.level).toBe(1);
    expect(user.xp).toBe(0);
    expect(user.totalTrades).toBe(0);
    expect(user.profitableTrades).toBe(0);
    expect(user.totalPnL).toBe(0);
    expect(user.holdings).toHaveLength(0);
    expect(user.achievements).toHaveLength(0);
  });

  it("calculates net worth correctly using getNetWorth()", () => {
    const user = new User({
      name: "Alex Mercer",
      email: "alex@example.com",
      balance: 50000,
      holdings: [
        {
          symbol: "AAPL",
          name: "Apple Inc.",
          quantity: 10,
          avgPrice: 150,
          totalInvested: 1500,
        },
        {
          symbol: "NVDA",
          name: "NVIDIA Corp",
          quantity: 5,
          avgPrice: 200,
          totalInvested: 1000,
        },
      ],
    });

    // Net worth = 50000 + (10 * 150) + (5 * 200) = 50000 + 1500 + 1000 = 52500
    const netWorth = user.getNetWorth();
    expect(netWorth).toBe(52500);
  });

  it("compares passwords correctly with matchPassword()", async () => {
    const hashedPassword = await bcrypt.hash("securePassword123", 10);
    const user = new User({
      name: "Trader One",
      email: "trader1@example.com",
      password: hashedPassword,
    });

    const isMatch = await user.matchPassword("securePassword123");
    const isWrongMatch = await user.matchPassword("wrongPassword");

    expect(isMatch).toBe(true);
    expect(isWrongMatch).toBe(false);
  });

  it("returns false from matchPassword() when user has no password", async () => {
    const user = new User({
      name: "Clerk User",
      email: "clerk@example.com",
    });

    const isMatch = await user.matchPassword("anyPassword");
    expect(isMatch).toBe(false);
  });
});
