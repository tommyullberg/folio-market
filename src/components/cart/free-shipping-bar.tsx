import { Sparkles, Truck } from "lucide-react";
import { formatPriceCents } from "@/lib/format";

export interface FreeShippingBarProps {
  unlocked: boolean;
  remainingCents: number;
  progressPercent: number;
}

export function FreeShippingBar({
  unlocked,
  remainingCents,
  progressPercent,
}: FreeShippingBarProps) {
  return (
    <div className="rounded-xl border border-border bg-surface/70 p-3.5">
      <div className="flex items-center gap-2 text-xs font-medium text-foreground">
        {unlocked ? (
          <>
            <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>You unlocked Free Express Shipping!</span>
          </>
        ) : (
          <>
            <Truck className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Add{" "}
              <span className="font-mono font-semibold text-foreground">
                {formatPriceCents(remainingCents)}
              </span>{" "}
              more for Free Express Shipping
            </span>
          </>
        )}
      </div>

      <div
        role="progressbar"
        aria-label="Free shipping progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-border"
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
