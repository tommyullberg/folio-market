"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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
  includeTaxonomy?: boolean;
  onUpdate: (patch: FilterPatch) => void;
  onResetAll: () => void;
}

export function ActiveFilterChips({
  state,
  includeTaxonomy = false,
  onUpdate,
  onResetAll,
}: ActiveFilterChipsProps) {
  const chips: ChipEntry[] = [];

  if (includeTaxonomy) {
    if (state.q.trim().length > 0) {
      chips.push({
        id: "q",
        label: `Query: "${state.q.trim()}"`,
        onRemove: () => onUpdate({ q: null, page: 1 }),
      });
    }
    if (state.gender) {
      chips.push({
        id: `gender:${state.gender}`,
        label: `Department: ${state.gender}`,
        onRemove: () =>
          onUpdate({ gender: null, category: null, type: null, page: 1 }),
      });
    }
    if (state.category) {
      chips.push({
        id: `category:${state.category}`,
        label: `Category: ${state.category}`,
        onRemove: () => onUpdate({ category: null, type: null, page: 1 }),
      });
    }
    if (state.type) {
      chips.push({
        id: `type:${state.type}`,
        label: `Type: ${state.type}`,
        onRemove: () => onUpdate({ type: null, page: 1 }),
      });
    }
  }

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
      <AnimatePresence mode="popLayout" initial={false}>
        {chips.map((chip) => (
          <motion.button
            key={chip.id}
            layout
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.18 }}
            type="button"
            onClick={chip.onRemove}
            aria-label={`Remove filter ${chip.label}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <span>{chip.label}</span>
            <X className="size-3 text-muted-foreground" aria-hidden="true" />
          </motion.button>
        ))}
      </AnimatePresence>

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
