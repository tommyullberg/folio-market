import { beforeEach, describe, expect, it } from "vitest";
import type { CartItem, WishlistItem } from "@/lib/cart-pricing";
import { makeStore } from "@/store";
import {
  CART_STORAGE_KEY,
  WISHLIST_STORAGE_KEY,
  loadPersistedCart,
  loadPersistedWishlist,
} from "@/store/persistence";
import {
  addToCart,
  applyPromoCode,
  clearCart,
  clearPromoCode,
  hydrateCart,
  removeFromCart,
  updateCartQuantity,
} from "@/store/slices/cart-slice";
import {
  closeCartDrawer,
  openCartDrawer,
  triggerCartPulse,
} from "@/store/slices/ui-slice";
import {
  clearWishlist,
  removeFromWishlist,
  toggleWishlistItem,
} from "@/store/slices/wishlist-slice";

const jacketItem: CartItem = {
  productId: 15970,
  slug: "nordic-shell-15970",
  title: "Nordic 3L Shell Jacket",
  brand: "Folio",
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/demo.jpg",
  size: "M",
  color: "Olive",
  unitPriceCents: 28500,
  quantity: 1,
  stockCount: 3,
};

const wishlistEntry: WishlistItem = {
  productId: 15970,
  slug: "nordic-shell-15970",
  title: "Nordic 3L Shell Jacket",
  brand: "Folio",
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/demo.jpg",
  priceCents: 28500,
  originalPriceCents: 32000,
  discountPercent: 11,
  rating: 4.9,
  stockCount: 3,
  defaultSize: "M",
  color: "Olive",
};

describe("Redux Toolkit store and persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("handles cart add, stock ceiling, quantity updates, promo codes, and persistence", () => {
    const store = makeStore();

    store.dispatch(addToCart(jacketItem));
    store.dispatch(addToCart({ ...jacketItem, quantity: 5 }));
    expect(store.getState().cart.items).toHaveLength(1);
    expect(store.getState().cart.items[0]?.quantity).toBe(3);

    // Stock ceiling across sizes blocks adding size L while all 3 units are in size M
    store.dispatch(addToCart({ ...jacketItem, size: "L", quantity: 1 }));
    expect(store.getState().cart.items).toHaveLength(1);

    // Lowering size M to 2 frees 1 unit for size L
    store.dispatch(updateCartQuantity({ productId: 15970, size: "M", quantity: 2 }));
    store.dispatch(addToCart({ ...jacketItem, size: "L", quantity: 2 }));
    expect(store.getState().cart.items).toHaveLength(2);
    expect(store.getState().cart.items[1]?.quantity).toBe(1);

    store.dispatch(applyPromoCode("folio10"));
    expect(store.getState().cart.promoCode).toBe("FOLIO10");

    const persisted = loadPersistedCart();
    expect(persisted.items).toHaveLength(2);
    expect(persisted.promoCode).toBe("FOLIO10");

    store.dispatch(updateCartQuantity({ productId: 15970, size: "M", quantity: 0 }));
    expect(store.getState().cart.items).toHaveLength(1);

    store.dispatch(clearPromoCode());
    expect(store.getState().cart.promoCode).toBeNull();

    store.dispatch(removeFromCart({ productId: 15970, size: "L" }));
    expect(store.getState().cart.items).toHaveLength(0);

    store.dispatch(addToCart(jacketItem));
    store.dispatch(clearCart());
    expect(store.getState().cart.items).toHaveLength(0);
  });

  it("handles wishlist toggle, removal, persistence, and UI drawer state", () => {
    const store = makeStore();

    store.dispatch(toggleWishlistItem(wishlistEntry));
    expect(store.getState().wishlist.items).toHaveLength(1);
    expect(loadPersistedWishlist()).toHaveLength(1);

    store.dispatch(toggleWishlistItem(wishlistEntry));
    expect(store.getState().wishlist.items).toHaveLength(0);

    store.dispatch(toggleWishlistItem(wishlistEntry));
    store.dispatch(removeFromWishlist(15970));
    expect(store.getState().wishlist.items).toHaveLength(0);

    store.dispatch(toggleWishlistItem(wishlistEntry));
    store.dispatch(clearWishlist());
    expect(store.getState().wishlist.items).toHaveLength(0);

    store.dispatch(openCartDrawer());
    expect(store.getState().ui.cartDrawerOpen).toBe(true);
    store.dispatch(triggerCartPulse());
    expect(store.getState().ui.cartPulseCounter).toBe(1);
    store.dispatch(closeCartDrawer());
    expect(store.getState().ui.cartDrawerOpen).toBe(false);
  });

  it("sanitizes stale out-of-stock and over-stock entries on hydrateCart", () => {
    const store = makeStore();
    store.dispatch(
      hydrateCart({
        items: [
          { ...jacketItem, size: "M", quantity: 2, stockCount: 3 },
          { ...jacketItem, size: "L", quantity: 4, stockCount: 3 },
          { ...jacketItem, productId: 99999, size: "S", quantity: 1, stockCount: 0 },
        ],
        promoCode: "invalid-code",
      }),
    );

    expect(store.getState().cart.hydrated).toBe(true);
    expect(store.getState().cart.promoCode).toBeNull();
    expect(store.getState().cart.items).toHaveLength(2);
    expect(store.getState().cart.items[0]?.quantity).toBe(2);
    expect(store.getState().cart.items[1]?.quantity).toBe(1);
  });

  it("recovers safely from corrupted localStorage payloads", () => {
    window.localStorage.setItem(CART_STORAGE_KEY, "{not valid json");
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify({ bad: true }));

    expect(loadPersistedCart()).toEqual({ items: [], promoCode: null });
    expect(loadPersistedWishlist()).toEqual([]);
  });
});
