"use client";

import { ChevronRight, Tag, X } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resolvePromoCode } from "@/lib/cart-pricing";

export interface PromoCodeBoxProps {
  appliedCode: string | null;
  onApplyCode: (code: string) => void;
  onClearCode: () => void;
}

export function PromoCodeBox({
  appliedCode,
  onApplyCode,
  onClearCode,
}: PromoCodeBoxProps) {
  const [expanded, setExpanded] = useState(Boolean(appliedCode));
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  const activePromo = resolvePromoCode(appliedCode);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const matched = resolvePromoCode(draft);
    if (!matched) {
      setError("Unknown promo code. Try FOLIO10 or WINTER15.");
      return;
    }
    setError(null);
    setDraft("");
    onApplyCode(matched.code);
  }

  if (activePromo) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/30 bg-accent/70 px-3.5 py-2.5 text-xs">
        <span className="inline-flex items-center gap-2 font-medium text-accent-foreground">
          <Tag className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span className="font-mono font-semibold">{activePromo.code}</span>
          <span>({activePromo.description})</span>
        </span>
        <button
          type="button"
          onClick={onClearCode}
          aria-label="Remove promo code"
          className="inline-flex size-5 items-center justify-center rounded-full text-accent-foreground hover:bg-black/10"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:text-primary"
      >
        <span>+ Add Promo Code</span>
        <ChevronRight
          className={
            expanded
              ? "size-4 rotate-90 text-muted-foreground transition-transform"
              : "size-4 text-muted-foreground transition-transform"
          }
          aria-hidden="true"
        />
      </button>

      {expanded ? (
        <form onSubmit={handleSubmit} className="space-y-2 border-t border-border p-3">
          <div className="flex gap-2">
            <Input
              type="text"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                if (error) setError(null);
              }}
              placeholder="FOLIO10 or WINTER15"
              aria-label="Promo code"
              className="h-9 font-mono text-xs uppercase"
            />
            <Button type="submit" size="sm" variant="secondary" className="h-9 rounded-lg px-4">
              Apply
            </Button>
          </div>
          {error ? (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          ) : null}
        </form>
      ) : null}
    </div>
  );
}
