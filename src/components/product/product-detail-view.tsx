"use client";

import { Check, Heart, ShoppingCart, Star, Truck } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { ProductGrid } from "@/components/catalog/product-grid";
import { getColorSwatchBackground } from "@/components/filters/color-swatch-map";
import { useFlyToCart } from "@/components/motion/fly-to-cart-context";
import { AppBreadcrumbs } from "@/components/navigation/app-breadcrumbs";
import { ProductAccordion } from "@/components/product/product-accordion";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductReviews } from "@/components/product/product-reviews";
import { Button } from "@/components/ui/button";
import { ActionTooltip } from "@/components/ui/tooltip";
import { useShopActions } from "@/hooks/use-shop-actions";
import { buildCatalogBreadcrumbs } from "@/lib/breadcrumbs";
import { formatPriceCents } from "@/lib/format";
import type { ProductDetail } from "@/lib/schemas/catalog";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { triggerCartPulse } from "@/store/slices/ui-slice";

export interface ProductDetailViewProps {
  product: ProductDetail;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes[0] ?? "OS",
  );
  const [justAdded, setJustAdded] = useState(false);

  const galleryRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const wishlistItems = useAppSelector((state) => state.wishlist.items);
  const { addProductToCart, toggleProductWishlist } = useShopActions();
  const { launchFlyToCart } = useFlyToCart();

  const isWishlisted = wishlistItems.some(
    (item) => item.productId === product.id,
  );
  const isOutOfStock = product.stockCount <= 0;
  const isLowStock = product.stockCount > 0 && product.stockCount <= 5;

  const breadcrumbs = buildCatalogBreadcrumbs({
    gender: { slug: product.genderSlug, label: product.gender },
    category: {
      slug: product.masterCategorySlug,
      label: product.masterCategory,
    },
    type: { slug: product.articleTypeSlug, label: product.articleType },
    productTitle: product.title,
  });

  function handleAddToCart(): void {
    if (isOutOfStock) {
      return;
    }
    addProductToCart(product, selectedSize, 1);
    launchFlyToCart({
      imageUrl: product.imageUrl,
      alt: product.title,
      sourceElement: galleryRef.current,
      onArrive: () => dispatch(triggerCartPulse()),
    });
    setJustAdded(true);
    window.setTimeout(() => {
      setJustAdded(false);
    }, 1800);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <AppBreadcrumbs items={breadcrumbs} />

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div ref={galleryRef} className="lg:col-span-6">
          <ProductGallery
            src={product.imageUrl}
            alt={product.title}
            discountPercent={product.discountPercent}
            isNewArrival={product.isNewArrival}
            isOutOfStock={isOutOfStock}
          />
        </div>

        <div className="flex flex-col lg:col-span-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs tracking-[0.16em] text-muted-foreground uppercase">
              <Link
                href={`/search?brand=${encodeURIComponent(product.brandSlug)}`}
                className="font-semibold text-foreground hover:text-primary"
              >
                {product.brand}
              </Link>
              <span aria-hidden="true">/</span>
              <span>{product.articleType}</span>
            </div>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <Star
                  className="size-4 fill-amber-500 text-amber-500"
                  aria-hidden="true"
                />
                <span className="font-mono font-semibold text-foreground">
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} reviews)</span>
              </a>

              <span className="text-border" aria-hidden="true">
                |
              </span>

              <span
                className={cn(
                  "font-mono text-xs font-medium",
                  isOutOfStock
                    ? "text-destructive"
                    : isLowStock
                      ? "text-primary"
                      : "text-muted-foreground",
                )}
              >
                {isOutOfStock
                  ? "Out of stock"
                  : isLowStock
                    ? `Only ${product.stockCount} left in stock`
                    : `In stock (${product.stockCount} available)`}
              </span>
            </div>

            <div className="flex items-baseline gap-3 pt-1 font-mono">
              <span className="text-2xl font-bold text-foreground">
                {formatPriceCents(product.priceCents)}
              </span>
              {product.originalPriceCents ? (
                <>
                  <span className="text-base text-muted-foreground line-through">
                    {formatPriceCents(product.originalPriceCents)}
                  </span>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                    Save {product.discountPercent}%
                  </span>
                </>
              ) : null}
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {product.description}
            </p>
          </div>

          <div className="mt-6 space-y-5 border-t border-border pt-6">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Color:{" "}
                <span className="font-semibold text-foreground">
                  {product.baseColour}
                </span>
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <span
                  aria-label={`Selected color ${product.baseColour}`}
                  className="inline-flex size-8 items-center justify-center rounded-full border border-primary ring-2 ring-primary ring-offset-2 ring-offset-background"
                  style={{
                    background: getColorSwatchBackground(product.baseColourSlug),
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Size:{" "}
                  <span className="font-semibold text-foreground">
                    {selectedSize}
                  </span>
                </p>
                <span className="font-mono text-xs text-muted-foreground">
                  {product.gender} sizing
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Select size"
                className="mt-2.5 flex flex-wrap gap-2"
              >
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "min-w-12 rounded-xl border px-3.5 py-2 font-mono text-xs font-medium transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:border-primary/50",
                      )}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button
                type="button"
                size="lg"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="h-12 flex-1 rounded-full text-sm font-semibold"
              >
                {justAdded ? (
                  <>
                    <Check className="size-4" aria-hidden="true" />
                    <span>Added to Cart ({selectedSize})</span>
                  </>
                ) : isOutOfStock ? (
                  <span>Currently Out of Stock</span>
                ) : (
                  <>
                    <ShoppingCart className="size-4" aria-hidden="true" />
                    <span>
                      Add to Cart &mdash; {formatPriceCents(product.priceCents)}
                    </span>
                  </>
                )}
              </Button>

              <ActionTooltip
                label={isWishlisted ? "Remove from saved" : "Save to wishlist"}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => toggleProductWishlist(product)}
                  aria-pressed={isWishlisted}
                  aria-label={
                    isWishlisted ? "Remove from wishlist" : "Save to wishlist"
                  }
                  className={cn(
                    "size-12 rounded-full",
                    isWishlisted && "border-primary/40 text-primary",
                  )}
                >
                  <Heart
                    className={cn("size-5", isWishlisted && "fill-current")}
                    aria-hidden="true"
                  />
                </Button>
              </ActionTooltip>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
              <Truck className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                Free express delivery on orders over $150. 30-day complimentary returns.
              </span>
            </div>
          </div>

          <div className="mt-6">
            <ProductAccordion title="Details & Fit" defaultOpen>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <div>
                  <dt className="font-mono text-muted-foreground uppercase">
                    Department
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {product.gender}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-muted-foreground uppercase">
                    Category
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {product.masterCategory} / {product.subCategory}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-muted-foreground uppercase">
                    Season
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {product.season} ({product.year})
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-muted-foreground uppercase">
                    Occasion
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {product.usage}
                  </dd>
                </div>
              </dl>
            </ProductAccordion>

            <ProductAccordion title="Materials & Care">
              <p>{product.materials}</p>
            </ProductAccordion>

            <ProductAccordion title="Shipping & Returns">
              <p>
                Standard delivery (2&ndash;4 business days) is complimentary on
                orders over $150. Express courier delivery is available at
                checkout. Unused items in original packaging can be returned
                within 30 days.
              </p>
            </ProductAccordion>
          </div>
        </div>
      </div>

      <ProductReviews
        reviews={product.reviews}
        averageRating={product.rating}
        reviewCount={product.reviewCount}
      />

      {product.relatedProducts.length > 0 ? (
        <section
          aria-labelledby="related-products-heading"
          className="mt-16 border-t border-border pt-12"
        >
          <div className="mb-6">
            <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
              Curated Pairings
            </p>
            <h2
              id="related-products-heading"
              className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground"
            >
              You May Also Like
            </h2>
          </div>

          <ProductGrid
            products={product.relatedProducts}
            view="grid"
            columnsClassName="grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
          />
        </section>
      ) : null}
    </main>
  );
}
