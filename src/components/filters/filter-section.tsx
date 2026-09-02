"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { usePersistedBoolean } from "@/hooks/use-persisted-boolean";
import { slugify } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface FilterSectionProps {
  title: string;
  storageKey?: string;
  defaultOpen?: boolean;
  activeCount?: number;
  children: ReactNode;
}

export function FilterSection({
  title,
  storageKey,
  defaultOpen = true,
  activeCount = 0,
  children,
}: FilterSectionProps) {
  const resolvedKey = storageKey ?? `folio-ui:filter-section:${slugify(title)}`;
  const [open, , toggleOpen] = usePersistedBoolean(resolvedKey, defaultOpen);

  return (
    <div className="border-b border-border py-4 first:pt-0 last:border-b-0">
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-foreground uppercase">
          <span>{title}</span>
          {activeCount > 0 ? (
            <span className="inline-flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
              {activeCount}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {open ? <div className="mt-3.5">{children}</div> : null}
    </div>
  );
}
