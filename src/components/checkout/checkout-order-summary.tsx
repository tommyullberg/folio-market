"use client";

import { Check, Lock, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { PromoCodeBox } from "@/components/cart/promo-code-box";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  calculateCartTotals,
  type CartItem,
  type DeliveryMethod,
  EXPRESS_SHIPPING_CENTS,
  STANDARD_SHIPPING_CENTS,
} from "@/lib/cart-pricing";
import { formatPriceCents } from "@/lib/format";
import { myntraImageLoader } from "@/lib/image-url";

export interface CheckoutOrderSummaryProps {
  items: readonly CartItem[];
  promoCode: string | null;
  deliveryMethod: DeliveryMethod;
  isSubmitting: boolean;
  onApplyPromo: (code: string) => void;
  onClearPromo: () => void;
}

export function CheckoutOrderSummary({
  items,
  promoCode,
  deliveryMethod,
  isSubmitting,
  onApplyPromo,
  onClearPromo,
}: CheckoutOrderSummaryProps) {
  const baseTotals = calculateCartTotals(items, promoCode);
  const discountedSubtotalCents = Math.max(
    0,
    baseTotals.subtotalCents - baseTotals.discountCents,
  );

  const shippingCents =
    deliveryMethod === "express"
      ? EXPRESS_SHIPPING_CENTS
      : baseTotals.unlockedFreeShipping
        ? 0
        : STANDARD_SHIPPING_CENTS;

  const totalCents = discountedSubtotalCents + shippingCents;
  const estimatedVatCents = Math.round(totalCents * 0.2);

  return (
    <aside
      aria-label="Order summary"
      className="rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-24"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Order Summary
        </h2>
        <span className="font-mono text-xs text-muted-foreground">
          {baseTotals.itemCount} {baseTotals.itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      <ul className="mt-4 max-h-72 divide-y divide-border overflow-y-auto pr-1">
        {items.map((item) => (
          <li
            key={`${item.productId}-${item.size}`}
            className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-[#eeebe4] dark:bg-[#d6dae2]">
              <Image
                loader={myntraImageLoader}
                src={item.imageUrl}
                alt={item.title}
                fill
                sizes="64px"
                className="object-contain p-1.5 mix-blend-multiply"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-xs font-medium text-foreground">
                {item.title}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {item.color} &middot; {item.size}
              </p>
              <div className="mt-1 flex items-center justify-between gap-2 font-mono text-xs">
                <span className="text-muted-foreground">Qty: {item.quantity}</span>
                <span className="font-semibold text-foreground">
                  {formatPriceCents(item.unitPriceCents * item.quantity)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Separator className="my-4" />

      <PromoCodeBox
        appliedCode={promoCode}
        onApplyCode={onApplyPromo}
        onClearCode={onClearPromo}
      />

      <Separator className="my-4" />

      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="font-mono font-medium text-foreground">
            {formatPriceCents(baseTotals.subtotalCents)}
          </dd>
        </div>

        {baseTotals.discountCents > 0 ? (
          <div className="flex items-center justify-between text-primary">
            <dt>Discount ({promoCode})</dt>
            <dd className="font-mono font-medium">
              -{formatPriceCents(baseTotals.discountCents)}
            </dd>
          </div>
        ) : null}

        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">
            Shipping ({deliveryMethod === "express" ? "Express" : "Standard"})
          </dt>
          <dd className="font-mono font-medium text-foreground">
            {shippingCents === 0 ? "Free" : formatPriceCents(shippingCents)}
          </dd>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <dt>Estimated VAT (included)</dt>
          <dd className="font-mono">{formatPriceCents(estimatedVatCents)}</dd>
        </div>
      </dl>

      <Separator className="my-4" />

      <div className="flex items-baseline justify-between">
        <span className="font-heading text-base font-semibold text-foreground">
          Total
        </span>
        <span className="font-mono text-xl font-bold text-foreground">
          {formatPriceCents(totalCents)}
        </span>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting || items.length === 0}
        className="mt-5 h-12 w-full rounded-full text-sm font-semibold"
      >
        <Lock className="size-4" aria-hidden="true" />
        <span>{isSubmitting ? "Placing Order..." : "Complete Order"}</span>
      </Button>

      <ul className="mt-5 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <li className="flex items-center gap-2">
          <Check className="size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <span>Free 30-day returns &amp; exchanges</span>
        </li>
        <li className="flex items-center gap-2">
          <Check className="size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <span>Carbon neutral shipping</span>
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck className="size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <span>Secure 256-bit SSL encrypted checkout</span>
        </li>
      </ul>
    </aside>
  );
}
