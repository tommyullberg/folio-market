"use client";

import { ArrowRight, ShoppingCart } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { CartItemRow } from "@/components/cart/cart-item-row";
import { FreeShippingBar } from "@/components/cart/free-shipping-bar";
import { PromoCodeBox } from "@/components/cart/promo-code-box";
import { AppBreadcrumbs } from "@/components/navigation/app-breadcrumbs";
import { Button } from "@/components/ui/button";
import { calculateCartTotals } from "@/lib/cart-pricing";
import type { CartItem } from "@/lib/cart-pricing";
import { formatPriceCents } from "@/lib/format";

export interface CartPageViewProps {
  items?: readonly CartItem[];
  promoCode?: string | null;
  onUpdateQuantity?: (productId: number, size: string, quantity: number) => void;
  onRemoveItem?: (productId: number, size: string) => void;
  onApplyPromo?: (code: string) => void;
  onClearPromo?: () => void;
  onClearCart?: () => void;
}

const noop = (): void => {};

export function CartPageView({
  items = [],
  promoCode = null,
  onUpdateQuantity = noop,
  onRemoveItem = noop,
  onApplyPromo = noop,
  onClearPromo = noop,
  onClearCart,
}: CartPageViewProps) {
  const totals = calculateCartTotals(items, promoCode);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <AppBreadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Shopping Cart" }]}
      />

      <header className="mt-5 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
            Your Selection
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Shopping Cart ({totals.itemCount})
          </h1>
        </div>

        {items.length > 0 && onClearCart ? (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-destructive"
          >
            Clear cart
          </button>
        ) : null}
      </header>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-20 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-surface text-muted-foreground">
            <ShoppingCart className="size-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
            Your shopping cart is currently empty
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Explore our curated seasonal collections, footwear, and everyday essentials to add items to your cart.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-full">
              <Link href="/shop">Explore Catalog</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full">
              <Link href="/wishlist">View Saved Items</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7 xl:col-span-8">
            <FreeShippingBar
              unlocked={totals.unlockedFreeShipping}
              remainingCents={totals.remainingForFreeShippingCents}
              progressPercent={totals.freeShippingProgress}
            />

            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.div
                    key={`${item.productId}:${item.size}`}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 24 }}
                    transition={{ duration: 0.22 }}
                  >
                    <CartItemRow
                      item={item}
                      onUpdateQuantity={onUpdateQuantity}
                      onRemove={onRemoveItem}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <aside
            aria-label="Order summary"
            className="space-y-5 rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-22 lg:col-span-5 xl:col-span-4"
          >
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Order Summary
            </h2>

            <PromoCodeBox
              appliedCode={promoCode}
              onApplyCode={onApplyPromo}
              onClearCode={onClearPromo}
            />

            <dl className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <dt>Subtotal ({totals.itemCount} items)</dt>
                <dd className="font-mono text-foreground">
                  {formatPriceCents(totals.subtotalCents)}
                </dd>
              </div>

              {totals.discountCents > 0 ? (
                <div className="flex items-center justify-between text-primary">
                  <dt>Discount ({totals.appliedPromo?.code})</dt>
                  <dd className="font-mono">
                    -{formatPriceCents(totals.discountCents)}
                  </dd>
                </div>
              ) : null}

              <div className="flex items-center justify-between text-muted-foreground">
                <dt>Estimated Shipping</dt>
                <dd className="font-mono text-foreground">
                  {totals.shippingCents === 0
                    ? "Free"
                    : formatPriceCents(totals.shippingCents)}
                </dd>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-semibold text-foreground">
                <dt>Estimated Total</dt>
                <dd className="font-mono">{formatPriceCents(totals.totalCents)}</dd>
              </div>
            </dl>

            <div className="space-y-2.5 pt-1">
              <Button
                asChild
                size="lg"
                className="w-full rounded-full font-semibold"
              >
                <Link href="/checkout">
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full rounded-full"
              >
                <Link href="/shop">Continue Shopping</Link>
              </Button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
