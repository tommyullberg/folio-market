import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from "@reduxjs/toolkit";
import {
  savePersistedCart,
  savePersistedWishlist,
} from "@/store/persistence";
import {
  addToCart,
  applyPromoCode,
  cartReducer,
  clearCart,
  clearPromoCode,
  removeFromCart,
  updateCartQuantity,
} from "@/store/slices/cart-slice";
import { uiReducer } from "@/store/slices/ui-slice";
import {
  clearWishlist,
  removeFromWishlist,
  toggleWishlistItem,
  wishlistReducer,
} from "@/store/slices/wishlist-slice";

const persistenceMiddleware = createListenerMiddleware();

export function makeStore() {
  const store = configureStore({
    reducer: {
      cart: cartReducer,
      wishlist: wishlistReducer,
      ui: uiReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(persistenceMiddleware.middleware),
  });

  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

persistenceMiddleware.startListening({
  matcher: isAnyOf(
    addToCart,
    updateCartQuantity,
    removeFromCart,
    applyPromoCode,
    clearPromoCode,
    clearCart,
  ),
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    savePersistedCart({
      items: state.cart.items,
      promoCode: state.cart.promoCode,
    });
  },
});

persistenceMiddleware.startListening({
  matcher: isAnyOf(toggleWishlistItem, removeFromWishlist, clearWishlist),
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    savePersistedWishlist(state.wishlist.items);
  },
});
