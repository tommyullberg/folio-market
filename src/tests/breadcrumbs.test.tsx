import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { CatalogToolbar } from "@/components/catalog/catalog-toolbar";
import { AppBreadcrumbs } from "@/components/navigation/app-breadcrumbs";
import { TooltipProvider } from "@/components/ui/tooltip";
import { buildCatalogBreadcrumbs } from "@/lib/breadcrumbs";

describe("breadcrumbs and catalog controls", () => {
  it("builds full hierarchical breadcrumbs for department, category, and type", () => {
    const items = buildCatalogBreadcrumbs({
      gender: { slug: "men", label: "Men" },
      category: { slug: "footwear", label: "Footwear" },
      type: { slug: "sports-shoes", label: "Sports Shoes" },
    });

    expect(items).toEqual([
      { label: "Home", href: "/" },
      { label: "Shop", href: "/shop" },
      { label: "Men", href: "/shop/men" },
      { label: "Footwear", href: "/shop/men/footwear" },
      { label: "Sports Shoes" },
    ]);
  });

  it("renders clickable ancestor links and aria-current on the active item", () => {
    const items = buildCatalogBreadcrumbs({
      gender: { slug: "women", label: "Women" },
      category: { slug: "apparel", label: "Apparel" },
    });

    render(<AppBreadcrumbs items={items} />);

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/shop");
    expect(screen.getByRole("link", { name: "Women" })).toHaveAttribute("href", "/shop/women");
    expect(screen.getByText("Apparel")).toHaveAttribute("aria-current", "page");
  });

  it("handles sort and view changes in CatalogToolbar", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const onViewChange = vi.fn();

    render(
      <TooltipProvider>
        <CatalogToolbar
          total={142}
          page={2}
          limit={24}
          sort="featured"
          view="grid"
          onSortChange={onSortChange}
          onViewChange={onViewChange}
        />
      </TooltipProvider>,
    );

    expect(screen.getByText("25–48")).toBeInTheDocument();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Sort products" }),
      "price-asc",
    );
    expect(onSortChange).toHaveBeenCalledWith("price-asc");

    await user.click(screen.getByRole("button", { name: "Switch to list view" }));
    expect(onViewChange).toHaveBeenCalledWith("list");
  });

  it("navigates pages in CatalogPagination", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <CatalogPagination page={2} totalPages={5} onPageChange={onPageChange} />,
    );

    expect(screen.getByRole("button", { name: "2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});
