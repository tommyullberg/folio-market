"use client";

import { Info, PanelLeftOpen, Search, X } from "lucide-react";
import { useQueryStates } from "nuqs";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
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
import { ActionTooltip } from "@/components/ui/tooltip";
import { useProducts } from "@/hooks/use-catalog";
import { usePersistedBoolean } from "@/hooks/use-persisted-boolean";
import { buildProductsQueryString } from "@/lib/api-client";
import { buildCatalogBreadcrumbs } from "@/lib/breadcrumbs";
import {
  RESET_CATALOG_FILTERS,
  catalogFilterParsers,
  countActiveFilters,
  toApiQueryParams,
} from "@/lib/catalog-search-params";
import type {
  ProductSort,
  ProductView,
  ProductsResponse,
  TaxonomyResponse,
} from "@/lib/schemas/catalog";
import { findTaxonomySuggestions } from "@/lib/search-query-parser";
import { cn } from "@/lib/utils";

export interface SearchCatalogViewProps {
  initialData: ProductsResponse;
  initialQueryString: string;
  taxonomy: TaxonomyResponse;
}

const SEARCH_TIP_EXAMPLES: readonly { syntax: string; description: string }[] = [
  { syntax: "nike black", description: "Match products containing both words" },
  { syntax: '"sports shoes"', description: "Match an exact phrase" },
  { syntax: "bra -bracelet", description: "Exclude terms starting with -" },
  { syntax: "run*", description: "Use * for wildcard prefix/substring matching" },
];

function SearchCatalogContent({
  initialData,
  initialQueryString,
  taxonomy,
}: SearchCatalogViewProps) {
  const inputId = useId();
  const [filterState, setFilterState] = useQueryStates(catalogFilterParsers, {
    history: "replace",
    shallow: true,
  });
  const [draftQuery, setDraftQuery] = useState<string | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const [desktopFiltersOpen, setDesktopFiltersOpen] = usePersistedBoolean(
    "folio-ui:desktop-filters-open",
    true,
  );
  const [searchTipsOpen, , toggleSearchTips] = usePersistedBoolean(
    "folio-ui:search-tips-open",
    false,
  );

  const displayedQuery = draftQuery ?? filterState.q;

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  function handleQueryChange(nextValue: string): void {
    setDraftQuery(nextValue);

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      const trimmed = nextValue.trim();
      void setFilterState({ q: trimmed || null, page: 1 });
      setDraftQuery(null);
      debounceTimerRef.current = null;
    }, 300);
  }

  function handleApplyExampleQuery(example: string): void {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setDraftQuery(null);
    void setFilterState({ q: example, page: 1 });
  }

  function handleClearQuery(): void {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setDraftQuery(null);
    void setFilterState({ q: null, page: 1 });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    const trimmed = displayedQuery.trim();
    setDraftQuery(null);
    void setFilterState({ q: trimmed || null, page: 1 });
  }

  const apiParams = toApiQueryParams(filterState, {}, initialData.limit);
  const currentQueryString = buildProductsQueryString(apiParams);
  const matchesInitial = currentQueryString === initialQueryString;

  const { data, isLoading, isFetching, isError, error, refetch } = useProducts(
    apiParams,
    {
      initialData: matchesInitial ? initialData : undefined,
    },
  );

  const activeData = data ?? initialData;
  const activeFilterCount = countActiveFilters(filterState, true);
  const taxonomySuggestions = findTaxonomySuggestions(filterState.q, taxonomy, 4);

  const selectedDepartment = filterState.gender
    ? taxonomy.departments.find((dept) => dept.slug === filterState.gender)
    : undefined;
  const selectedCategory =
    filterState.category && selectedDepartment
      ? selectedDepartment.categories.find(
          (cat) => cat.slug === filterState.category,
        )
      : undefined;
  const selectedType =
    filterState.type && selectedCategory
      ? selectedCategory.types.find((type) => type.slug === filterState.type)
      : undefined;

  const breadcrumbs = buildCatalogBreadcrumbs({
    gender: selectedDepartment
      ? { slug: selectedDepartment.slug, label: selectedDepartment.label }
      : undefined,
    category: selectedCategory
      ? { slug: selectedCategory.slug, label: selectedCategory.label }
      : undefined,
    type: selectedType
      ? { slug: selectedType.slug, label: selectedType.label }
      : undefined,
    searchQuery: filterState.q.trim(),
  });

  function handleUpdateFilters(patch: FilterPatch): void {
    void setFilterState(patch);
  }

  function handleResetAll(): void {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setDraftQuery(null);
    void setFilterState({
      ...RESET_CATALOG_FILTERS,
      q: null,
      gender: null,
      category: null,
      type: null,
    });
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

      <header className="mt-5 mb-6 space-y-4">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
            Catalog Search
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {filterState.q.trim()
              ? `Results for "${filterState.q.trim()}"`
              : "Search the Archive"}
          </h1>
        </div>

        <form
          role="search"
          aria-label="Search archive"
          onSubmit={handleSearchSubmit}
          className="rainbow-border-hover w-full max-w-2xl rounded-full"
        >
          <div className="flex items-center rounded-full border border-border bg-card p-1 pl-1.5 transition-colors focus-within:border-transparent">
            <ActionTooltip label="Search tips">
              <button
                type="button"
                onClick={toggleSearchTips}
                aria-expanded={searchTipsOpen}
                aria-label="Toggle search tips"
                className={cn(
                  "inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
                  searchTipsOpen
                    ? "bg-accent text-primary"
                    : "text-muted-foreground hover:bg-surface hover:text-foreground",
                )}
              >
                <Info className="size-4" aria-hidden="true" />
              </button>
            </ActionTooltip>

            <span
              className="mx-1.5 h-5 w-px shrink-0 bg-border"
              aria-hidden="true"
            />

            <div className="relative flex flex-1 items-center">
              <label htmlFor={inputId} className="sr-only">
                Search products
              </label>
              <Search
                className="pointer-events-none absolute left-2 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id={inputId}
                type="search"
                value={displayedQuery}
                onChange={(event) => handleQueryChange(event.target.value)}
                placeholder="Search products..."
                autoComplete="off"
                className="h-9 w-full bg-transparent pr-8 pl-8 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
              />
              {displayedQuery.length > 0 ? (
                <button
                  type="button"
                  onClick={handleClearQuery}
                  aria-label="Clear search input"
                  className="absolute right-1.5 inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <Button
              type="submit"
              size="sm"
              className="h-8 shrink-0 rounded-full px-4 text-xs font-semibold"
            >
              Search
            </Button>
          </div>
        </form>

        {searchTipsOpen ? (
          <div className="max-w-2xl rounded-2xl border border-border bg-card p-4">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Advanced Search Syntax
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SEARCH_TIP_EXAMPLES.map((tip) => (
                <button
                  key={tip.syntax}
                  type="button"
                  onClick={() => handleApplyExampleQuery(tip.syntax)}
                  className="flex flex-col items-start rounded-xl border border-border bg-surface/60 px-3 py-2 text-left transition-colors hover:border-primary/50 hover:bg-surface"
                >
                  <code className="font-mono text-xs font-semibold text-primary">
                    {tip.syntax}
                  </code>
                  <span className="mt-0.5 text-xs text-muted-foreground">
                    {tip.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {taxonomySuggestions.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="font-mono text-xs text-muted-foreground">
              Did you mean:
            </span>
            {taxonomySuggestions.map((suggestion) => (
              <NavLink
                key={suggestion.href}
                href={suggestion.href}
                variant="pill"
                aria-label={`${suggestion.label} (${suggestion.count} items)`}
              >
                <span>{suggestion.label}</span>
                <span className="font-mono text-[10px] opacity-75">
                  {suggestion.count}
                </span>
              </NavLink>
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {taxonomy.departments.map((department) => {
            const active = filterState.gender === department.slug;
            return (
              <button
                key={department.slug}
                type="button"
                onClick={() =>
                  void setFilterState({
                    gender: active ? null : department.slug,
                    category: null,
                    type: null,
                    page: 1,
                  })
                }
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/50",
                )}
              >
                <span>{department.label}</span>
                <span className="font-mono text-[10px] opacity-75">
                  {department.count}
                </span>
              </button>
            );
          })}

          {activeData.facets.categories.map((category) => {
            const active = filterState.category === category.value;
            return (
              <button
                key={category.value}
                type="button"
                onClick={() =>
                  void setFilterState({
                    category: active ? null : category.value,
                    type: null,
                    page: 1,
                  })
                }
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface text-foreground hover:border-primary/50",
                )}
              >
                <span>{category.label}</span>
                <span className="font-mono text-[10px] opacity-75">
                  {category.count}
                </span>
              </button>
            );
          })}
        </div>
      </header>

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
              includeTaxonomy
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
              <CatalogEmptyState
                title="No matching items found"
                description="Try a broader keyword or clear some of your active filters."
                onReset={handleResetAll}
              />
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

export function SearchCatalogView(props: SearchCatalogViewProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <ProductCatalogSkeleton count={8} />
        </main>
      }
    >
      <SearchCatalogContent {...props} />
    </Suspense>
  );
}
