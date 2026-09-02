import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ActiveFilterChips } from "@/components/filters/active-filter-chips";
import { CatalogFilterSidebar } from "@/components/filters/catalog-filter-sidebar";
import { getColorSwatchBackground } from "@/components/filters/color-swatch-map";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  countActiveFilters,
  toApiQueryParams,
  toggleArrayValue,
} from "@/lib/catalog-search-params";
import type { CatalogFilterState } from "@/lib/catalog-search-params";
import type { CatalogFacets } from "@/lib/schemas/catalog";

const baseState: CatalogFilterState = {
  q: "",
  gender: "",
  category: "",
  type: "",
  brand: [],
  color: [],
  season: [],
  usage: [],
  size: [],
  minPrice: null,
  maxPrice: null,
  minRating: null,
  inStock: false,
  onSale: false,
  newArrival: false,
  sort: "featured",
  page: 1,
  view: "grid",
};

const sampleFacets: CatalogFacets = {
  genders: [{ value: "men", label: "Men", count: 120 }],
  categories: [{ value: "footwear", label: "Footwear", count: 80 }],
  types: [{ value: "sports-shoes", label: "Sports Shoes", count: 40 }],
  brands: [
    { value: "nike", label: "Nike", count: 24 },
    { value: "adidas", label: "Adidas", count: 18 },
  ],
  colors: [
    { value: "black", label: "Black", count: 32 },
    { value: "white", label: "White", count: 19 },
  ],
  seasons: [{ value: "winter", label: "Winter", count: 25 }],
  usages: [{ value: "sports", label: "Sports", count: 40 }],
  sizes: [
    { value: "41", label: "41", count: 12 },
    { value: "42", label: "42", count: 15 },
  ],
  priceRange: { minCents: 4500, maxCents: 24000 },
};

describe("catalog filters and nuqs helpers", () => {
  it("toggles array filter values and counts active filters accurately", () => {
    expect(toggleArrayValue([], "nike")).toEqual(["nike"]);
    expect(toggleArrayValue(["nike", "adidas"], "nike")).toEqual(["adidas"]);
    expect(toggleArrayValue(["nike"], "nike")).toBeNull();

    const activeState: CatalogFilterState = {
      ...baseState,
      brand: ["nike"],
      color: ["black"],
      minPrice: 50,
      onSale: true,
    };

    expect(countActiveFilters(activeState)).toBe(4);
    expect(toApiQueryParams(activeState, { gender: "men" }, 24)).toMatchObject({
      gender: "men",
      brand: "nike",
      color: "black",
      minPrice: 50,
      onSale: true,
      limit: 24,
    });
  });

  it("maps known and fallback color swatch values", () => {
    expect(getColorSwatchBackground("navy-blue")).toBe("#1f2e4d");
    expect(getColorSwatchBackground("unknown-shade")).toBe("#a0a4ad");
  });

  it("triggers filter updates from CatalogFilterSidebar", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const onResetAll = vi.fn();

    render(
      <TooltipProvider>
        <CatalogFilterSidebar
          facets={sampleFacets}
          state={baseState}
          onUpdate={onUpdate}
          onResetAll={onResetAll}
        />
      </TooltipProvider>,
    );

    await user.click(screen.getByLabelText(/nike/i));
    expect(onUpdate).toHaveBeenCalledWith({ brand: ["nike"], page: 1 });

    await user.click(screen.getByRole("button", { name: "42" }));
    expect(onUpdate).toHaveBeenCalledWith({ size: ["42"], page: 1 });

    await user.click(screen.getByLabelText("On sale only"));
    expect(onUpdate).toHaveBeenCalledWith({ onSale: true, page: 1 });
  });

  it("renders removable ActiveFilterChips and clear-all button", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const onResetAll = vi.fn();

    render(
      <ActiveFilterChips
        state={{ ...baseState, brand: ["nike"], onSale: true }}
        onUpdate={onUpdate}
        onResetAll={onResetAll}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Remove filter Brand: nike" }),
    );
    expect(onUpdate).toHaveBeenCalledWith({ brand: null, page: 1 });

    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onResetAll).toHaveBeenCalledTimes(1);
  });
});
