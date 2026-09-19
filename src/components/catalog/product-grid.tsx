"use client";

import { useCallback, useMemo } from "react";
import { ProductCard } from "@/components/catalog/product-card";
import { RevealCard } from "@/components/motion/reveal";
import { useShopActions } from "@/hooks/use-shop-actions";
import type { ProductSummary, ProductView } from "@/lib/schemas/catalog";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";

export interface ProductGridProps {
  products: readonly ProductSummary[];
  view?: ProductView;
  wishlistedIds?: ReadonlySet<number>;
  onToggleWishlist?: (productId: number) => void;
  onAddToCart?: (
    product: ProductSummary,
    sourceElement?: HTMLElement | null,
  ) => void;
  columnsClassName?: string;
}

export function ProductGrid({
  products,
  view = "grid",
  wishlistedIds,
  onToggleWishlist,
  onAddToCart,
  columnsClassName,
}: ProductGridProps) {
  const wishlistItems = useAppSelector((state) => state.wishlist.items);
  const { addProductToCart, toggleProductWishlist } = useShopActions();

  const resolvedWishlistedIds = useMemo(() => {
    if (wishlistedIds) {
      return wishlistedIds;
    }
    return new Set(wishlistItems.map((item) => item.productId));
  }, [wishlistedIds, wishlistItems]);

  const handleToggleWishlist = useCallback(
    (productId: number) => {
      if (onToggleWishlist) {
        onToggleWishlist(productId);
        return;
      }
      const match = products.find((item) => item.id === productId);
      if (match) {
        toggleProductWishlist(match);
      }
    },
    [onToggleWishlist, products, toggleProductWishlist],
  );

  const handleAddToCart = useCallback(
    (product: ProductSummary, sourceElement?: HTMLElement | null) => {
      if (onAddToCart) {
        onAddToCart(product, sourceElement);
        return;
      }
      addProductToCart(product);
    },
    [addProductToCart, onAddToCart],
  );

  if (view === "list") {
    return (
      <div className="flex flex-col gap-4">
        {products.map((product, index) => (
          <RevealCard key={product.id} index={index} columns={1}>
            <ProductCard
              product={product}
              view="list"
              priority={index < 2}
              isWishlisted={resolvedWishlistedIds.has(product.id)}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
            />
          </RevealCard>
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4",
        columnsClassName,
      )}
    >
      {products.map((product, index) => (
        <RevealCard key={product.id} index={index} columns={4} className="flex">
          <ProductCard
            product={product}
            view="grid"
            priority={index < 4}
            isWishlisted={resolvedWishlistedIds.has(product.id)}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
          />
        </RevealCard>
      ))}
    </div>
  );
}
