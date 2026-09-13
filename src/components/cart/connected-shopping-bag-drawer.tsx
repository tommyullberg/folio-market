"use client";

import { ShoppingBagDrawer } from "@/components/cart/shopping-bag-drawer";
import { useShopActions } from "@/hooks/use-shop-actions";
import {
  selectCartDrawerOpen,
  selectCartItems,
  selectCartPromoCode,
  useAppSelector,
} from "@/store/hooks";

export function ConnectedShoppingBagDrawer() {
  const open = useAppSelector(selectCartDrawerOpen);
  const items = useAppSelector(selectCartItems);
  const promoCode = useAppSelector(selectCartPromoCode);
  const {
    setDrawerOpen,
    updateItemQuantity,
    removeItemFromCart,
    applyPromo,
    clearPromo,
  } = useShopActions();

  return (
    <ShoppingBagDrawer
      open={open}
      onOpenChange={setDrawerOpen}
      items={items}
      promoCode={promoCode}
      onUpdateQuantity={updateItemQuantity}
      onRemoveItem={removeItemFromCart}
      onApplyPromo={applyPromo}
      onClearPromo={clearPromo}
    />
  );
}
