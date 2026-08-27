import { describe, expect, it } from "vitest";
import { buildMyntraImageUrl, myntraImageLoader } from "@/lib/image-url";
import {
  healthResponseSchema,
  productQuerySchema,
  taxonomyResponseSchema,
} from "@/lib/schemas/catalog";

describe("buildMyntraImageUrl", () => {
  it("injects Myntra CDN resize parameters and upgrades http to https", () => {
    const raw =
      "http://assets.myntassets.com/v1/images/style/properties/7a5b82d1372a7a5c6de67ae7a314fd91_images.jpg";

    expect(buildMyntraImageUrl(raw, "card")).toBe(
      "https://assets.myntassets.com/h_640,q_82,w_480/v1/images/style/properties/7a5b82d1372a7a5c6de67ae7a314fd91_images.jpg",
    );
    expect(buildMyntraImageUrl(raw, "thumb")).toBe(
      "https://assets.myntassets.com/h_240,q_75,w_180/v1/images/style/properties/7a5b82d1372a7a5c6de67ae7a314fd91_images.jpg",
    );
    expect(buildMyntraImageUrl(raw, "detail")).toBe(
      "https://assets.myntassets.com/h_1200,q_88,w_900/v1/images/style/properties/7a5b82d1372a7a5c6de67ae7a314fd91_images.jpg",
    );
  });

  it("replaces existing resize transform prefixes cleanly", () => {
    const resized =
      "https://assets.myntassets.com/h_240,q_75,w_180/v1/images/style/properties/demo.jpg";

    expect(buildMyntraImageUrl(resized, "hero")).toBe(
      "https://assets.myntassets.com/h_1500,q_88,w_1200/v1/images/style/properties/demo.jpg",
    );
  });

  it("leaves non-Myntra URLs untouched", () => {
    expect(buildMyntraImageUrl("https://cdn.example.com/photo.jpg", "card")).toBe(
      "https://cdn.example.com/photo.jpg",
    );
  });

  it("generates direct Myntra CDN URLs in myntraImageLoader without Next proxy", () => {
    const url = myntraImageLoader({
      src: "https://assets.myntassets.com/v1/images/style/properties/demo.jpg",
      width: 640,
      quality: 80,
    });

    expect(url).toBe(
      "https://assets.myntassets.com/h_800,q_80,w_640/v1/images/style/properties/demo.jpg",
    );
  });
});

describe("catalog Zod schemas", () => {
  it("applies defaults and coerces query parameters", () => {
    const parsed = productQuerySchema.parse({
      q: "  jacket  ",
      minPrice: "50",
      maxPrice: "300",
      minRating: "4.5",
      inStock: "true",
      onSale: "1",
      page: "2",
      limit: "12",
      sort: "price-asc",
    });

    expect(parsed.q).toBe("jacket");
    expect(parsed.minPrice).toBe(50);
    expect(parsed.maxPrice).toBe(300);
    expect(parsed.minRating).toBe(4.5);
    expect(parsed.inStock).toBe(true);
    expect(parsed.onSale).toBe(true);
    expect(parsed.page).toBe(2);
    expect(parsed.limit).toBe(12);
    expect(parsed.sort).toBe("price-asc");
    expect(parsed.view).toBe("grid");
  });

  it("falls back safely on invalid sort or view values", () => {
    const parsed = productQuerySchema.parse({
      sort: "invalid-sort",
      view: "carousel",
    });

    expect(parsed.sort).toBe("featured");
    expect(parsed.view).toBe("grid");
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(24);
  });

  it("validates taxonomy and health response payloads", () => {
    const taxonomy = taxonomyResponseSchema.parse({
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
              types: [{ slug: "sports-shoes", label: "Sports Shoes", count: 150 }],
            },
          ],
        },
      ],
    });
    expect(taxonomy.totalProducts).toBe(2840);

    const health = healthResponseSchema.parse({
      status: "ok",
      database: "connected",
      productCount: 2840,
      timestamp: "2026-08-22T20:00:00.000Z",
    });
    expect(health.status).toBe("ok");
  });
});
