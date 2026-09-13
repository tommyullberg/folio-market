"use client";

import { WishlistPageView } from "@/components/wishlist/wishlist-page-view";
import { useShopActions } from "@/hooks/use-shop-actions";
import { selectWishlistItems, useAppSelector } from "@/store/hooks";

export function ConnectedWishlistPage() {
  const items = useAppSelector(selectWishlistItems);
  const { removeWishlistEntry, moveWishlistToBag, emptyWishlist } =
    useShopActions();

  return (
    <WishlistPageView
      items={items}
      onRemoveItem={removeWishlistEntry}
      onMoveToBag={moveWishlistToBag}
      onClearWishlist={emptyWishlist}
    />
  );
}
