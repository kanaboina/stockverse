import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import TradeModal from "../TradeModal";

const mockRefreshUser = vi.fn();
const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();

vi.mock("react-hot-toast", () => ({
  default: {
    error: (msg) => mockToastError(msg),
    success: (msg) => mockToastSuccess(msg),
  },
}));

vi.mock("../../services/api", () => ({
  default: {
    post: vi.fn(),
  },
}));

vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      balance: 10000,
      holdings: [{ symbol: "AAPL", quantity: 5, avgPrice: 150 }],
    },
    refreshUser: mockRefreshUser,
  }),
}));

import api from "../../services/api";

describe("TradeModal Component", () => {
  const stock = {
    symbol: "AAPL",
    price: 150.0,
  };
  const onClose = vi.fn();
  const onTradeComplete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders stock symbol, price, and initial order total", () => {
    render(
      <TradeModal
        stock={stock}
        onClose={onClose}
        onTradeComplete={onTradeComplete}
      />
    );

    expect(screen.getByRole("heading", { name: "AAPL" })).toBeInTheDocument();
    expect(screen.getAllByText("$150.00").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Price per share")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Buy AAPL/i })).toBeInTheDocument();
  });

  it("switches to SELL tab and shows holding shares count", async () => {
    render(
      <TradeModal
        stock={stock}
        onClose={onClose}
        onTradeComplete={onTradeComplete}
      />
    );

    const sellTab = screen.getByRole("button", { name: "Sell" });
    fireEvent.click(sellTab);

    expect(screen.getByText(/Max: 5 shares/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sell AAPL/i })).toBeInTheDocument();
  });

  it("increments and decrements quantity on input change", async () => {
    render(
      <TradeModal
        stock={stock}
        onClose={onClose}
        onTradeComplete={onTradeComplete}
      />
    );

    const inputs = screen.getByRole("spinbutton");
    expect(inputs).toHaveValue(1);

    fireEvent.change(inputs, { target: { value: "3" } });
    expect(inputs).toHaveValue(3);
    expect(screen.getAllByText("$450.00").length).toBeGreaterThanOrEqual(1); // 3 * 150
  });

  it("submits BUY trade and calls onTradeComplete on success", async () => {
    api.post.mockResolvedValueOnce({
      data: {
        message: "Bought 2 shares of AAPL at $150.00",
        newAchievements: [],
      },
    });

    render(
      <TradeModal
        stock={stock}
        onClose={onClose}
        onTradeComplete={onTradeComplete}
      />
    );

    const input = screen.getByRole("spinbutton");
    fireEvent.change(input, { target: { value: "2" } });

    const buyButton = screen.getByRole("button", { name: /Buy AAPL/i });
    fireEvent.click(buyButton);

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/trading/buy", {
        symbol: "AAPL",
        quantity: 2,
      });
      expect(mockToastSuccess).toHaveBeenCalledWith("Bought 2 shares of AAPL at $150.00");
      expect(mockRefreshUser).toHaveBeenCalled();
      expect(onTradeComplete).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("displays error toast when buying more than balance", async () => {
    render(
      <TradeModal
        stock={stock}
        onClose={onClose}
        onTradeComplete={onTradeComplete}
      />
    );

    const input = screen.getByRole("spinbutton");
    fireEvent.change(input, { target: { value: "1000" } }); // \$150,000 > \$10,000 balance

    const buyButton = screen.getByRole("button", { name: /Buy AAPL/i });
    fireEvent.click(buyButton);

    expect(mockToastError).toHaveBeenCalledWith("Insufficient balance");
    expect(api.post).not.toHaveBeenCalled();
  });
});
