import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import AchievementBadge from "../AchievementBadge";

describe("AchievementBadge Component", () => {
  it("renders achievement icon, title, and tooltip description", () => {
    const achievement = {
      id: "first_trade",
      title: "First Steps",
      description: "Made your first trade",
      icon: "📈",
    };

    render(<AchievementBadge achievement={achievement} size="md" />);

    expect(screen.getByText("📈")).toBeInTheDocument();
    expect(screen.getByText("First Steps")).toBeInTheDocument();
    expect(screen.getByTitle("Made your first trade")).toBeInTheDocument();
  });

  it("applies the requested size classes", () => {
    const achievement = {
      id: "whale",
      title: "Whale",
      description: "Completed 100 trades",
      icon: "🐋",
    };

    const { container } = render(<AchievementBadge achievement={achievement} size="lg" />);
    const iconContainer = container.querySelector(".w-20.h-20");
    expect(iconContainer).toBeInTheDocument();
  });
});
