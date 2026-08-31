"use client";

import { useState } from "react";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import {
  CatalogEmptyState,
  CatalogErrorState,
  ProductCatalogSkeleton,
} from "@/components/catalog/catalog-states";
import { CatalogToolbar } from "@/components/catalog/catalog-toolbar";
import { ProductGrid } from "@/components/catalog/product-grid";
import { AppBreadcrumbs } from "@/components/navigation/app-breadcrumbs";
import { NavLink } from "@/components/ui/nav-link";
import { useProducts } from "@/hooks/use-catalog";
import type { BreadcrumbItem } from "@/lib/breadcrumbs";
import type {
  ProductSort,
  ProductView,
  ProductsResponse,
} from "@/lib/schemas/catalog";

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

export function ShopCatalogView({
  title,
  eyebrow,
  description,
  breadcrumbs,
  subLinks,
  scope,
  initialData,
}: ShopCatalogViewProps) {
  const [sort, setSort] = useState<ProductSort>("featured");
  const [page, setPage] = useState<number>(initialData.page);
  const [view, setView] = useState<ProductView>("grid");

  const isDefaultQuery = sort === "featured" && page === initialData.page;

  const { data, isLoading, isFetching, isError, error, refetch } = useProducts(
    {
      gender: scope.gender,
      category: scope.category,
      type: scope.type,
      sort,
      page,
      limit: initialData.limit,
    },
    {
      initialData: isDefaultQuery ? initialData : undefined,
    },
  );

  const activeData = data ?? initialData;

  function handleSortChange(nextSort: ProductSort): void {
    setSort(nextSort);
    setPage(1);
  }

  function handlePageChange(nextPage: number): void {
    setPage(nextPage);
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

      <CatalogToolbar
        total={activeData.total}
        page={activeData.page}
        limit={activeData.limit}
        sort={sort}
        view={view}
        isFetching={isFetching && !isLoading}
        onSortChange={handleSortChange}
        onViewChange={setView}
      />

      <div className="mt-6">
        {isLoading ? (
          <ProductCatalogSkeleton view={view} count={8} />
        ) : isError ? (
          <CatalogErrorState
            message={error instanceof Error ? error.message : undefined}
            onRetry={() => {
              void refetch();
            }}
          />
        ) : activeData.items.length === 0 ? (
          <CatalogEmptyState
            onReset={() => {
              setSort("featured");
              setPage(1);
            }}
          />
        ) : (
          <>
            <ProductGrid products={activeData.items} view={view} />
            <CatalogPagination
              page={activeData.page}
              totalPages={activeData.totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </main>
  );
}
