import { http, HttpResponse } from "msw";
import type {
  ProductsResponse,
  ProductSummary,
  TaxonomyResponse,
} from "@/lib/schemas/catalog";
import type {
  CreateOrderRequest,
  OrderConfirmation,
} from "@/lib/schemas/checkout";

export const mockTrailShoe: ProductSummary = {
  id: 24510,
  slug: "salomon-xt-6-trail-24510",
  title: "Salomon XT-6 Trail Shoe",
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
  season: "Fall",
  seasonSlug: "fall",
  year: 2026,
  usage: "Sports",
  usageSlug: "sports",
  priceCents: 18500,
  originalPriceCents: 21500,
  discountPercent: 14,
  rating: 4.9,
  reviewCount: 84,
  stockCount: 6,
  sizes: ["41", "42", "43"],
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/trail.jpg",
  isFeatured: true,
  isNewArrival: true,
};

export const mockProductsResponse: ProductsResponse = {
  items: [mockTrailShoe],
  total: 1,
  page: 1,
  limit: 24,
  totalPages: 1,
  facets: {
    genders: [{ value: "men", label: "Men", count: 1 }],
    categories: [{ value: "footwear", label: "Footwear", count: 1 }],
    types: [{ value: "sports-shoes", label: "Sports Shoes", count: 1 }],
    brands: [{ value: "salomon", label: "Salomon", count: 1 }],
    colors: [{ value: "black", label: "Black", count: 1 }],
    seasons: [{ value: "fall", label: "Fall", count: 1 }],
    usages: [{ value: "sports", label: "Sports", count: 1 }],
    sizes: [{ value: "42", label: "42", count: 1 }],
    priceRange: { minCents: 18500, maxCents: 18500 },
  },
};

export const mockTaxonomyResponse: TaxonomyResponse = {
  totalProducts: 2840,
  departments: [
    {
      slug: "men",
      label: "Men",
      count: 1400,
      categories: [
        {
          slug: "footwear",
          label: "Footwear",
          count: 420,
          types: [{ slug: "sports-shoes", label: "Sports Shoes", count: 180 }],
        },
      ],
    },
  ],
};

export const storefrontHandlers = [
  http.get("*/api/products", () => {
    return HttpResponse.json(mockProductsResponse);
  }),

  http.get("*/api/taxonomy", () => {
    return HttpResponse.json(mockTaxonomyResponse);
  }),

  http.post("*/api/orders", async ({ request }) => {
    const body = (await request.json()) as CreateOrderRequest;
    const subtotalCents = body.items.reduce(
      (sum, item) => sum + item.quantity * mockTrailShoe.priceCents,
      0,
    );
    const shippingCents = body.deliveryMethod === "express" ? 1500 : 0;

    const confirmation: OrderConfirmation = {
      orderNumber: "FM-2026-MSW001",
      status: "confirmed",
      createdAt: "2026-09-23T20:09:58.000Z",
      customerEmail: body.customerEmail,
      firstName: body.firstName,
      lastName: body.lastName,
      addressLine1: body.addressLine1,
      addressLine2: body.addressLine2 ?? null,
      city: body.city,
      postalCode: body.postalCode,
      country: body.country,
      deliveryMethod: body.deliveryMethod,
      paymentMethod: body.paymentMethod,
      promoCode: body.promoCode ?? null,
      subtotalCents,
      discountCents: 0,
      shippingCents,
      totalCents: subtotalCents + shippingCents,
      items: body.items.map((item) => ({
        productId: item.productId,
        productTitle: mockTrailShoe.title,
        productBrand: mockTrailShoe.brand,
        productImageUrl: mockTrailShoe.imageUrl,
        size: item.size,
        quantity: item.quantity,
        unitPriceCents: mockTrailShoe.priceCents,
        lineTotalCents: item.quantity * mockTrailShoe.priceCents,
      })),
    };

    return HttpResponse.json(confirmation, { status: 201 });
  }),
];
