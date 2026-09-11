import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { WishlistItem } from "@/lib/cart-pricing";

export interface WishlistState {
  items: WishlistItem[];
  hydrated: boolean;
}

const initialState: WishlistState = {
  items: [],
  hydrated: false,
};

export const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    hydrateWishlist(state, action: PayloadAction<WishlistItem[]>) {
      state.items = action.payload;
      state.hydrated = true;
    },
    toggleWishlistItem(state, action: PayloadAction<WishlistItem>) {
      const existsIndex = state.items.findIndex(
        (item) => item.productId === action.payload.productId,
      );
      if (existsIndex >= 0) {
        state.items.splice(existsIndex, 1);
      } else {
        state.items.unshift(action.payload);
      }
    },
    removeFromWishlist(state, action: PayloadAction<number>) {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload,
      );
    },
    clearWishlist(state) {
      state.items = [];
    },
  },
});

export const {
  hydrateWishlist,
  toggleWishlistItem,
  removeFromWishlist,
  clearWishlist,
} = wishlistSlice.actions;

export const wishlistReducer = wishlistSlice.reducer;
