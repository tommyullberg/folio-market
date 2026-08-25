import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  buildProductsQueryString,
  fetchTaxonomy,
} from "@/lib/api-client";

describe("api-client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("serializes only defined product query parameters", () => {
    const query = buildProductsQueryString({
      q: "trail",
      gender: "men",
      minPrice: 50,
      onSale: true,
      inStock: false,
      page: 2,
      sort: "price-asc",
    });

    expect(query).toBe(
      "q=trail&gender=men&minPrice=50&onSale=true&sort=price-asc&page=2",
    );
  });

  it("parses validated JSON responses from fetchTaxonomy", async () => {
    const payload = {
      totalProducts: 2840,
      departments: [
        {
          slug: "men",
          label: "Men",
          count: 1400,
          categories: [],
        },
      ],
    };

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const result = await fetchTaxonomy();
    expect(result.totalProducts).toBe(2840);
    expect(result.departments[0]?.slug).toBe("men");
  });

  it("throws ApiError with server message on non-OK responses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Catalog temporarily unavailable" }), {
        status: 503,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(fetchTaxonomy()).rejects.toMatchObject({
      name: "ApiError",
      status: 503,
      message: "Catalog temporarily unavailable",
    });
    await expect(fetchTaxonomy()).rejects.toBeInstanceOf(ApiError);
  });
});
