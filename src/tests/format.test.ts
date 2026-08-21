import { describe, expect, it } from "vitest";
import {
  derivePricing,
  deriveSizes,
  extractBrand,
  normalizeGender,
  normalizeMyntraUrl,
  parseCsvLine,
} from "@/lib/catalog-seed-helpers";
import {
  clamp,
  formatPriceCents,
  parseNonNegativeInt,
  parsePositiveInt,
  slugify,
} from "@/lib/format";

describe("format utilities", () => {
  it("slugifies text cleanly", () => {
    expect(slugify("Sports Shoes & Gear!")).toBe("sports-shoes-gear");
    expect(slugify("  Levi's Men's Jeans  ")).toBe("levi-s-men-s-jeans");
  });

  it("parses positive and non-negative integers safely", () => {
    expect(parsePositiveInt("42", 1)).toBe(42);
    expect(parsePositiveInt("0", 1)).toBe(1);
    expect(parsePositiveInt("-5", 1)).toBe(1);
    expect(parsePositiveInt("12px", 1)).toBe(1);
    expect(parseNonNegativeInt("0", 10)).toBe(0);
    expect(parseNonNegativeInt("abc", 10)).toBe(10);
  });

  it("formats prices in USD cents and clamps ranges", () => {
    expect(formatPriceCents(28500)).toBe("$285.00");
    expect(formatPriceCents(4550)).toBe("$45.50");
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(-2, 0, 10)).toBe(0);
  });
});

describe("catalog seed helpers", () => {
  it("parses CSV lines with quoted commas", () => {
    expect(parseCsvLine('15970,Men,"Apparel, Outerwear",Topwear')).toEqual([
      "15970",
      "Men",
      "Apparel, Outerwear",
      "Topwear",
    ]);
  });

  it("normalizes Myntra image URLs to HTTPS", () => {
    expect(
      normalizeMyntraUrl("http://assets.myntassets.com/v1/images/style/properties/demo.jpg"),
    ).toBe("https://assets.myntassets.com/v1/images/style/properties/demo.jpg");
    expect(normalizeMyntraUrl("https://example.com/other.jpg")).toBeNull();
  });

  it("extracts multi-word brands and normalizes genders", () => {
    expect(extractBrand("United Colors of Benetton Men Navy Polo")).toBe(
      "United Colors of Benetton",
    );
    expect(extractBrand("Nike Men Air Max Running Shoe")).toBe("Nike");
    expect(normalizeGender("Boys")).toBe("Men");
    expect(normalizeGender("Girls")).toBe("Women");
    expect(normalizeGender("Unisex")).toBe("Unisex");
  });

  it("derives deterministic pricing and sizes", () => {
    const first = derivePricing(15970, "Footwear", "Sports Shoes");
    const second = derivePricing(15970, "Footwear", "Sports Shoes");
    expect(first).toEqual(second);
    expect(first.priceCents).toBeGreaterThanOrEqual(1200);
    expect(deriveSizes("Footwear", "Shoes", "Sports Shoes", "Women")).toEqual([
      "36",
      "37",
      "38",
      "39",
      "40",
      "41",
    ]);
  });
});
