"use client";

import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { usePersistedBoolean } from "@/hooks/use-persisted-boolean";
import { slugify } from "@/lib/format";

export interface ProductAccordionProps {
  title: string;
  storageKey?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function ProductAccordion({
  title,
  storageKey,
  defaultOpen = false,
  children,
}: ProductAccordionProps) {
  const key = storageKey ?? `folio-ui:pdp-accordion:${slugify(title)}`;
  const [open, , toggleOpen] = usePersistedBoolean(key, defaultOpen);

  return (
    <div className="border-b border-border py-4 first:border-t">
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-foreground transition-colors hover:text-primary"
      >
        <span>{title}</span>
        {open ? (
          <Minus className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <Plus className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </button>

      {open ? (
        <div className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {children}
        </div>
      ) : null}
    </div>
  );
}
