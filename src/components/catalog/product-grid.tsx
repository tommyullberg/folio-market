"use client";

import { ProductCard } from "@/components/catalog/product-card";
import type { ProductSummary, ProductView } from "@/lib/schemas/catalog";
import { cn } from "@/lib/utils";

export interface ProductGridProps {
  products: readonly ProductSummary[];
  view?: ProductView;
  wishlistedIds?: ReadonlySet<number>;
  onToggleWishlist?: (productId: number) => void;
  columnsClassName?: string;
}

export function ProductGrid({
  products,
  view = "grid",
  wishlistedIds,
  onToggleWishlist,
  columnsClassName,
}: ProductGridProps) {
  if (view === "list") {
    return (
      <div className="flex flex-col gap-4">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            view="list"
            priority={index < 2}
            isWishlisted={wishlistedIds?.has(product.id) ?? false}
            onToggleWishlist={onToggleWishlist}
          />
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
        <ProductCard
          key={product.id}
          product={product}
          view="grid"
          priority={index < 4}
          isWishlisted={wishlistedIds?.has(product.id) ?? false}
          onToggleWishlist={onToggleWishlist}
        />
      ))}
    </div>
  );
}
