import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import SentimentMeter from "../SentimentMeter";

describe("SentimentMeter Component", () => {
  it("renders bullish sentiment with emerald color", () => {
    render(<SentimentMeter score={65} sentiment="Bullish" />);

    expect(screen.getByText("Market Sentiment")).toBeInTheDocument();
    expect(screen.getByText("Bullish", { selector: "span.text-lg" })).toHaveClass("text-emerald-400");
    expect(screen.getByText("Score: 65")).toBeInTheDocument();
  });

  it("renders bearish sentiment with red color", () => {
    render(<SentimentMeter score={-50} sentiment="Bearish" />);

    expect(screen.getByText("Bearish", { selector: "span.text-lg" })).toHaveClass("text-red-400");
    expect(screen.getByText("Score: -50")).toBeInTheDocument();
  });

  it("clamps score within [-100, 100] bounds", () => {
    render(<SentimentMeter score={150} sentiment="Bullish" />);

    expect(screen.getByText("Score: 100")).toBeInTheDocument();
  });
});
