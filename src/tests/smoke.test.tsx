import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";
import { ThemeProvider } from "@/components/theme/theme-provider";

describe("HomePage", () => {
  it("renders the storefront heading", () => {
    render(
      <ThemeProvider>
        <HomePage />
      </ThemeProvider>,
    );
    expect(screen.getByRole("heading", { name: "Folio Market" })).toBeInTheDocument();
  });
});
