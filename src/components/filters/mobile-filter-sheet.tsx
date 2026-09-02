"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { CatalogFilterSidebar } from "@/components/filters/catalog-filter-sidebar";
import type { FilterPatch } from "@/components/filters/catalog-filter-sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { countActiveFilters } from "@/lib/catalog-search-params";
import type { CatalogFilterState } from "@/lib/catalog-search-params";
import type { CatalogFacets } from "@/lib/schemas/catalog";

export interface MobileFilterSheetProps {
  facets: CatalogFacets;
  state: CatalogFilterState;
  totalResults: number;
  onUpdate: (patch: FilterPatch) => void;
  onResetAll: () => void;
}

export function MobileFilterSheet({
  facets,
  state,
  totalResults,
  onUpdate,
  onResetAll,
}: MobileFilterSheetProps) {
  const [open, setOpen] = useState(false);
  const dialogId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const activeCount = countActiveFilters(state, false);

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
      setOpen(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={dialogId}
        className="rounded-full lg:hidden"
      >
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        <span>Filters</span>
        {activeCount > 0 ? (
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-primary font-mono text-[10px] text-primary-foreground">
            {activeCount}
          </span>
        ) : null}
      </Button>

      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-label="Filter products"
        onClose={() => setOpen(false)}
        onClick={handleBackdropClick}
        className="fixed inset-0 m-0 h-svh max-h-none w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-black/50 backdrop:backdrop-blur-xs open:flex open:justify-end"
      >
        <div className="flex h-full w-[min(22rem,88dvw)] flex-col border-l border-border bg-background shadow-xl">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Filters {activeCount > 0 ? `(${activeCount})` : ""}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              aria-label="Close filters"
              className="rounded-full"
            >
              <X className="size-5" aria-hidden="true" />
            </Button>
          </div>

          <Separator />

          <div className="flex-1 overflow-y-auto p-4">
            <CatalogFilterSidebar
              facets={facets}
              state={state}
              onUpdate={onUpdate}
              onResetAll={onResetAll}
              className="border-0 bg-transparent p-0"
            />
          </div>

          <Separator />

          <div className="flex items-center gap-2 p-4">
            <Button
              type="button"
              variant="default"
              onClick={() => setOpen(false)}
              className="w-full rounded-full"
            >
              Show {totalResults.toLocaleString("en-US")} results
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
