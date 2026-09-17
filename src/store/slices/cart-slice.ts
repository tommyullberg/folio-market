import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { resolvePromoCode } from "@/lib/cart-pricing";
import type { CartItem } from "@/lib/cart-pricing";

export interface CartState {
  items: CartItem[];
  promoCode: string | null;
  hydrated: boolean;
}

const initialState: CartState = {
  items: [],
  promoCode: null,
  hydrated: false,
};

function getOtherSizesQuantity(
  items: readonly CartItem[],
  productId: number,
  excludeSize: string,
): number {
  let total = 0;
  for (const item of items) {
    if (item.productId === productId && item.size !== excludeSize) {
      total += item.quantity;
    }
  }
  return total;
}

function clampQuantity(quantity: number, maxAvailable: number): number {
  const safeQuantity = Math.max(1, Math.floor(quantity));
  if (maxAvailable > 0) {
    return Math.min(safeQuantity, maxAvailable);
  }
  return 0;
}

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart(
      state,
      action: PayloadAction<{ items: CartItem[]; promoCode: string | null }>,
    ) {
      const sanitized: CartItem[] = [];
      const allocatedByProduct = new Map<number, number>();

      for (const item of action.payload.items) {
        if (item.stockCount <= 0) {
          continue;
        }
        const used = allocatedByProduct.get(item.productId) ?? 0;
        const remaining = item.stockCount - used;
        if (remaining <= 0) {
          continue;
        }
        const safeQty = clampQuantity(item.quantity, remaining);
        if (safeQty <= 0) {
          continue;
        }
        sanitized.push({ ...item, quantity: safeQty });
        allocatedByProduct.set(item.productId, used + safeQty);
      }

      state.items = sanitized;
      state.promoCode = resolvePromoCode(action.payload.promoCode)?.code ?? null;
      state.hydrated = true;
    },
    addToCart(state, action: PayloadAction<CartItem>) {
      const incoming = action.payload;
      if (incoming.stockCount <= 0) {
        return;
      }

      const otherSizesQty = getOtherSizesQuantity(
        state.items,
        incoming.productId,
        incoming.size,
      );
      const maxForThisLine = Math.max(0, incoming.stockCount - otherSizesQty);
      if (maxForThisLine <= 0) {
        return;
      }

      const existing = state.items.find(
        (item) =>
          item.productId === incoming.productId && item.size === incoming.size,
      );

      if (existing) {
        existing.stockCount = incoming.stockCount;
        existing.unitPriceCents = incoming.unitPriceCents;
        existing.quantity = clampQuantity(
          existing.quantity + incoming.quantity,
          maxForThisLine,
        );
      } else {
        const safeQty = clampQuantity(incoming.quantity, maxForThisLine);
        if (safeQty > 0) {
          state.items.push({
            ...incoming,
            quantity: safeQty,
          });
        }
      }
    },
    updateCartQuantity(
      state,
      action: PayloadAction<{ productId: number; size: string; quantity: number }>,
    ) {
      const { productId, size, quantity } = action.payload;
      const index = state.items.findIndex(
        (item) => item.productId === productId && item.size === size,
      );
      if (index === -1) {
        return;
      }

      if (quantity <= 0) {
        state.items.splice(index, 1);
        return;
      }

      const target = state.items[index];
      if (target) {
        const otherSizesQty = getOtherSizesQuantity(
          state.items,
          productId,
          size,
        );
        const maxForThisLine = Math.max(0, target.stockCount - otherSizesQty);
        if (maxForThisLine <= 0) {
          state.items.splice(index, 1);
          return;
        }
        target.quantity = clampQuantity(quantity, maxForThisLine);
      }
    },
    removeFromCart(
      state,
      action: PayloadAction<{ productId: number; size: string }>,
    ) {
      state.items = state.items.filter(
        (item) =>
          !(
            item.productId === action.payload.productId &&
            item.size === action.payload.size
          ),
      );
    },
    applyPromoCode(state, action: PayloadAction<string>) {
      const matched = resolvePromoCode(action.payload);
      if (matched) {
        state.promoCode = matched.code;
      }
    },
    clearPromoCode(state) {
      state.promoCode = null;
    },
    clearCart(state) {
      state.items = [];
      state.promoCode = null;
    },
  },
});

export const {
  hydrateCart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  applyPromoCode,
  clearPromoCode,
  clearCart,
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;
