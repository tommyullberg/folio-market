"use client";

import { CartPageView } from "@/components/cart/cart-page-view";
import { useShopActions } from "@/hooks/use-shop-actions";
import {
  selectCartItems,
  selectCartPromoCode,
  useAppSelector,
} from "@/store/hooks";

export function ConnectedCartPage() {
  const items = useAppSelector(selectCartItems);
  const promoCode = useAppSelector(selectCartPromoCode);
  const {
    updateItemQuantity,
    removeItemFromCart,
    applyPromo,
    clearPromo,
    emptyCart,
  } = useShopActions();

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
