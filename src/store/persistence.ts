import { z } from "zod";
import type { CartItem, WishlistItem } from "@/lib/cart-pricing";

export const CART_STORAGE_KEY = "folio-cart-v1";
export const WISHLIST_STORAGE_KEY = "folio-wishlist-v1";

const cartItemSchema = z.object({
  productId: z.number().int().positive(),
  slug: z.string(),
  title: z.string(),
  brand: z.string(),
  imageUrl: z.string(),
  size: z.string(),
  color: z.string(),
  unitPriceCents: z.number().int().nonnegative(),
  quantity: z.number().int().positive(),
  stockCount: z.number().int().nonnegative(),
});

const persistedCartSchema = z.object({
  items: z.array(cartItemSchema),
  promoCode: z.string().nullable(),
});

const wishlistItemSchema = z.object({
  productId: z.number().int().positive(),
  slug: z.string(),
  title: z.string(),
  brand: z.string(),
  imageUrl: z.string(),
  priceCents: z.number().int().nonnegative(),
  originalPriceCents: z.number().int().nonnegative().nullable(),
  discountPercent: z.number().int().min(0).max(95),
  rating: z.number().min(0).max(5),
  stockCount: z.number().int().nonnegative(),
  defaultSize: z.string(),
  color: z.string(),
});

const persistedWishlistSchema = z.array(wishlistItemSchema);

export interface PersistedCartPayload {
  items: CartItem[];
  promoCode: string | null;
}

export function loadPersistedCart(): PersistedCartPayload {
  if (typeof window === "undefined") {
    return { items: [], promoCode: null };
  }

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return { items: [], promoCode: null };
    }
    const parsed = persistedCartSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return { items: [], promoCode: null };
    }
    return parsed.data;
  } catch {
    return { items: [], promoCode: null };
  }
}

export function savePersistedCart(payload: PersistedCartPayload): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage write errors in private/restricted browsers
  }
}

export function loadPersistedWishlist(): WishlistItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = persistedWishlistSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return [];
    }
    return parsed.data;
  } catch {
    return [];
  }
}

export function savePersistedWishlist(items: readonly WishlistItem[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage write errors in private/restricted browsers
  }
}
