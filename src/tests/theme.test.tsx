import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { THEME_STORAGE_KEY } from "@/components/theme/theme-context";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { TooltipProvider } from "@/components/ui/tooltip";

function mockMatchMedia(prefersDark: boolean): void {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-color-scheme: dark)" ? prefersDark : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("ThemeProvider and ThemeToggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark", "light");
    let meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "color-scheme");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "light dark");
    mockMatchMedia(false);
  });

  it("defaults to system preference with light fallback", () => {
    render(
      <ThemeProvider>
        <ThemeToggle variant="segmented" />
      </ThemeProvider>,
    );

    expect(document.documentElement).toHaveClass("light");
    expect(document.documentElement).not.toHaveClass("dark");
    expect(document.querySelector('meta[name="color-scheme"]')).toHaveAttribute(
      "content",
      "light dark",
    );
    expect(screen.getByRole("button", { name: /use system \(light\) theme/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("follows system dark preference when no override is stored", () => {
    mockMatchMedia(true);

    render(
      <ThemeProvider>
        <ThemeToggle variant="segmented" />
      </ThemeProvider>,
    );

    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement).not.toHaveClass("light");
    expect(document.querySelector('meta[name="color-scheme"]')).toHaveAttribute(
      "content",
      "light dark",
    );
  });

  it("persists explicit dark and light overrides and clears storage for system", async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <ThemeToggle variant="segmented" />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: /use dark theme/i }));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");
    expect(document.querySelector('meta[name="color-scheme"]')).toHaveAttribute("content", "dark");

    await user.click(screen.getByRole("button", { name: /use light theme/i }));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(document.documentElement).toHaveClass("light");
    expect(document.querySelector('meta[name="color-scheme"]')).toHaveAttribute("content", "light");

    await user.click(screen.getByRole("button", { name: /use system/i }));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.querySelector('meta[name="color-scheme"]')).toHaveAttribute(
      "content",
      "light dark",
    );
  });

  it("cycles through light, dark, and system in compact icon variant", async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <TooltipProvider>
          <ThemeToggle />
        </TooltipProvider>
      </ThemeProvider>,
    );

    const toggleButton = screen.getByRole("button");
    expect(toggleButton).toHaveAttribute(
      "aria-label",
      "Theme: System (light). Switch to light theme",
    );

    await user.click(toggleButton);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(toggleButton).toHaveAttribute("aria-label", "Theme: Light. Switch to dark theme");

    await user.click(toggleButton);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(toggleButton).toHaveAttribute("aria-label", "Theme: Dark. Switch to system theme");

    await user.click(toggleButton);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(toggleButton).toHaveAttribute(
      "aria-label",
      "Theme: System (light). Switch to light theme",
    );
  });
});
