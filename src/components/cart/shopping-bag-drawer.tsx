"use client";

import { ArrowRight, ShoppingCart, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { MouseEvent } from "react";
import { CartItemRow } from "@/components/cart/cart-item-row";
import { FreeShippingBar } from "@/components/cart/free-shipping-bar";
import { PromoCodeBox } from "@/components/cart/promo-code-box";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { calculateCartTotals } from "@/lib/cart-pricing";
import type { CartItem } from "@/lib/cart-pricing";
import { formatPriceCents } from "@/lib/format";

export interface ShoppingBagDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: readonly CartItem[];
  promoCode: string | null;
  onUpdateQuantity: (productId: number, size: string, quantity: number) => void;
  onRemoveItem: (productId: number, size: string) => void;
  onApplyPromo: (code: string) => void;
  onClearPromo: () => void;
}

export function ShoppingBagDrawer({
  open,
  onOpenChange,
  items,
  promoCode,
  onUpdateQuantity,
  onRemoveItem,
  onApplyPromo,
  onClearPromo,
}: ShoppingBagDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const totals = calculateCartTotals(items, promoCode);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    }
  }, [open]);

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>): void {
    if (event.target === dialogRef.current) {
      onOpenChange(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Shopping cart"
      onClose={() => onOpenChange(false)}
      onClick={handleBackdropClick}
      className="fixed inset-0 m-0 h-svh max-h-none w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-black/50 backdrop:backdrop-blur-xs open:flex open:justify-end"
    >
      <div className="flex h-full w-[min(26rem,92dvw)] flex-col border-l border-border bg-background shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Shopping Cart ({totals.itemCount})
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            aria-label="Close shopping cart"
            className="rounded-full"
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        </div>

        <Separator />

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-surface text-muted-foreground">
              <ShoppingCart className="size-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
              Your cart is empty
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
              Add curated apparel, footwear, or accessories to start building your order.
            </p>
            <Button
              asChild
              className="mt-6 rounded-full"
              onClick={() => onOpenChange(false)}
            >
              <Link href="/shop">Explore Catalog</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="folio-thin-scrollbar flex-1 space-y-3.5 overflow-y-auto overscroll-contain p-5">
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
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ duration: 0.22 }}
                    >
                      <CartItemRow
                        item={item}
                        onUpdateQuantity={onUpdateQuantity}
                        onRemove={onRemoveItem}
                        onNavigate={() => onOpenChange(false)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <div className="space-y-4 border-t border-border bg-card/70 p-5">
              <PromoCodeBox
                appliedCode={promoCode}
                onApplyCode={onApplyPromo}
                onClearCode={onClearPromo}
              />

              <dl className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-muted-foreground">
                  <dt>Subtotal</dt>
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
                  <dt>Shipping</dt>
                  <dd className="font-mono text-foreground">
                    {totals.shippingCents === 0
                      ? "Free"
                      : formatPriceCents(totals.shippingCents)}
                  </dd>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-2 font-semibold text-foreground">
                  <dt>Estimated Total</dt>
                  <dd className="font-mono text-base">
                    {formatPriceCents(totals.totalCents)}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <Button
                  asChild
                  size="lg"
                  className="w-full rounded-full font-semibold"
                  onClick={() => onOpenChange(false)}
                >
                  <Link href="/checkout">
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>

                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="w-full py-1.5 text-center text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
