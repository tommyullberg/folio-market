import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ActiveFilterChips } from "@/components/filters/active-filter-chips";
import { AppBreadcrumbs } from "@/components/navigation/app-breadcrumbs";
import { buildCatalogBreadcrumbs } from "@/lib/breadcrumbs";
import type { CatalogFilterState } from "@/lib/catalog-search-params";
import {
  findTaxonomySuggestions,
  parseSearchQuery,
} from "@/lib/search-query-parser";

const searchState: CatalogFilterState = {
  q: "running",
  gender: "men",
  category: "footwear",
  type: "sports-shoes",
  brand: ["nike"],
  color: [],
  season: [],
  usage: [],
  size: [],
  minPrice: null,
  maxPrice: null,
  minRating: null,
  inStock: false,
  onSale: true,
  newArrival: false,
  sort: "featured",
  page: 1,
  view: "grid",
};

describe("search breadcrumbs and taxonomy chips", () => {
  it("builds dynamic search breadcrumbs linking to /shop/[gender]/[category]/[type]", () => {
    const items = buildCatalogBreadcrumbs({
      gender: { slug: "men", label: "Men" },
      category: { slug: "footwear", label: "Footwear" },
      type: { slug: "sports-shoes", label: "Sports Shoes" },
      searchQuery: "running",
    });

    render(<AppBreadcrumbs items={items} />);

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/shop");
    expect(screen.getByRole("link", { name: "Men" })).toHaveAttribute("href", "/shop/men");
    expect(screen.getByRole("link", { name: "Footwear" })).toHaveAttribute(
      "href",
      "/shop/men/footwear",
    );
    expect(screen.getByRole("link", { name: "Sports Shoes" })).toHaveAttribute(
      "href",
      "/shop/men/footwear/sports-shoes",
    );
    expect(screen.getByText('Search: "running"')).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("renders removable query and taxonomy filter chips on /search", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const onResetAll = vi.fn();

    render(
      <ActiveFilterChips
        state={searchState}
        includeTaxonomy
        onUpdate={onUpdate}
        onResetAll={onResetAll}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: 'Remove filter Query: "running"' }),
    );
    expect(onUpdate).toHaveBeenCalledWith({ q: null, page: 1 });

    await user.click(
      screen.getByRole("button", { name: "Remove filter Department: men" }),
    );
    expect(onUpdate).toHaveBeenCalledWith({
      gender: null,
      category: null,
      type: null,
      page: 1,
    });
  });

  it("parses phrases, wildcards, multiple words, and exclusions", () => {
    const parsed = parseSearchQuery('nike "sports shoes" run* -bracelet');

    expect(parsed.include).toEqual([
      { raw: "nike", value: "nike", kind: "word" },
      { raw: '"sports shoes"', value: "sports shoes", kind: "phrase" },
      { raw: "run*", value: "run*", kind: "wildcard" },
    ]);
    expect(parsed.exclude).toEqual(["bracelet"]);
  });

  it("suggests matching taxonomy categories for search queries", () => {
    const suggestions = findTaxonomySuggestions("bra", {
      totalProducts: 2840,
      departments: [
        {
          slug: "women",
          label: "Women",
          count: 1200,
          categories: [
            {
              slug: "apparel",
              label: "Apparel",
              count: 600,
              types: [
                { slug: "bra", label: "Bra", count: 19 },
                { slug: "bracelet", label: "Bracelet", count: 12 },
              ],
            },
          ],
        },
      ],
    });

    expect(suggestions[0]).toMatchObject({
      label: "Women / Bra",
      href: "/shop/women/apparel/bra",
      count: 19,
    });
  });
});
