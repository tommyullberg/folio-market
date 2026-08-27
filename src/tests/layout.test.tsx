import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

const mockPush = vi.fn();
let mockPathname = "/";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockPathname,
}));

describe("Site layout navigation", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockPathname = "/";
  });

  it("renders header brand, active department link, and badge counts", () => {
    mockPathname = "/shop/men/footwear";

    render(
      <ThemeProvider>
        <TooltipProvider>
          <SiteHeader wishlistCount={3} cartCount={2} />
        </TooltipProvider>
      </ThemeProvider>,
    );

    expect(screen.getAllByRole("link", { name: "FOLIO" })[0]).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Men" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /saved items, 3 in wishlist/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /shopping bag, 2 items/i })).toBeInTheDocument();
  });

  it("submits search queries to the /search route", async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <TooltipProvider>
          <SiteHeader />
        </TooltipProvider>
      </ThemeProvider>,
    );

    const searchInput = screen.getByRole("searchbox", { name: "Search products" });
    await user.type(searchInput, "trail shoes{enter}");

    expect(mockPush).toHaveBeenCalledWith("/search?q=trail%20shoes");
  });

  it("opens and closes the mobile navigation drawer", async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <TooltipProvider>
          <SiteHeader />
        </TooltipProvider>
      </ThemeProvider>,
    );

    const openButton = screen.getByRole("button", { name: "Open navigation menu" });
    expect(openButton).toHaveAttribute("aria-expanded", "false");

    await user.click(openButton);
    expect(openButton).toHaveAttribute("aria-expanded", "true");

    const closeButton = screen.getByRole("button", { name: "Close menu" });
    await user.click(closeButton);
    expect(openButton).toHaveAttribute("aria-expanded", "false");
  });

  it("highlights the active tab in the mobile bottom navigation", () => {
    mockPathname = "/shop/women";

    render(<MobileBottomNav cartCount={4} />);

    expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /bag/i })).toHaveTextContent("4");
  });

  it("renders footer sections and theme controls", () => {
    render(
      <ThemeProvider>
        <SiteFooter />
      </ThemeProvider>,
    );

    expect(screen.getByRole("heading", { name: "Departments" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Categories" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Storefront" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Theme preference" })).toBeInTheDocument();
  });
});
