"use client";

import { CartPageView } from "@/components/cart/cart-page-view";
import { StorefrontPageSkeleton } from "@/components/cart/storefront-page-skeleton";
import { useShopActions } from "@/hooks/use-shop-actions";
import {
  selectCartHydrated,
  selectCartItems,
  selectCartPromoCode,
  useAppSelector,
} from "@/store/hooks";

export function ConnectedCartPage() {
  const items = useAppSelector(selectCartItems);
  const promoCode = useAppSelector(selectCartPromoCode);
  const hydrated = useAppSelector(selectCartHydrated);
  const {
    updateItemQuantity,
    removeItemFromCart,
    applyPromo,
    clearPromo,
    emptyCart,
  } = useShopActions();

  if (!hydrated && items.length === 0) {
    return (
      <StorefrontPageSkeleton label="Loading shopping cart" columns="split" />
    );
  }

  return (
    <CartPageView
      items={items}
      promoCode={promoCode}
      onUpdateQuantity={updateItemQuantity}
      onRemoveItem={removeItemFromCart}
      onApplyPromo={applyPromo}
      onClearPromo={clearPromo}
      onClearCart={emptyCart}
    />
  );
}
