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

function clampQuantity(quantity: number, stockCount: number): number {
  const safeQuantity = Math.max(1, Math.floor(quantity));
  if (stockCount > 0) {
    return Math.min(safeQuantity, stockCount);
  }
  return safeQuantity;
}

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart(
      state,
      action: PayloadAction<{ items: CartItem[]; promoCode: string | null }>,
    ) {
      state.items = action.payload.items;
      state.promoCode = resolvePromoCode(action.payload.promoCode)?.code ?? null;
      state.hydrated = true;
    },
    addToCart(state, action: PayloadAction<CartItem>) {
      const incoming = action.payload;
      if (incoming.stockCount <= 0) {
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
          incoming.stockCount,
        );
      } else {
        state.items.push({
          ...incoming,
          quantity: clampQuantity(incoming.quantity, incoming.stockCount),
        });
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
        target.quantity = clampQuantity(quantity, target.stockCount);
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
