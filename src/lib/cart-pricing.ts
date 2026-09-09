export const FREE_SHIPPING_THRESHOLD_CENTS = 15_000;
export const STANDARD_SHIPPING_CENTS = 1_200;
export const EXPRESS_SHIPPING_CENTS = 1_500;

export type DeliveryMethod = "standard" | "express";

export interface CartItem {
  productId: number;
  slug: string;
  title: string;
  brand: string;
  imageUrl: string;
  size: string;
  color: string;
  unitPriceCents: number;
  quantity: number;
  stockCount: number;
}

export interface WishlistItem {
  productId: number;
  slug: string;
  title: string;
  brand: string;
  imageUrl: string;
  priceCents: number;
  originalPriceCents: number | null;
  discountPercent: number;
  rating: number;
  stockCount: number;
  defaultSize: string;
  color: string;
}

export interface PromoDefinition {
  code: string;
  percentOff: number;
  description: string;
}

export const PROMO_CODES: Record<string, PromoDefinition> = {
  FOLIO10: {
    code: "FOLIO10",
    percentOff: 10,
    description: "10% off your order",
  },
  WELCOME10: {
    code: "WELCOME10",
    percentOff: 10,
    description: "10% welcome discount",
  },
  WINTER15: {
    code: "WINTER15",
    percentOff: 15,
    description: "15% seasonal edit discount",
  },
};

export function resolvePromoCode(rawCode: string | null): PromoDefinition | null {
  if (!rawCode) {
    return null;
  }
  const normalized = rawCode.trim().toUpperCase();
  return PROMO_CODES[normalized] ?? null;
}

export interface CartTotals {
  itemCount: number;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  freeShippingProgress: number;
  remainingForFreeShippingCents: number;
  unlockedFreeShipping: boolean;
  appliedPromo: PromoDefinition | null;
}

export function calculateCartTotals(
  items: readonly CartItem[],
  promoCode: string | null = null,
  deliveryMethod: DeliveryMethod = "standard",
): CartTotals {
  let itemCount = 0;
  let subtotalCents = 0;

  for (const item of items) {
    itemCount += item.quantity;
    subtotalCents += item.unitPriceCents * item.quantity;
  }

  const appliedPromo = resolvePromoCode(promoCode);
  const discountCents = appliedPromo
    ? Math.round((subtotalCents * appliedPromo.percentOff) / 100)
    : 0;

  const afterDiscountCents = Math.max(0, subtotalCents - discountCents);
  const unlockedFreeShipping = afterDiscountCents >= FREE_SHIPPING_THRESHOLD_CENTS;
  const remainingForFreeShippingCents = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - afterDiscountCents,
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((afterDiscountCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100),
  );

  let shippingCents = 0;
  if (itemCount > 0) {
    if (deliveryMethod === "express") {
      shippingCents = unlockedFreeShipping ? 0 : EXPRESS_SHIPPING_CENTS;
    } else {
      shippingCents = unlockedFreeShipping ? 0 : STANDARD_SHIPPING_CENTS;
    }
  }

  return {
    itemCount,
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents: afterDiscountCents + shippingCents,
    freeShippingProgress,
    remainingForFreeShippingCents,
    unlockedFreeShipping,
    appliedPromo,
  };
}
