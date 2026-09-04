"use client";

import { Check, PanelLeftClose, RotateCcw, Star } from "lucide-react";
import { useState } from "react";
import { getColorSwatchBackground } from "@/components/filters/color-swatch-map";
import { FilterSection } from "@/components/filters/filter-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ActionTooltip } from "@/components/ui/tooltip";
import {
  countActiveFilters,
  toggleArrayValue,
} from "@/lib/catalog-search-params";
import type { CatalogFilterState } from "@/lib/catalog-search-params";
import type { CatalogFacets } from "@/lib/schemas/catalog";
import { cn } from "@/lib/utils";

export type FilterPatch = Partial<{
  q: string | null;
  gender: string | null;
  category: string | null;
  type: string | null;
  brand: string[] | null;
  color: string[] | null;
  season: string[] | null;
  usage: string[] | null;
  size: string[] | null;
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  inStock: boolean | null;
  onSale: boolean | null;
  newArrival: boolean | null;
  page: number;
}>;

export interface CatalogFilterSidebarProps {
  facets: CatalogFacets;
  state: CatalogFilterState;
  onUpdate: (patch: FilterPatch) => void;
  onResetAll: () => void;
  onCollapseDesktop?: () => void;
  stickyScroll?: boolean;
  className?: string;
}

const RATING_OPTIONS = [4.5, 4.0] as const;

export function CatalogFilterSidebar({
  facets,
  state,
  onUpdate,
  onResetAll,
  onCollapseDesktop,
  stickyScroll = false,
  className,
}: CatalogFilterSidebarProps) {
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [minPriceDraft, setMinPriceDraft] = useState(
    state.minPrice !== null ? String(state.minPrice) : "",
  );
  const [maxPriceDraft, setMaxPriceDraft] = useState(
    state.maxPrice !== null ? String(state.maxPrice) : "",
  );

  const activeCount = countActiveFilters(state, false);
  const visibleBrands = showAllBrands
    ? facets.brands
    : facets.brands.slice(0, 8);

  function applyPriceFilter(): void {
    const parsedMin =
      minPriceDraft.trim().length > 0 ? Number.parseInt(minPriceDraft, 10) : null;
    const parsedMax =
      maxPriceDraft.trim().length > 0 ? Number.parseInt(maxPriceDraft, 10) : null;

    onUpdate({
      minPrice:
        parsedMin !== null && Number.isFinite(parsedMin) && parsedMin >= 0
          ? parsedMin
          : null,
      maxPrice:
        parsedMax !== null && Number.isFinite(parsedMax) && parsedMax >= 0
          ? parsedMax
          : null,
      page: 1,
    });
  }

  return (
    <aside
      aria-label="Product filters"
      className={cn(
        "rounded-2xl border border-border bg-card",
        stickyScroll
          ? "flex max-h-[calc(100dvh-6.5rem)] flex-col overflow-hidden"
          : "p-5",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-2 border-b border-border",
          stickyScroll ? "shrink-0 px-5 py-3.5" : "mb-4 pb-3",
        )}
      >
        <h2 className="font-mono text-xs font-semibold tracking-[0.16em] text-foreground uppercase">
          Filters {activeCount > 0 ? `(${activeCount})` : ""}
        </h2>

        <div className="flex items-center gap-2">
          {activeCount > 0 ? (
            <button
              type="button"
              onClick={() => {
                setMinPriceDraft("");
                setMaxPriceDraft("");
                onResetAll();
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          ) : null}

          {onCollapseDesktop ? (
            <ActionTooltip label="Hide filter panel">
              <button
                type="button"
                onClick={onCollapseDesktop}
                aria-label="Hide filter panel"
                className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                <PanelLeftClose className="size-4" aria-hidden="true" />
              </button>
            </ActionTooltip>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          stickyScroll &&
            "folio-thin-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 py-4",
        )}
      >

      {facets.brands.length > 0 ? (
        <FilterSection title="Brand" activeCount={state.brand.length}>
          <ul className="space-y-2">
            {visibleBrands.map((brand) => {
              const checked = state.brand.includes(brand.value);
              return (
                <li key={brand.value}>
                  <label className="flex cursor-pointer items-center justify-between gap-2 text-sm text-foreground/90 hover:text-foreground">
                    <span className="inline-flex min-w-0 items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          onUpdate({
                            brand: toggleArrayValue(state.brand, brand.value),
                            page: 1,
                          })
                        }
                        className="size-4 rounded border-input accent-primary"
                      />
                      <span className="truncate">{brand.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {brand.count}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          {facets.brands.length > 8 ? (
            <button
              type="button"
              onClick={() => setShowAllBrands((prev) => !prev)}
              className="mt-3 text-xs font-medium text-primary hover:underline"
            >
              {showAllBrands
                ? "Show fewer brands"
                : `Show all ${facets.brands.length} brands`}
            </button>
          ) : null}
        </FilterSection>
      ) : null}

      {facets.colors.length > 0 ? (
        <FilterSection title="Color" activeCount={state.color.length}>
          <div className="flex flex-wrap gap-2">
            {facets.colors.map((color) => {
              const active = state.color.includes(color.value);
              const swatchBg = getColorSwatchBackground(color.value);
              return (
                <ActionTooltip
                  key={color.value}
                  label={`${color.label} (${color.count})`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        color: toggleArrayValue(state.color, color.value),
                        page: 1,
                      })
                    }
                    aria-pressed={active}
                    aria-label={`Filter by ${color.label} (${color.count} items)`}
                    className={cn(
                      "relative flex size-7 items-center justify-center rounded-full border transition-transform hover:scale-110",
                      active
                        ? "border-primary ring-2 ring-primary ring-offset-2 ring-offset-card"
                        : "border-black/15 dark:border-white/20",
                    )}
                    style={{ background: swatchBg }}
                  >
                    {active ? (
                      <Check
                        className={cn(
                          "size-3.5",
                          color.value === "white" ||
                            color.value === "cream" ||
                            color.value === "off-white" ||
                            color.value === "beige" ||
                            color.value === "yellow"
                            ? "text-neutral-900"
                            : "text-white",
                        )}
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                </ActionTooltip>
              );
            })}
          </div>
        </FilterSection>
      ) : null}

      {facets.sizes.length > 0 ? (
        <FilterSection title="Size" activeCount={state.size.length}>
          <div className="flex flex-wrap gap-1.5">
            {facets.sizes.map((size) => {
              const active = state.size.includes(size.value);
              return (
                <button
                  key={size.value}
                  type="button"
                  onClick={() =>
                    onUpdate({
                      size: toggleArrayValue(state.size, size.value),
                      page: 1,
                    })
                  }
                  aria-pressed={active}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors",
                    active
                      ? "border-primary bg-primary font-semibold text-primary-foreground"
                      : "border-border bg-surface text-foreground hover:border-primary/50",
                  )}
                >
                  {size.label}
                </button>
              );
            })}
          </div>
        </FilterSection>
      ) : null}

      {facets.seasons.length > 0 ? (
        <FilterSection
          title="Season"
          defaultOpen={false}
          activeCount={state.season.length}
        >
          <div className="flex flex-wrap gap-1.5">
            {facets.seasons.map((season) => {
              const active = state.season.includes(season.value);
              return (
                <button
                  key={season.value}
                  type="button"
                  onClick={() =>
                    onUpdate({
                      season: toggleArrayValue(state.season, season.value),
                      page: 1,
                    })
                  }
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface text-foreground hover:border-primary/50",
                  )}
                >
                  <span>{season.label}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    {season.count}
                  </span>
                </button>
              );
            })}
          </div>
        </FilterSection>
      ) : null}

      {facets.usages.length > 0 ? (
        <FilterSection
          title="Occasion"
          defaultOpen={false}
          activeCount={state.usage.length}
        >
          <ul className="space-y-2">
            {facets.usages.map((usage) => {
              const checked = state.usage.includes(usage.value);
              return (
                <li key={usage.value}>
                  <label className="flex cursor-pointer items-center justify-between gap-2 text-sm text-foreground/90 hover:text-foreground">
                    <span className="inline-flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          onUpdate({
                            usage: toggleArrayValue(state.usage, usage.value),
                            page: 1,
                          })
                        }
                        className="size-4 rounded border-input accent-primary"
                      />
                      <span>{usage.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {usage.count}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </FilterSection>
      ) : null}

      <FilterSection
        title="Price (USD)"
        activeCount={
          (state.minPrice !== null ? 1 : 0) + (state.maxPrice !== null ? 1 : 0)
        }
      >
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              aria-label="Minimum price in USD"
              placeholder={
                facets.priceRange.minCents > 0
                  ? String(Math.floor(facets.priceRange.minCents / 100))
                  : "Min"
              }
              value={minPriceDraft}
              onChange={(event) => setMinPriceDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  applyPriceFilter();
                }
              }}
              className="h-9 text-xs"
            />
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              aria-label="Maximum price in USD"
              placeholder={
                facets.priceRange.maxCents > 0
                  ? String(Math.ceil(facets.priceRange.maxCents / 100))
                  : "Max"
              }
              value={maxPriceDraft}
              onChange={(event) => setMaxPriceDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  applyPriceFilter();
                }
              }}
              className="h-9 text-xs"
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={applyPriceFilter}
            className="w-full rounded-full"
          >
            Apply price range
          </Button>
        </div>
      </FilterSection>

      <FilterSection
        title="Rating & Status"
        activeCount={
          (state.minRating !== null ? 1 : 0) +
          (state.inStock ? 1 : 0) +
          (state.onSale ? 1 : 0)
        }
      >
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {RATING_OPTIONS.map((ratingValue) => {
              const active = state.minRating === ratingValue;
              return (
                <button
                  key={ratingValue}
                  type="button"
                  onClick={() =>
                    onUpdate({
                      minRating: active ? null : ratingValue,
                      page: 1,
                    })
                  }
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-xs transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface text-foreground hover:border-primary/50",
                  )}
                >
                  <Star
                    className="size-3 fill-amber-500 text-amber-500"
                    aria-hidden="true"
                  />
                  <span>{ratingValue.toFixed(1)}+</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground/90">
              <input
                type="checkbox"
                checked={state.inStock}
                onChange={(event) =>
                  onUpdate({
                    inStock: event.target.checked ? true : null,
                    page: 1,
                  })
                }
                className="size-4 rounded border-input accent-primary"
              />
              <span>In stock only</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground/90">
              <input
                type="checkbox"
                checked={state.onSale}
                onChange={(event) =>
                  onUpdate({
                    onSale: event.target.checked ? true : null,
                    page: 1,
                  })
                }
                className="size-4 rounded border-input accent-primary"
              />
              <span>On sale only</span>
            </label>
          </div>
        </div>
      </FilterSection>
      </div>
    </aside>
  );
}
