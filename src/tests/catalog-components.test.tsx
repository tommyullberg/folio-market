import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  CatalogEmptyState,
  CatalogErrorState,
  ProductCatalogSkeleton,
} from "@/components/catalog/catalog-states";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductGrid } from "@/components/catalog/product-grid";
import { ViewToggle } from "@/components/catalog/view-toggle";
import { ReduxProvider } from "@/components/providers/redux-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { pickRandomSubset } from "@/lib/format";
import type { ProductSummary } from "@/lib/schemas/catalog";

const baseProduct: ProductSummary = {
  id: 24510,
  slug: "salomon-xt-6-trail-24510",
  title: "Salomon XT-6 Advanced Trail Shoe",
  brand: "Salomon",
  brandSlug: "salomon",
  gender: "Men",
  genderSlug: "men",
  masterCategory: "Footwear",
  masterCategorySlug: "footwear",
  subCategory: "Shoes",
  subCategorySlug: "shoes",
  articleType: "Sports Shoes",
  articleTypeSlug: "sports-shoes",
  baseColour: "Black",
  baseColourSlug: "black",
  season: "Winter",
  seasonSlug: "winter",
  year: 2026,
  usage: "Sports",
  usageSlug: "sports",
  priceCents: 18500,
  originalPriceCents: 22000,
  discountPercent: 15,
  rating: 4.8,
  reviewCount: 124,
  stockCount: 14,
  sizes: ["41", "42", "43"],
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/demo.jpg",
  isFeatured: true,
  isNewArrival: false,
};

describe("catalog components", () => {
  it("renders ProductCard in grid view and handles wishlist toggling and quick add", async () => {
    const user = userEvent.setup();
    const onToggleWishlist = vi.fn();
    const onAddToCart = vi.fn();

    render(
      <TooltipProvider>
        <ProductCard
          product={baseProduct}
          isWishlisted={false}
          onToggleWishlist={onToggleWishlist}
          onAddToCart={onAddToCart}
        />
      </TooltipProvider>,
    );

    expect(screen.getByText("-15%")).toBeInTheDocument();
    expect(screen.getByText("$185.00")).toBeInTheDocument();
    expect(screen.getByText("$220.00")).toBeInTheDocument();

    const wishlistButton = screen.getByRole("button", {
      name: /save salomon xt-6 advanced trail shoe to wishlist/i,
    });
    await user.click(wishlistButton);
    expect(onToggleWishlist).toHaveBeenCalledWith(24510);

    const addButton = screen.getByRole("button", {
      name: /add salomon xt-6 advanced trail shoe to cart/i,
    });
    await user.click(addButton);
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart.mock.calls[0]?.[0]).toEqual(baseProduct);
  });

  it("renders ProductCard in list view with metadata and sold-out state", () => {
    render(
      <ReduxProvider>
        <TooltipProvider>
          <ProductGrid
            view="list"
            products={[{ ...baseProduct, stockCount: 0, discountPercent: 0 }]}
          />
        </TooltipProvider>
      </ReduxProvider>,
    );

    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /is sold out/i })).toBeDisabled();
    expect(screen.getByText("Color: Black")).toBeInTheDocument();
    expect(screen.getByText("Season: Winter")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View details" })).toHaveAttribute(
      "href",
      "/product/24510",
    );
  });

  it("switches between grid and list views in ViewToggle", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn();

    render(
      <TooltipProvider>
        <ViewToggle view="grid" onViewChange={onViewChange} />
      </TooltipProvider>,
    );

    expect(
      screen.getByRole("button", { name: "Switch to grid view" }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Switch to list view" }));
    expect(onViewChange).toHaveBeenCalledWith("list");
  });

  it("renders loading skeleton, empty state, and error state with actions", async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    const onRetry = vi.fn();

    render(
      <>
        <ProductCatalogSkeleton count={2} />
        <CatalogEmptyState onReset={onReset} />
        <CatalogErrorState onRetry={onRetry} />
      </>,
    );

    expect(screen.getByRole("status", { name: "Loading products" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset all filters" }));
    expect(onReset).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("picks unique random subsets without mutating the source array", () => {
    const source = [1, 2, 3, 4, 5, 6];
    const picked = pickRandomSubset(source, 3, () => 0.25);

    expect(picked).toHaveLength(3);
    expect(new Set(picked).size).toBe(3);
    expect(source).toEqual([1, 2, 3, 4, 5, 6]);
  });
});
