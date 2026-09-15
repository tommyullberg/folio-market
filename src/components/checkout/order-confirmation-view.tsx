"use client";

import { ArrowRight, CheckCircle2, Mail, MapPin, Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatPriceCents } from "@/lib/format";
import { myntraImageLoader } from "@/lib/image-url";
import type { OrderConfirmation } from "@/lib/schemas/checkout";

export interface OrderConfirmationViewProps {
  order: OrderConfirmation;
}

const PAYMENT_LABELS: Record<OrderConfirmation["paymentMethod"], string> = {
  card: "Credit Card",
  "apple-pay": "Apple Pay",
  klarna: "Klarna",
};

export function OrderConfirmationView({ order }: OrderConfirmationViewProps) {
  const deliveryWindow =
    order.deliveryMethod === "express"
      ? "Express Courier (1-2 business days)"
      : "Standard Delivery (2-4 business days)";

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-emerald-700/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-400">
            <CheckCircle2 className="size-7" aria-hidden="true" />
          </div>

          <p className="mt-4 font-mono text-xs tracking-[0.16em] text-muted-foreground uppercase">
            Order Confirmed
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Thank you, {order.firstName}
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Your order has been saved and confirmed. A receipt has been queued
            for{" "}
            <span className="font-medium text-foreground">
              {order.customerEmail}
            </span>
            .
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 font-mono text-xs font-semibold text-foreground">
            <span>Order #</span>
            <span className="text-primary">{order.orderNumber}</span>
          </div>
        </div>

        <Separator className="my-6" />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="space-y-1.5 text-xs">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              <MapPin className="size-3.5 text-primary" aria-hidden="true" />
              <span>Shipping Address</span>
            </p>
            <p className="font-medium text-foreground">
              {order.firstName} {order.lastName}
            </p>
            <p className="text-muted-foreground">{order.addressLine1}</p>
            {order.addressLine2 ? (
              <p className="text-muted-foreground">{order.addressLine2}</p>
            ) : null}
            <p className="text-muted-foreground">
              {order.postalCode} {order.city}, {order.country}
            </p>
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              <Package className="size-3.5 text-primary" aria-hidden="true" />
              <span>Delivery</span>
            </p>
            <p className="font-medium text-foreground">{deliveryWindow}</p>
            <p className="text-muted-foreground">
              Carbon neutral tracked parcel
            </p>
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              <Mail className="size-3.5 text-primary" aria-hidden="true" />
              <span>Payment</span>
            </p>
            <p className="font-medium text-foreground">
              {PAYMENT_LABELS[order.paymentMethod]}
            </p>
            <p className="text-muted-foreground">Status: Confirmed</p>
          </div>
        </div>

        <Separator className="my-6" />

        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">
            Order Items ({order.items.reduce((sum, item) => sum + item.quantity, 0)})
          </h2>
          <ul className="mt-4 divide-y divide-border">
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.size}`}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-[#eeebe4] dark:bg-[#d6dae2]">
                  <Image
                    loader={myntraImageLoader}
                    src={item.productImageUrl}
                    alt={item.productTitle}
                    fill
                    sizes="56px"
                    className="object-contain p-1 mix-blend-multiply"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                    {item.productBrand}
                  </p>
                  <p className="truncate text-sm font-medium text-foreground">
                    {item.productTitle}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Size: {item.size} &middot; Qty: {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-foreground">
                  {formatPriceCents(item.lineTotalCents)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <Separator className="my-6" />

        <dl className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-mono text-foreground">
              {formatPriceCents(order.subtotalCents)}
            </dd>
          </div>
          {order.discountCents > 0 ? (
            <div className="flex items-center justify-between text-primary">
              <dt>Discount ({order.promoCode})</dt>
              <dd className="font-mono">-{formatPriceCents(order.discountCents)}</dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="font-mono text-foreground">
              {order.shippingCents === 0
                ? "Free"
                : formatPriceCents(order.shippingCents)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <dt className="font-heading text-base font-semibold text-foreground">
              Total Paid
            </dt>
            <dd className="font-mono text-lg font-bold text-foreground">
              {formatPriceCents(order.totalCents)}
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="rounded-full">
            <Link href="/shop">
              <span>Continue Shopping</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-full">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
