"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { ViewToggle } from "@/components/catalog/view-toggle";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ProductSort, ProductView } from "@/lib/schemas/catalog";

const SORT_OPTIONS: readonly { value: ProductSort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Top Rated" },
  { value: "discount-desc", label: "Biggest Discount" },
];

export interface CatalogToolbarProps {
  total: number;
  page: number;
  limit: number;
  sort: ProductSort;
  view: ProductView;
  isFetching?: boolean;
  leftAction?: ReactNode;
  onSortChange: (sort: ProductSort) => void;
  onViewChange: (view: ProductView) => void;
}

export function CatalogToolbar({
  total,
  page,
  limit,
  sort,
  view,
  isFetching = false,
  leftAction,
  onSortChange,
  onViewChange,
}: CatalogToolbarProps) {
  const sortId = useId();
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3.5">
      <div className="flex items-center gap-3">
        {leftAction}
        <p className="font-mono text-xs text-muted-foreground">
          {total === 0 ? (
            "Showing 0 items"
          ) : (
            <>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {start}&ndash;{end}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {total.toLocaleString("en-US")}
              </span>{" "}
              items
            </>
          )}
          {isFetching ? (
            <span className="ml-2 text-primary">Updating...</span>
          ) : null}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor={sortId}
            className="hidden font-mono text-xs text-muted-foreground sm:inline"
          >
            Sort
          </label>
          <Select
            value={sort}
            onValueChange={(value) => onSortChange(value as ProductSort)}
          >
            <SelectTrigger
              id={sortId}
              aria-label="Sort products"
              className="min-w-40"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <ViewToggle view={view} onViewChange={onViewChange} />
      </div>
    </div>
  );
}
