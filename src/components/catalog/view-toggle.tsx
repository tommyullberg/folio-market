"use client";

import { LayoutGrid, List } from "lucide-react";
import { ActionTooltip } from "@/components/ui/tooltip";
import type { ProductView } from "@/lib/schemas/catalog";
import { cn } from "@/lib/utils";

export interface ViewToggleProps {
  view: ProductView;
  onViewChange: (view: ProductView) => void;
  className?: string;
}

export function ViewToggle({ view, onViewChange, className }: ViewToggleProps) {
  return (
    <div
      role="group"
      aria-label="Catalog layout view"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1",
        className,
      )}
    >
      <ActionTooltip label="Grid view">
        <button
          type="button"
          onClick={() => onViewChange("grid")}
          aria-pressed={view === "grid"}
          aria-label="Switch to grid view"
          className={cn(
            "inline-flex size-7 items-center justify-center rounded-full transition-colors",
            view === "grid"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <LayoutGrid className="size-3.5" aria-hidden="true" />
        </button>
      </ActionTooltip>

      <ActionTooltip label="List view">
        <button
          type="button"
          onClick={() => onViewChange("list")}
          aria-pressed={view === "list"}
          aria-label="Switch to list view"
          className={cn(
            "inline-flex size-7 items-center justify-center rounded-full transition-colors",
            view === "list"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <List className="size-3.5" aria-hidden="true" />
        </button>
      </ActionTooltip>
    </div>
  );
}
