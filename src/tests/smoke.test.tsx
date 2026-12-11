import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeView } from "@/components/home/home-view";
import { ReduxProvider } from "@/components/providers/redux-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { ProductSummary } from "@/lib/schemas/catalog";
import { getCurrentSeasonalEditorial } from "@/lib/season";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const sampleProduct: ProductSummary = {
  id: 15970,
  slug: "nike-air-trail-15970",
  title: "Nike Air Trail Running Shoe",
  brand: "Nike",
  brandSlug: "nike",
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
  season: "Fall",
  seasonSlug: "fall",
  year: 2026,
  usage: "Sports",
  usageSlug: "sports",
  priceCents: 18500,
  originalPriceCents: 22000,
  discountPercent: 15,
  rating: 4.8,
  reviewCount: 124,
  stockCount: 18,
  sizes: ["41", "42", "43"],
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/demo.jpg",
  isFeatured: true,
  isNewArrival: true,
};

describe("HomeView", () => {
  it("renders editorial hero, departments, and product strips", () => {
    const winterEditorial = getCurrentSeasonalEditorial(new Date("2026-01-15T12:00:00Z"));

    render(
      <ReduxProvider>
        <TooltipProvider>
          <HomeView
            editorial={winterEditorial}
            totalProducts={2840}
            showcaseProducts={[sampleProduct]}
            departments={[
              {
                indexLabel: "01",
                title: "APPAREL",
                href: "/search?category=apparel",
                count: 1120,
                imageUrl: sampleProduct.imageUrl,
              },
            ]}
            trendingProducts={[sampleProduct]}
            onSaleProducts={[sampleProduct]}
            brands={[{ value: "nike", label: "Nike", count: 84 }]}
          />
        </TooltipProvider>
      </ReduxProvider>,
    );

    expect(
      screen.getByRole("heading", { name: /the autumn \/ winter collection/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("01 / APPAREL")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Trending Now" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Seasonal Offers" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nike (84 items)" })).toHaveAttribute(
      "href",
      "/search?brand=nike",
    );
  });
});
