"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ActionTooltip } from "@/components/ui/tooltip";
import type { CartItem } from "@/lib/cart-pricing";
import { formatPriceCents } from "@/lib/format";
import { myntraImageLoader } from "@/lib/image-url";

export interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (productId: number, size: string, quantity: number) => void;
  onRemove: (productId: number, size: string) => void;
  onNavigate?: () => void;
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
  onNavigate,
}: CartItemRowProps) {
  const lineTotalCents = item.unitPriceCents * item.quantity;
  const maxReached = item.stockCount > 0 && item.quantity >= item.stockCount;

  return (
    <div className="flex gap-3.5 rounded-2xl border border-border bg-card p-3.5">
      <Link
        href={`/product/${item.productId}`}
        onClick={onNavigate}
        className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-[#eeebe4] ring-1 ring-inset ring-black/6 dark:bg-[#d6dae2] dark:ring-white/10"
      >
        <Image
          loader={myntraImageLoader}
          src={item.imageUrl}
          alt={item.title}
          fill
          sizes="80px"
          className="object-contain p-1.5 mix-blend-multiply"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/product/${item.productId}`}
              onClick={onNavigate}
              className="line-clamp-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              {item.title}
            </Link>
            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
              Size: {item.size} &middot; {item.color}
            </p>
          </div>

          <ActionTooltip label="Remove item">
            <button
              type="button"
              onClick={() => onRemove(item.productId, item.size)}
              aria-label={`Remove ${item.title} (${item.size}) from cart`}
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </button>
          </ActionTooltip>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-full border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() =>
                onUpdateQuantity(item.productId, item.size, item.quantity - 1)
              }
              aria-label={`Decrease quantity for ${item.title}`}
              className="inline-flex size-6 items-center justify-center rounded-full text-foreground transition-colors hover:bg-card"
            >
              <Minus className="size-3" aria-hidden="true" />
            </button>
            <span className="min-w-7 text-center font-mono text-xs font-medium text-foreground">
              {item.quantity}
            </span>
            <button
              type="button"
              disabled={maxReached}
              onClick={() =>
                onUpdateQuantity(item.productId, item.size, item.quantity + 1)
              }
              aria-label={`Increase quantity for ${item.title}`}
              className="inline-flex size-6 items-center justify-center rounded-full text-foreground transition-colors hover:bg-card disabled:opacity-40"
            >
              <Plus className="size-3" aria-hidden="true" />
            </button>
          </div>

          <span className="font-mono text-sm font-semibold text-foreground">
            {formatPriceCents(lineTotalCents)}
          </span>
        </div>
      </div>
    </div>
  );
}
