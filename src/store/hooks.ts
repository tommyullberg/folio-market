"use client";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export function selectCartItems(state: RootState) {
  return state.cart.items;
}

export function selectCartPromoCode(state: RootState) {
  return state.cart.promoCode;
}

export function selectCartHydrated(state: RootState) {
  return state.cart.hydrated;
}

export function selectCartItemCount(state: RootState): number {
  let count = 0;
  for (const item of state.cart.items) {
    count += item.quantity;
  }
  return count;
}

export function selectWishlistItems(state: RootState) {
  return state.wishlist.items;
}

export function selectWishlistCount(state: RootState): number {
  return state.wishlist.items.length;
}

export function selectWishlistHydrated(state: RootState): boolean {
  return state.wishlist.hydrated;
}

export function selectCartDrawerOpen(state: RootState): boolean {
  return state.ui.cartDrawerOpen;
}

export function selectCartPulseCounter(state: RootState): number {
  return state.ui.cartPulseCounter;
}
