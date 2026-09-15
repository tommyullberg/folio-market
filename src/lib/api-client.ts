import type { z } from "zod";
import {
  healthResponseSchema,
  productDetailSchema,
  productsResponseSchema,
  taxonomyResponseSchema,
} from "@/lib/schemas/catalog";
import type {
  HealthResponse,
  ProductDetail,
  ProductQueryParams,
  ProductsResponse,
  TaxonomyResponse,
} from "@/lib/schemas/catalog";
import {
  type CreateOrderRequest,
  type OrderConfirmation,
  orderConfirmationSchema,
} from "@/lib/schemas/checkout";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function buildProductsQueryString(
  params: Partial<ProductQueryParams>,
): string {
  const searchParams = new URLSearchParams();

  const entries: readonly [string, string | number | boolean | undefined][] = [
    ["q", params.q],
    ["gender", params.gender],
    ["category", params.category],
    ["type", params.type],
    ["brand", params.brand],
    ["color", params.color],
    ["season", params.season],
    ["usage", params.usage],
    ["size", params.size],
    ["minPrice", params.minPrice],
    ["maxPrice", params.maxPrice],
    ["minRating", params.minRating],
    ["inStock", params.inStock ? "true" : undefined],
    ["onSale", params.onSale ? "true" : undefined],
    ["featured", params.featured ? "true" : undefined],
    ["newArrival", params.newArrival ? "true" : undefined],
    ["sort", params.sort],
    ["page", params.page],
    ["limit", params.limit],
    ["view", params.view],
  ];

  for (const [key, value] of entries) {
    if (value !== undefined && String(value).trim().length > 0) {
      searchParams.set(key, String(value));
    }
  }

  return searchParams.toString();
}

async function fetchJson<TSchema extends z.ZodType>(
  url: string,
  schema: TSchema,
  signal?: AbortSignal,
): Promise<z.infer<TSchema>> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const errorBody = (await response.json()) as { error?: unknown };
      if (typeof errorBody.error === "string" && errorBody.error.length > 0) {
        errorMessage = errorBody.error;
      }
    } catch {
      // Fall back to generic status error message
    }
    throw new ApiError(errorMessage, response.status);
  }

  const json: unknown = await response.json();
  return schema.parse(json);
}

export function fetchProducts(
  params: Partial<ProductQueryParams> = {},
  signal?: AbortSignal,
): Promise<ProductsResponse> {
  const queryString = buildProductsQueryString(params);
  const url = queryString ? `/api/products?${queryString}` : "/api/products";
  return fetchJson(url, productsResponseSchema, signal);
}

export function fetchProduct(
  id: number,
  signal?: AbortSignal,
): Promise<ProductDetail> {
  return fetchJson(`/api/products/${id}`, productDetailSchema, signal);
}

export function fetchTaxonomy(signal?: AbortSignal): Promise<TaxonomyResponse> {
  return fetchJson("/api/taxonomy", taxonomyResponseSchema, signal);
}

export function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return fetchJson("/api/health", healthResponseSchema, signal);
}

export async function submitOrder(
  payload: CreateOrderRequest,
): Promise<OrderConfirmation> {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const errorBody = (await response.json()) as { error?: unknown };
      if (typeof errorBody.error === "string" && errorBody.error.length > 0) {
        errorMessage = errorBody.error;
      }
    } catch {
      // Fall back to generic status error message
    }
    throw new ApiError(errorMessage, response.status);
  }

  const json: unknown = await response.json();
  return orderConfirmationSchema.parse(json);
}
