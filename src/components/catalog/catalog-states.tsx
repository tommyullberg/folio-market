import { AlertTriangle, RotateCcw, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductView } from "@/lib/schemas/catalog";

export interface ProductCatalogSkeletonProps {
  view?: ProductView;
  count?: number;
}

export function ProductCatalogSkeleton({
  view = "grid",
  count = 8,
}: ProductCatalogSkeletonProps) {
  const placeholders = Array.from({ length: count }, (_, index) => index);

  if (view === "list") {
    return (
      <div
        role="status"
        aria-label="Loading products"
        className="flex flex-col gap-4"
      >
        {placeholders.map((key) => (
          <div
            key={key}
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-3 sm:flex-row"
          >
            <Skeleton className="aspect-[4/5] w-full rounded-lg sm:h-52 sm:w-48 sm:shrink-0" />
            <div className="flex flex-1 flex-col justify-between gap-4 p-2">
              <div className="space-y-2.5">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-3.5 w-1/2" />
              </div>
              <div className="flex items-center justify-between pt-3">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4"
    >
      {placeholders.map((key) => (
        <div
          key={key}
          className="overflow-hidden rounded-2xl border border-border bg-card"
        >
          <div className="p-2 pb-0">
            <Skeleton className="aspect-[4/5] w-full rounded-lg" />
          </div>
          <div className="space-y-2 p-3.5">
            <Skeleton className="h-2.5 w-16" />
            <Skeleton className="h-4 w-4/5" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-3.5 w-10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export interface CatalogEmptyStateProps {
  title?: string;
  description?: string;
  onReset?: () => void;
  resetLabel?: string;
}

export function CatalogEmptyState({
  title = "No matching products",
  description = "Try adjusting or clearing your active filters to explore more items from the catalog.",
  onReset,
  resetLabel = "Reset all filters",
}: CatalogEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-surface text-muted-foreground">
        <SearchX className="size-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
        {title}
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
      {onReset ? (
        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          className="mt-6 rounded-full"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>{resetLabel}</span>
        </Button>
      ) : null}
    </div>
  );
}

export interface CatalogErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function CatalogErrorState({
  message = "We could not load the catalog right now. Please try again.",
  onRetry,
}: CatalogErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-destructive/30 bg-card px-6 py-14 text-center"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
        Unable to load products
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{message}</p>
      {onRetry ? (
        <Button
          type="button"
          variant="default"
          onClick={onRetry}
          className="mt-6 rounded-full"
        >
          Try again
        </Button>
      ) : null}
    </div>
  );
}
