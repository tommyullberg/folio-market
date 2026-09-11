import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface UiState {
  cartDrawerOpen: boolean;
  cartPulseCounter: number;
}

const initialState: UiState = {
  cartDrawerOpen: false,
  cartPulseCounter: 0,
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    openCartDrawer(state) {
      state.cartDrawerOpen = true;
    },
    closeCartDrawer(state) {
      state.cartDrawerOpen = false;
    },
    setCartDrawerOpen(state, action: PayloadAction<boolean>) {
      state.cartDrawerOpen = action.payload;
    },
    triggerCartPulse(state) {
      state.cartPulseCounter += 1;
    },
  },
});

export const {
  openCartDrawer,
  closeCartDrawer,
  setCartDrawerOpen,
  triggerCartPulse,
} = uiSlice.actions;

export const uiReducer = uiSlice.reducer;
