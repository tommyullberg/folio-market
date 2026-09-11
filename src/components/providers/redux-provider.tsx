"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/store";
import {
  CART_STORAGE_KEY,
  WISHLIST_STORAGE_KEY,
  loadPersistedCart,
  loadPersistedWishlist,
} from "@/store/persistence";
import { hydrateCart } from "@/store/slices/cart-slice";
import { hydrateWishlist } from "@/store/slices/wishlist-slice";

interface ReduxProviderProps {
  children: ReactNode;
}

export function ReduxProvider({ children }: ReduxProviderProps) {
  const [store] = useState(() => makeStore());

  useEffect(() => {
    store.dispatch(hydrateCart(loadPersistedCart()));
    store.dispatch(hydrateWishlist(loadPersistedWishlist()));

    function handleStorage(event: StorageEvent): void {
      if (event.key === null || event.key === CART_STORAGE_KEY) {
        store.dispatch(hydrateCart(loadPersistedCart()));
      }
      if (event.key === null || event.key === WISHLIST_STORAGE_KEY) {
        store.dispatch(hydrateWishlist(loadPersistedWishlist()));
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
