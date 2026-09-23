import { describe, expect, it } from "vitest";
import {
  calculateCartTotals,
  type CartItem,
  EXPRESS_SHIPPING_CENTS,
  FREE_SHIPPING_THRESHOLD_CENTS,
  resolvePromoCode,
  STANDARD_SHIPPING_CENTS,
} from "@/lib/cart-pricing";
import {
  type CatalogFilterState,
  countActiveFilters,
  toApiQueryParams,
} from "@/lib/catalog-search-params";
import {
  buildMyntraImageUrl,
  IMAGE_PRESETS,
  myntraImageLoader,
} from "@/lib/image-url";
import { anonymizeOrderContact, maskEmail } from "@/lib/order-privacy";
import { getCurrentSeasonalEditorial } from "@/lib/season";
import { makeStore } from "@/store";
import {
  selectCartDrawerOpen,
  selectCartHydrated,
  selectCartItemCount,
  selectCartPromoCode,
  selectCartPulseCounter,
  selectWishlistCount,
  selectWishlistHydrated,
} from "@/store/hooks";
import { addToCart, applyPromoCode } from "@/store/slices/cart-slice";
import { setCartDrawerOpen, triggerCartPulse } from "@/store/slices/ui-slice";
import {
  hydrateWishlist,
  toggleWishlistItem,
} from "@/store/slices/wishlist-slice";

const sampleItem: CartItem = {
  productId: 1001,
  slug: "merino-crew-1001",
  title: "Nordic Merino Crewneck",
  brand: "Folio",
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/knit.jpg",
  size: "M",
  color: "Charcoal",
  unitPriceCents: 7500,
  quantity: 1,
  stockCount: 5,
};

describe("Seasonal editorial configuration", () => {
  it("returns Spring, Summer, Autumn, and Winter edits based on calendar month", () => {
    const spring = getCurrentSeasonalEditorial(new Date("2026-04-15T12:00:00Z"));
    expect(spring.season).toBe("spring");
    expect(spring.eyebrow).toBe("SS26 / Spring Edit");
    expect(spring.ctaHref).toBe("/search?season=spring");

    const summer = getCurrentSeasonalEditorial(new Date("2026-07-15T12:00:00Z"));
    expect(summer.season).toBe("summer");
    expect(summer.eyebrow).toBe("SS26 / Summer Edit");
    expect(summer.ctaHref).toBe("/search?season=summer");

    const fall = getCurrentSeasonalEditorial(new Date("2026-10-15T12:00:00Z"));
    expect(fall.season).toBe("fall");
    expect(fall.eyebrow).toBe("AW26 / Autumn Edit");
    expect(fall.ctaHref).toBe("/search?season=fall");

    const winter = getCurrentSeasonalEditorial(new Date("2026-01-15T12:00:00Z"));
    expect(winter.season).toBe("winter");
    expect(winter.eyebrow).toBe("AW26 / Winter Edit");
    expect(winter.ctaHref).toBe("/search?season=winter");
  });
});

describe("Image URL presets and loader clamping", () => {
  it("applies every named preset with expected dimensions", () => {
    const raw =
      "http://assets.myntassets.com/v1/images/style/properties/shoe.jpg";

    for (const [preset, dims] of Object.entries(IMAGE_PRESETS)) {
      const url = buildMyntraImageUrl(
        raw,
        preset as keyof typeof IMAGE_PRESETS,
      );
      expect(url).toBe(
        `https://assets.myntassets.com/h_${dims.height},q_${dims.quality},w_${dims.width}/v1/images/style/properties/shoe.jpg`,
      );
    }
  });

  it("clamps loader width between 120 and 1400 and preserves empty or invalid URLs", () => {
    const raw =
      "https://assets.myntassets.com/v1/images/style/properties/coat.jpg";

    expect(myntraImageLoader({ src: raw, width: 40 })).toContain(
      "/h_150,q_82,w_120/",
    );
    expect(myntraImageLoader({ src: raw, width: 3840, quality: 90 })).toContain(
      "/h_1750,q_90,w_1400/",
    );
    expect(buildMyntraImageUrl("   ")).toBe("");
    expect(buildMyntraImageUrl("not-a-valid-url")).toBe("not-a-valid-url");
  });
});

describe("Cart pricing edge cases", () => {
  it("handles empty cart, threshold boundary, promo codes, and express delivery", () => {
    const empty = calculateCartTotals([], null);
    expect(empty.subtotalCents).toBe(0);
    expect(empty.shippingCents).toBe(0);
    expect(empty.totalCents).toBe(0);
    expect(empty.remainingForFreeShippingCents).toBe(
      FREE_SHIPPING_THRESHOLD_CENTS,
    );

    const belowThreshold = calculateCartTotals([sampleItem], null, "standard");
    expect(belowThreshold.unlockedFreeShipping).toBe(false);
    expect(belowThreshold.shippingCents).toBe(STANDARD_SHIPPING_CENTS);
    expect(belowThreshold.totalCents).toBe(7500 + STANDARD_SHIPPING_CENTS);

    const atThreshold = calculateCartTotals(
      [{ ...sampleItem, quantity: 2 }],
      null,
      "standard",
    );
    expect(atThreshold.unlockedFreeShipping).toBe(true);
    expect(atThreshold.shippingCents).toBe(0);

    const withWinterPromo = calculateCartTotals(
      [{ ...sampleItem, quantity: 2 }],
      "winter15",
      "express",
    );
    expect(withWinterPromo.appliedPromo?.code).toBe("WINTER15");
    expect(withWinterPromo.discountCents).toBe(2250);
    expect(withWinterPromo.shippingCents).toBe(EXPRESS_SHIPPING_CENTS);
    expect(withWinterPromo.totalCents).toBe(
      15000 - 2250 + EXPRESS_SHIPPING_CENTS,
    );

    expect(resolvePromoCode("  welcome10 ")).toMatchObject({
      code: "WELCOME10",
      percentOff: 10,
    });
    expect(resolvePromoCode("NONEXISTENT")).toBeNull();
  });
});

describe("Catalog search params and Redux selectors", () => {
  it("serializes active filter state into ProductQueryParams and counts active filters", () => {
    const state: CatalogFilterState = {
      q: "jacket",
      gender: "men",
      category: "apparel",
      type: "jackets",
      brand: ["nike", "puma"],
      color: ["black"],
      season: ["winter"],
      usage: ["casual"],
      size: ["M", "L"],
      minPrice: 50,
      maxPrice: 250,
      minRating: 4,
      inStock: true,
      onSale: true,
      newArrival: true,
      sort: "price-asc",
      page: 2,
      view: "list",
    };

    expect(countActiveFilters(state)).toBe(13);

    const params = toApiQueryParams(state);
    expect(params).toMatchObject({
      q: "jacket",
      gender: "men",
      category: "apparel",
      type: "jackets",
      brand: "nike,puma",
      color: "black",
      season: "winter",
      usage: "casual",
      size: "M,L",
      minPrice: 50,
      maxPrice: 250,
      minRating: 4,
      inStock: true,
      onSale: true,
      newArrival: true,
      sort: "price-asc",
      page: 2,
      view: "list",
    });
  });

  it("exposes accurate Redux selectors for cart, wishlist, and ui slices", () => {
    const store = makeStore();

    expect(selectCartHydrated(store.getState())).toBe(false);
    expect(selectWishlistHydrated(store.getState())).toBe(false);
    expect(selectCartItemCount(store.getState())).toBe(0);
    expect(selectCartDrawerOpen(store.getState())).toBe(false);

    // Out-of-stock item is ignored
    store.dispatch(addToCart({ ...sampleItem, stockCount: 0 }));
    expect(selectCartItemCount(store.getState())).toBe(0);

    store.dispatch(addToCart({ ...sampleItem, quantity: 2 }));
    store.dispatch(applyPromoCode("invalid"));
    expect(selectCartPromoCode(store.getState())).toBeNull();

    store.dispatch(applyPromoCode("folio10"));
    expect(selectCartPromoCode(store.getState())).toBe("FOLIO10");
    expect(selectCartItemCount(store.getState())).toBe(2);

    store.dispatch(hydrateWishlist([]));
    expect(selectWishlistHydrated(store.getState())).toBe(true);
    store.dispatch(
      toggleWishlistItem({
        productId: 1001,
        slug: "merino-crew-1001",
        title: "Nordic Merino Crewneck",
        brand: "Folio",
        imageUrl: sampleItem.imageUrl,
        priceCents: 7500,
        originalPriceCents: null,
        discountPercent: 0,
        rating: 4.8,
        stockCount: 5,
        defaultSize: "M",
        color: "Charcoal",
      }),
    );
    expect(selectWishlistCount(store.getState())).toBe(1);

    store.dispatch(setCartDrawerOpen(true));
    store.dispatch(triggerCartPulse());
    expect(selectCartDrawerOpen(store.getState())).toBe(true);
    expect(selectCartPulseCounter(store.getState())).toBe(1);
  });
});

describe("Order privacy anonymization", () => {
  it("masks personal email, name, street address, and postal code before persistence", () => {
    expect(maskEmail("elena.lindqvist@example.com")).toBe("el***@example.com");
    expect(maskEmail("invalid")).toBe("***@redacted.invalid");

    const anonymized = anonymizeOrderContact({
      customerEmail: "elena.lindqvist@example.com",
      firstName: "Elena",
      lastName: "Lindqvist",
      addressLine1: "Vasagatan 16, Apt 4B",
      addressLine2: "Floor 4",
      city: "Stockholm",
      postalCode: "111 20",
      country: "Sweden",
    });

    expect(anonymized).toEqual({
      customerEmail: "el***@example.com",
      firstName: "E***",
      lastName: "L***",
      addressLine1: "Vas***",
      addressLine2: "***",
      city: "Stockholm",
      postalCode: "11***",
      country: "Sweden",
    });
  });
});
