import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FirstVisitGuide } from "@/components/home/first-visit-guide";

describe("FirstVisitGuide", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("appears after delay, spotlights search and nav targets, and dismisses cleanly", async () => {
    vi.useFakeTimers();

    const searchTarget = document.createElement("form");
    searchTarget.setAttribute("data-guide-target", "header-search");
    searchTarget.getBoundingClientRect = () =>
      ({
        top: 16,
        left: 600,
        bottom: 52,
        right: 880,
        width: 280,
        height: 36,
        x: 600,
        y: 16,
        toJSON: () => ({}),
      }) as DOMRect;

    const navTarget = document.createElement("nav");
    navTarget.setAttribute("data-guide-target", "header-nav");
    navTarget.getBoundingClientRect = () =>
      ({
        top: 16,
        left: 160,
        bottom: 52,
        right: 520,
        width: 360,
        height: 36,
        x: 160,
        y: 16,
        toJSON: () => ({}),
      }) as DOMRect;

    document.body.appendChild(searchTarget);
    document.body.appendChild(navTarget);

    render(<FirstVisitGuide delayMs={3000} />);

    expect(
      screen.queryByRole("dialog", { name: "Quick storefront guide" }),
    ).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    vi.useRealTimers();
    const user = userEvent.setup();

    expect(
      screen.getByRole("heading", { name: "Start here!" }),
    ).toBeInTheDocument();
    expect(searchTarget.getAttribute("data-guide-active")).toBe("true");

    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(
      screen.getByRole("heading", { name: "Browse departments" }),
    ).toBeInTheDocument();
    expect(searchTarget.getAttribute("data-guide-active")).toBeNull();
    expect(navTarget.getAttribute("data-guide-active")).toBe("true");

    await user.click(screen.getByRole("button", { name: "Got it" }));

    expect(navTarget.getAttribute("data-guide-active")).toBeNull();

    searchTarget.remove();
    navTarget.remove();
  });
});
