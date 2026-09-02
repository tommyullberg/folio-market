"use client";

import { X } from "lucide-react";
import type { FilterPatch } from "@/components/filters/catalog-filter-sidebar";
import { toggleArrayValue } from "@/lib/catalog-search-params";
import type { CatalogFilterState } from "@/lib/catalog-search-params";

interface ChipEntry {
  id: string;
  label: string;
  onRemove: () => void;
}

export interface ActiveFilterChipsProps {
  state: CatalogFilterState;
  onUpdate: (patch: FilterPatch) => void;
  onResetAll: () => void;
}

export function ActiveFilterChips({
  state,
  onUpdate,
  onResetAll,
}: ActiveFilterChipsProps) {
  const chips: ChipEntry[] = [];

  for (const brand of state.brand) {
    chips.push({
      id: `brand:${brand}`,
      label: `Brand: ${brand}`,
      onRemove: () =>
        onUpdate({ brand: toggleArrayValue(state.brand, brand), page: 1 }),
    });
  }

  for (const color of state.color) {
    chips.push({
      id: `color:${color}`,
      label: `Color: ${color}`,
      onRemove: () =>
        onUpdate({ color: toggleArrayValue(state.color, color), page: 1 }),
    });
  }

  for (const size of state.size) {
    chips.push({
      id: `size:${size}`,
      label: `Size: ${size}`,
      onRemove: () =>
        onUpdate({ size: toggleArrayValue(state.size, size), page: 1 }),
    });
  }

  for (const season of state.season) {
    chips.push({
      id: `season:${season}`,
      label: `Season: ${season}`,
      onRemove: () =>
        onUpdate({ season: toggleArrayValue(state.season, season), page: 1 }),
    });
  }

  for (const usage of state.usage) {
    chips.push({
      id: `usage:${usage}`,
      label: `Occasion: ${usage}`,
      onRemove: () =>
        onUpdate({ usage: toggleArrayValue(state.usage, usage), page: 1 }),
    });
  }

  if (state.minPrice !== null) {
    chips.push({
      id: "minPrice",
      label: `Min $${state.minPrice}`,
      onRemove: () => onUpdate({ minPrice: null, page: 1 }),
    });
  }

  if (state.maxPrice !== null) {
    chips.push({
      id: "maxPrice",
      label: `Max $${state.maxPrice}`,
      onRemove: () => onUpdate({ maxPrice: null, page: 1 }),
    });
  }

  if (state.minRating !== null) {
    chips.push({
      id: "minRating",
      label: `Rating ${state.minRating.toFixed(1)}+`,
      onRemove: () => onUpdate({ minRating: null, page: 1 }),
    });
  }

  if (state.inStock) {
    chips.push({
      id: "inStock",
      label: "In stock",
      onRemove: () => onUpdate({ inStock: null, page: 1 }),
    });
  }

  if (state.onSale) {
    chips.push({
      id: "onSale",
      label: "On sale",
      onRemove: () => onUpdate({ onSale: null, page: 1 }),
    });
  }

  if (state.newArrival) {
    chips.push({
      id: "newArrival",
      label: "New arrivals",
      onRemove: () => onUpdate({ newArrival: null, page: 1 }),
    });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div
      aria-label="Active filters"
      className="mb-4 flex flex-wrap items-center gap-2"
    >
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.onRemove}
          aria-label={`Remove filter ${chip.label}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <span>{chip.label}</span>
          <X className="size-3 text-muted-foreground" aria-hidden="true" />
        </button>
      ))}

      <button
        type="button"
        onClick={onResetAll}
        className="px-2 py-1 text-xs font-medium text-primary hover:underline"
      >
        Clear all
      </button>
    </div>
  );
}
