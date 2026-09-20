"use client";

import { createContext, useContext } from "react";

export interface FlyToCartRequest {
  imageUrl: string;
  alt: string;
  sourceElement?: HTMLElement | null;
  onArrive?: () => void;
}

export interface FlyToCartContextValue {
  launchFlyToCart: (request: FlyToCartRequest) => void;
}

const defaultValue: FlyToCartContextValue = {
  launchFlyToCart: (request) => {
    request.onArrive?.();
  },
};

export const FlyToCartContext =
  createContext<FlyToCartContextValue>(defaultValue);

export function useFlyToCart(): FlyToCartContextValue {
  return useContext(FlyToCartContext);
}
