"use client";

import { PanelLeftOpen } from "lucide-react";
import { useQueryStates } from "nuqs";
import { Suspense } from "react";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import {
  CatalogEmptyState,
  CatalogErrorState,
  ProductCatalogSkeleton,
} from "@/components/catalog/catalog-states";
import { CatalogToolbar } from "@/components/catalog/catalog-toolbar";
import { ProductGrid } from "@/components/catalog/product-grid";
import { ActiveFilterChips } from "@/components/filters/active-filter-chips";
import { CatalogFilterSidebar } from "@/components/filters/catalog-filter-sidebar";
import type { FilterPatch } from "@/components/filters/catalog-filter-sidebar";
import { MobileFilterSheet } from "@/components/filters/mobile-filter-sheet";
import { AppBreadcrumbs } from "@/components/navigation/app-breadcrumbs";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/ui/nav-link";
import { useProducts } from "@/hooks/use-catalog";
import { usePersistedBoolean } from "@/hooks/use-persisted-boolean";
import type { BreadcrumbItem } from "@/lib/breadcrumbs";
import {
  RESET_CATALOG_FILTERS,
  catalogFilterParsers,
  countActiveFilters,
  isDefaultCatalogQuery,
  toApiQueryParams,
} from "@/lib/catalog-search-params";
import type {
  ProductSort,
  ProductView,
  ProductsResponse,
} from "@/lib/schemas/catalog";
import { cn } from "@/lib/utils";

export interface TaxonomySubLink {
  label: string;
  href: string;
  count: number;
  active?: boolean;
}

export interface ShopCatalogScope {
  gender?: string;
  category?: string;
  type?: string;
}

export interface ShopCatalogViewProps {
  title: string;
  eyebrow: string;
  description: string;
  breadcrumbs: readonly BreadcrumbItem[];
  subLinks: readonly TaxonomySubLink[];
  scope: ShopCatalogScope;
  initialData: ProductsResponse;
}

function ShopCatalogContent({
  title,
  eyebrow,
  description,
  breadcrumbs,
  subLinks,
  scope,
  initialData,
}: ShopCatalogViewProps) {
  const [filterState, setFilterState] = useQueryStates(catalogFilterParsers, {
    history: "replace",
    shallow: true,
  });
  const [desktopFiltersOpen, setDesktopFiltersOpen] = usePersistedBoolean(
    "folio-ui:desktop-filters-open",
    true,
  );

  const apiParams = toApiQueryParams(filterState, scope, initialData.limit);
  const useInitial = isDefaultCatalogQuery(filterState);
  const activeFilterCount = countActiveFilters(filterState, false);

  const { data, isLoading, isFetching, isError, error, refetch } = useProducts(
    apiParams,
    {
      initialData: useInitial ? initialData : undefined,
    },
  );

  const activeData = data ?? initialData;

  function handleUpdateFilters(patch: FilterPatch): void {
    void setFilterState(patch);
  }

  function handleResetAll(): void {
    void setFilterState(RESET_CATALOG_FILTERS);
  }

  function handleSortChange(nextSort: ProductSort): void {
    void setFilterState({ sort: nextSort, page: 1 });
  }

  function handleViewChange(nextView: ProductView): void {
    void setFilterState({ view: nextView });
  }

  function handlePageChange(nextPage: number): void {
    void setFilterState({ page: nextPage });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <AppBreadcrumbs items={breadcrumbs} />

      <header className="mt-5 mb-6 space-y-2">
        <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
          {eyebrow}
        </p>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
      </header>

      {subLinks.length > 0 ? (
        <nav aria-label="Browse subcategories" className="mb-6 flex flex-wrap gap-2">
          {subLinks.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              variant="pill"
              active={link.active ?? false}
              aria-label={`${link.label} (${link.count} items)`}
            >
              <span>{link.label}</span>
              <span className="font-mono text-[10px] opacity-75">
                {link.count}
              </span>
            </NavLink>
          ))}
        </nav>
      ) : null}

      <div
        className={cn(
          "grid grid-cols-1 items-start gap-8",
          desktopFiltersOpen && "lg:grid-cols-[268px_minmax(0,1fr)]",
        )}
      >
        {desktopFiltersOpen ? (
          <div className="hidden lg:sticky lg:top-22 lg:block">
            <CatalogFilterSidebar
              facets={activeData.facets}
              state={filterState}
              onUpdate={handleUpdateFilters}
              onResetAll={handleResetAll}
              onCollapseDesktop={() => setDesktopFiltersOpen(false)}
              stickyScroll
            />
          </div>
        ) : null}

        <div className="min-w-0">
          <CatalogToolbar
            total={activeData.total}
            page={activeData.page}
            limit={activeData.limit}
            sort={filterState.sort}
            view={filterState.view}
            isFetching={isFetching && !isLoading}
            leftAction={
              <>
                <MobileFilterSheet
                  facets={activeData.facets}
                  state={filterState}
                  totalResults={activeData.total}
                  onUpdate={handleUpdateFilters}
                  onResetAll={handleResetAll}
                />
                {!desktopFiltersOpen ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDesktopFiltersOpen(true)}
                    className="hidden rounded-full lg:inline-flex"
                  >
                    <PanelLeftOpen className="size-3.5" aria-hidden="true" />
                    <span>Show Filters</span>
                    {activeFilterCount > 0 ? (
                      <span className="inline-flex size-4 items-center justify-center rounded-full bg-primary font-mono text-[10px] text-primary-foreground">
                        {activeFilterCount}
                      </span>
                    ) : null}
                  </Button>
                ) : null}
              </>
            }
            onSortChange={handleSortChange}
            onViewChange={handleViewChange}
          />

          <div className="mt-5">
            <ActiveFilterChips
              state={filterState}
              onUpdate={handleUpdateFilters}
              onResetAll={handleResetAll}
            />

            {isLoading ? (
              <ProductCatalogSkeleton view={filterState.view} count={8} />
            ) : isError ? (
              <CatalogErrorState
                message={error instanceof Error ? error.message : undefined}
                onRetry={() => {
                  void refetch();
                }}
              />
            ) : activeData.items.length === 0 ? (
              <CatalogEmptyState onReset={handleResetAll} />
            ) : (
              <>
                <ProductGrid
                  products={activeData.items}
                  view={filterState.view}
                  columnsClassName={
                    desktopFiltersOpen
                      ? "grid-cols-2 gap-4 sm:gap-5 xl:grid-cols-3"
                      : "grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4"
                  }
                />
                <CatalogPagination
                  page={activeData.page}
                  totalPages={activeData.totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export function ShopCatalogView(props: ShopCatalogViewProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <ProductCatalogSkeleton count={8} />
        </main>
      }
    >
      <ShopCatalogContent {...props} />
    </Suspense>
  );
}
