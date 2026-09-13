"use client";

import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import Link from "next/link";
import { AppBreadcrumbs } from "@/components/navigation/app-breadcrumbs";
import { Button } from "@/components/ui/button";
import { StudioImageFrame } from "@/components/ui/studio-image-frame";
import { ActionTooltip } from "@/components/ui/tooltip";
import type { WishlistItem } from "@/lib/cart-pricing";
import { formatPriceCents } from "@/lib/format";

export interface WishlistPageViewProps {
  items?: readonly WishlistItem[];
  onRemoveItem?: (productId: number) => void;
  onMoveToBag?: (item: WishlistItem) => void;
  onClearWishlist?: () => void;
}

const noop = (): void => {};

export function WishlistPageView({
  items = [],
  onRemoveItem = noop,
  onMoveToBag = noop,
  onClearWishlist,
}: WishlistPageViewProps) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <AppBreadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Saved Items" }]}
      />

      <header className="mt-5 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
            Personal Edit
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Saved Items ({items.length})
          </h1>
        </div>

        {items.length > 0 && onClearWishlist ? (
          <button
            type="button"
            onClick={onClearWishlist}
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-destructive"
          >
            Clear saved items
          </button>
        ) : null}
      </header>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-20 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-surface text-muted-foreground">
            <Heart className="size-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
            No saved items yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Tap the heart icon on any product to keep track of pieces you want to revisit later.
          </p>
          <Button asChild size="lg" className="mt-6 rounded-full">
            <Link href="/shop">Browse Catalog</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <article
              key={item.productId}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-1 hover:border-primary/45 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/40"
            >
              <Link href={`/product/${item.productId}`} className="block">
                <StudioImageFrame
                  src={item.imageUrl}
                  alt={item.title}
                  sizes="(max-width: 1024px) 50vw, 25vw"
                >
                  <div className="absolute top-2.5 right-2.5 z-10">
                    <ActionTooltip label="Remove from saved">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          onRemoveItem(item.productId);
                        }}
                        aria-label={`Remove ${item.title} from saved items`}
                        className="inline-flex size-8 items-center justify-center rounded-full border border-border/80 bg-card/90 text-muted-foreground shadow-xs backdrop-blur-xs transition-colors hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </ActionTooltip>
                  </div>
                </StudioImageFrame>
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                <div>
                  <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    {item.brand}
                  </p>
                  <Link
                    href={`/product/${item.productId}`}
                    className="mt-1 line-clamp-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
                  >
                    {item.title}
                  </Link>
                  <div className="mt-1.5 flex items-baseline gap-1.5 font-mono">
                    <span className="text-sm font-semibold text-foreground">
                      {formatPriceCents(item.priceCents)}
                    </span>
                    {item.originalPriceCents ? (
                      <span className="text-xs text-muted-foreground line-through">
                        {formatPriceCents(item.originalPriceCents)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  disabled={item.stockCount <= 0}
                  onClick={() => onMoveToBag(item)}
                  className="w-full rounded-full text-xs font-semibold"
                >
                  <ShoppingCart className="size-3.5" aria-hidden="true" />
                  <span>
                    {item.stockCount <= 0 ? "Sold Out" : "Move to Cart"}
                  </span>
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
