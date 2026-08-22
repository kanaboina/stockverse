import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import NewsCard from "../NewsCard";

describe("NewsCard Component", () => {
  it("renders news article headline, source, and summary", () => {
    const article = {
      headline: "Tech Stocks Rally After Fed Rate Decision",
      source: "Bloomberg",
      summary: "Markets rose sharply following central bank commentary.",
      url: "https://example.com/news/1",
      image: "https://example.com/thumb.jpg",
      datetime: Math.floor(Date.now() / 1000) - 300, // 5 mins ago
    };

    render(<NewsCard article={article} />);

    expect(screen.getByText("Tech Stocks Rally After Fed Rate Decision")).toBeInTheDocument();
    expect(screen.getByText("Bloomberg")).toBeInTheDocument();
    expect(screen.getByText("Markets rose sharply following central bank commentary.")).toBeInTheDocument();
    expect(screen.getByText("Read more")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "https://example.com/news/1");
  });
});
