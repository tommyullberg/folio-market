import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ProductDetailView } from "@/components/product/product-detail-view";
import { ReduxProvider } from "@/components/providers/redux-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { ProductDetail } from "@/lib/schemas/catalog";

const sampleProductDetail: ProductDetail = {
  id: 39386,
  slug: "nordic-shell-jacket-39386",
  title: "Nordic 3L Technical Shell Jacket",
  brand: "Folio",
  brandSlug: "folio",
  gender: "Men",
  genderSlug: "men",
  masterCategory: "Apparel",
  masterCategorySlug: "apparel",
  subCategory: "Topwear",
  subCategorySlug: "topwear",
  articleType: "Jackets",
  articleTypeSlug: "jackets",
  baseColour: "Olive",
  baseColourSlug: "olive",
  season: "Winter",
  seasonSlug: "winter",
  year: 2026,
  usage: "Casual",
  usageSlug: "casual",
  priceCents: 28500,
  originalPriceCents: 32000,
  discountPercent: 11,
  rating: 4.9,
  reviewCount: 142,
  stockCount: 8,
  sizes: ["S", "M", "L", "XL"],
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/demo.jpg",
  isFeatured: true,
  isNewArrival: true,
  description: "Waterproof 3-layer technical shell designed for Nordic weather.",
  materials: "100% recycled 3-layer nylon with taped seams.",
  reviews: [
    {
      id: 1,
      productId: 39386,
      authorName: "Elena Lindqvist",
      rating: 5,
      title: "Sharp fit",
      comment: "Keeps out wind and rain effortlessly.",
      verifiedPurchase: true,
      createdAt: "2026-08-20T10:00:00.000Z",
    },
  ],
  relatedProducts: [
    {
      id: 39387,
      slug: "merino-beanie-39387",
      title: "Heavyweight Ribbed Merino Beanie",
      brand: "Folio",
      brandSlug: "folio",
      gender: "Unisex",
      genderSlug: "unisex",
      masterCategory: "Accessories",
      masterCategorySlug: "accessories",
      subCategory: "Headwear",
      subCategorySlug: "headwear",
      articleType: "Caps",
      articleTypeSlug: "caps",
      baseColour: "Charcoal",
      baseColourSlug: "charcoal",
      season: "Winter",
      seasonSlug: "winter",
      year: 2026,
      usage: "Casual",
      usageSlug: "casual",
      priceCents: 4500,
      originalPriceCents: null,
      discountPercent: 0,
      rating: 4.7,
      reviewCount: 38,
      stockCount: 20,
      sizes: ["OS"],
      imageUrl:
        "https://assets.myntassets.com/v1/images/style/properties/demo2.jpg",
      isFeatured: false,
      isNewArrival: false,
    },
  ],
};

describe("ProductDetailView", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders breadcrumbs, size picker, add to cart feedback, accordions, reviews, and related items", async () => {
    const user = userEvent.setup();

    render(
      <ReduxProvider>
        <TooltipProvider>
          <ProductDetailView product={sampleProductDetail} />
        </TooltipProvider>
      </ReduxProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Nordic 3L Technical Shell Jacket" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Jackets" })).toHaveAttribute(
      "href",
      "/shop/men/apparel/jackets",
    );

    await user.click(screen.getByRole("radio", { name: "L" }));
    expect(screen.getByRole("radio", { name: "L" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await user.click(
      screen.getByRole("button", { name: /add to cart — \$285\.00/i }),
    );
    expect(screen.getByText("Added to Cart (L)")).toBeInTheDocument();

    const materialsButton = screen.getByRole("button", {
      name: "Materials & Care",
    });
    expect(materialsButton).toHaveAttribute("aria-expanded", "false");
    await user.click(materialsButton);
    expect(materialsButton).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText("100% recycled 3-layer nylon with taped seams."),
    ).toBeInTheDocument();

    expect(screen.getByText("Elena Lindqvist")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "You May Also Like" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Heavyweight Ribbed Merino Beanie"),
    ).toBeInTheDocument();
  });

  it("disables Add to Cart when product is out of stock", () => {
    render(
      <ReduxProvider>
        <TooltipProvider>
          <ProductDetailView
            product={{ ...sampleProductDetail, stockCount: 0 }}
          />
        </TooltipProvider>
      </ReduxProvider>,
    );

    expect(
      screen.getByRole("button", { name: "Currently Out of Stock" }),
    ).toBeDisabled();
  });
});
