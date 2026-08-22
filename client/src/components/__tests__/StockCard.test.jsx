import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import StockCard from "../StockCard";

describe("StockCard Component", () => {
  it("renders stock symbol, price, and positive change with green styles", () => {
    const stock = {
      symbol: "NVDA",
      name: "NVIDIA Corporation",
      price: 125.5,
      change: 3.25,
      changePercent: 2.66,
    };

    render(
      <BrowserRouter>
        <StockCard stock={stock} />
      </BrowserRouter>
    );

    expect(screen.getByText("NVDA")).toBeInTheDocument();
    expect(screen.getByText("NVIDIA Corporation")).toBeInTheDocument();
    expect(screen.getByText("$125.50")).toBeInTheDocument();
    expect(screen.getByText("+2.66%")).toBeInTheDocument();
    expect(screen.getByText("+2.66%")).toHaveClass("text-emerald-400");
  });

  it("renders negative change with red styles", () => {
    const stock = {
      symbol: "TSLA",
      name: "Tesla Inc",
      price: 210.0,
      change: -4.5,
      changePercent: -2.1,
    };

    render(
      <BrowserRouter>
        <StockCard stock={stock} />
      </BrowserRouter>
    );

    expect(screen.getByText("TSLA")).toBeInTheDocument();
    expect(screen.getByText("$210.00")).toBeInTheDocument();
    expect(screen.getByText("-2.10%")).toBeInTheDocument();
    expect(screen.getByText("-2.10%")).toHaveClass("text-red-400");
  });
});
