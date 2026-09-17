"use client";

import { StorefrontPageSkeleton } from "@/components/cart/storefront-page-skeleton";
import { WishlistPageView } from "@/components/wishlist/wishlist-page-view";
import { useShopActions } from "@/hooks/use-shop-actions";
import {
  selectWishlistHydrated,
  selectWishlistItems,
  useAppSelector,
} from "@/store/hooks";

export function ConnectedWishlistPage() {
  const items = useAppSelector(selectWishlistItems);
  const hydrated = useAppSelector(selectWishlistHydrated);
  const { removeWishlistEntry, moveWishlistToBag, emptyWishlist } =
    useShopActions();

  if (!hydrated && items.length === 0) {
    return (
      <StorefrontPageSkeleton label="Loading saved items" columns="grid" />
    );
  }

  return (
    <WishlistPageView
      items={items}
      onRemoveItem={removeWishlistEntry}
      onMoveToBag={moveWishlistToBag}
      onClearWishlist={emptyWishlist}
    />
  );
}
