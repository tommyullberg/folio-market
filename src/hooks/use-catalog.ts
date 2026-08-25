"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchProduct, fetchProducts, fetchTaxonomy } from "@/lib/api-client";
import type {
  ProductDetail,
  ProductQueryParams,
  ProductsResponse,
  TaxonomyResponse,
} from "@/lib/schemas/catalog";

export const catalogQueryKeys = {
  all: ["catalog"] as const,
  products: (params: Partial<ProductQueryParams>) =>
    ["catalog", "products", params] as const,
  product: (id: number) => ["catalog", "product", id] as const,
  taxonomy: () => ["catalog", "taxonomy"] as const,
};

export interface UseProductsOptions {
  initialData?: ProductsResponse;
  enabled?: boolean;
}

export function useProducts(
  params: Partial<ProductQueryParams> = {},
  options: UseProductsOptions = {},
) {
  return useQuery({
    queryKey: catalogQueryKeys.products(params),
    queryFn: ({ signal }) => fetchProducts(params, signal),
    placeholderData: keepPreviousData,
    initialData: options.initialData,
    enabled: options.enabled ?? true,
  });
}

export interface UseProductOptions {
  initialData?: ProductDetail;
  enabled?: boolean;
}

export function useProduct(id: number, options: UseProductOptions = {}) {
  return useQuery({
    queryKey: catalogQueryKeys.product(id),
    queryFn: ({ signal }) => fetchProduct(id, signal),
    initialData: options.initialData,
    enabled: (options.enabled ?? true) && Number.isInteger(id) && id > 0,
  });
}

export interface UseTaxonomyOptions {
  initialData?: TaxonomyResponse;
  enabled?: boolean;
}

export function useTaxonomy(options: UseTaxonomyOptions = {}) {
  return useQuery({
    queryKey: catalogQueryKeys.taxonomy(),
    queryFn: ({ signal }) => fetchTaxonomy(signal),
    staleTime: 5 * 60_000,
    initialData: options.initialData,
    enabled: options.enabled ?? true,
  });
}
