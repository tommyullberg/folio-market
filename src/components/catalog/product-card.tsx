"use client";

import { Heart, ShoppingCart, Star } from "lucide-react";
import Link from "next/link";
import { type MouseEvent, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StudioImageFrame } from "@/components/ui/studio-image-frame";
import { ActionTooltip } from "@/components/ui/tooltip";
import { formatPriceCents } from "@/lib/format";
import type { ProductSummary, ProductView } from "@/lib/schemas/catalog";
import { cn } from "@/lib/utils";

export interface ProductCardProps {
  product: ProductSummary;
  view?: ProductView;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: number) => void;
  onAddToCart?: (
    product: ProductSummary,
    sourceElement?: HTMLElement | null,
  ) => void;
  priority?: boolean;
}

export function ProductCard({
  product,
  view = "grid",
  isWishlisted = false,
  onToggleWishlist,
  onAddToCart,
  priority = false,
}: ProductCardProps) {
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const isOutOfStock = product.stockCount <= 0;

  function handleWishlistClick(event: MouseEvent<HTMLButtonElement>): void {
    event.preventDefault();
    event.stopPropagation();
    onToggleWishlist?.(product.id);
  }

  function handleAddToCartClick(event: MouseEvent<HTMLButtonElement>): void {
    event.preventDefault();
    event.stopPropagation();
    if (isOutOfStock) {
      return;
    }
    onAddToCart?.(product, imageContainerRef.current);
  }

  const badgesOverlay = (
    <>
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5">
        {isOutOfStock ? (
          <Badge variant="outline" className="bg-card/90 font-mono text-[10px]">
            Sold out
          </Badge>
        ) : product.discountPercent > 0 ? (
          <Badge variant="default" className="font-mono text-[10px]">
            -{product.discountPercent}%
          </Badge>
        ) : product.isNewArrival ? (
          <Badge variant="secondary" className="font-mono text-[10px]">
            New
          </Badge>
        ) : null}
      </div>

      {onToggleWishlist ? (
        <div className="absolute top-2.5 right-2.5 z-10">
          <ActionTooltip
            label={isWishlisted ? "Remove from saved" : "Save to wishlist"}
          >
            <button
              type="button"
              onClick={handleWishlistClick}
              aria-pressed={isWishlisted}
              aria-label={
                isWishlisted
                  ? `Remove ${product.title} from wishlist`
                  : `Save ${product.title} to wishlist`
              }
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-full border bg-card/90 shadow-xs backdrop-blur-xs transition-all hover:scale-105",
                isWishlisted
                  ? "border-primary/40 text-primary"
                  : "border-border/80 text-muted-foreground hover:text-foreground",
              )}
            >
              <Heart
                className={cn("size-4", isWishlisted && "fill-current")}
                aria-hidden="true"
              />
            </button>
          </ActionTooltip>
        </div>
      ) : null}
    </>
  );

  if (view === "list") {
    return (
      <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-1 hover:border-primary/45 hover:shadow-xl hover:shadow-black/10 sm:flex-row dark:hover:shadow-black/40">
        <Link
          href={`/product/${product.id}`}
          className="sm:w-52 sm:shrink-0 md:w-60"
        >
          <div ref={imageContainerRef} className="h-full">
            <StudioImageFrame
              src={product.imageUrl}
              alt={product.title}
              priority={priority}
              sizes="(max-width: 640px) 100vw, 240px"
              aspectClassName="aspect-[4/5] sm:h-full sm:min-h-56"
              className="h-full sm:pb-2"
            >
              {badgesOverlay}
            </StudioImageFrame>
          </div>
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground uppercase">
              <span className="font-semibold tracking-[0.14em] text-foreground/80">
                {product.brand}
              </span>
              <span aria-hidden="true">/</span>
              <span>{product.gender}</span>
              <span aria-hidden="true">/</span>
              <span>{product.articleType}</span>
            </div>

            <Link href={`/product/${product.id}`} className="block">
              <h3 className="font-heading text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                {product.title}
              </h3>
            </Link>

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Color: {product.baseColour}</span>
              <span aria-hidden="true">&middot;</span>
              <span>Season: {product.season}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{product.usage}</span>
            </div>

            {product.sizes.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {product.sizes.slice(0, 6).map((size) => (
                  <span
                    key={size}
                    className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-foreground"
                  >
                    {size}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-lg font-semibold text-foreground">
                {formatPriceCents(product.priceCents)}
              </span>
              {product.originalPriceCents ? (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPriceCents(product.originalPriceCents)}
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <Star
                  className="size-3.5 fill-amber-500 text-amber-500"
                  aria-hidden="true"
                />
                <span className="font-medium text-foreground">
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount})</span>
              </span>
              <Link
                href={`/product/${product.id}`}
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary hover:underline"
              >
                View details
              </Link>
              {onAddToCart ? (
                <Button
                  type="button"
                  variant="softPrimary"
                  size="sm"
                  disabled={isOutOfStock}
                  onClick={handleAddToCartClick}
                  aria-label={
                    isOutOfStock
                      ? `${product.title} is sold out`
                      : `Add ${product.title} to cart`
                  }
                  className="rounded-full"
                >
                  <ShoppingCart className="size-3.5" aria-hidden="true" />
                  <span>{isOutOfStock ? "Sold Out" : "Add to Cart"}</span>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary/45 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/40">
      <Link href={`/product/${product.id}`} className="flex flex-1 flex-col">
        <div ref={imageContainerRef}>
          <StudioImageFrame
            src={product.imageUrl}
            alt={product.title}
            priority={priority}
            sizes="(max-width: 1024px) 50vw, 25vw"
          >
            {badgesOverlay}
          </StudioImageFrame>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
          <div>
            <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              {product.brand}
            </p>
            <h3 className="mt-1 line-clamp-2 text-sm font-medium text-foreground transition-colors group-hover:text-primary">
              {product.title}
            </h3>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-baseline gap-1.5 font-mono">
              <span className="text-sm font-semibold text-foreground">
                {formatPriceCents(product.priceCents)}
              </span>
              {product.originalPriceCents ? (
                <span className="text-xs text-muted-foreground line-through">
                  {formatPriceCents(product.originalPriceCents)}
                </span>
              ) : null}
            </div>

            <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
              <Star
                className="size-3.5 fill-amber-500 text-amber-500"
                aria-hidden="true"
              />
              <span>{product.rating.toFixed(1)}</span>
            </span>
          </div>
        </div>
      </Link>

      {onAddToCart ? (
        <div className="px-3.5 pb-3.5">
          <Button
            type="button"
            variant="softPrimary"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleAddToCartClick}
            aria-label={
              isOutOfStock
                ? `${product.title} is sold out`
                : `Add ${product.title} to cart`
            }
            className="w-full rounded-full"
          >
            <ShoppingCart className="size-3.5" aria-hidden="true" />
            <span>{isOutOfStock ? "Sold Out" : "Add to Cart"}</span>
          </Button>
        </div>
      ) : null}
    </article>
  );
}
