import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsFloat,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs";
import type {
  ProductQueryParams,
  ProductSort,
  ProductView,
} from "@/lib/schemas/catalog";
import {
  PRODUCT_SORT_VALUES,
  PRODUCT_VIEW_VALUES,
} from "@/lib/schemas/catalog";

export const catalogFilterParsers = {
  q: parseAsString.withDefault(""),
  gender: parseAsString.withDefault(""),
  category: parseAsString.withDefault(""),
  type: parseAsString.withDefault(""),
  brand: parseAsArrayOf(parseAsString).withDefault([]),
  color: parseAsArrayOf(parseAsString).withDefault([]),
  season: parseAsArrayOf(parseAsString).withDefault([]),
  usage: parseAsArrayOf(parseAsString).withDefault([]),
  size: parseAsArrayOf(parseAsString).withDefault([]),
  minPrice: parseAsInteger,
  maxPrice: parseAsInteger,
  minRating: parseAsFloat,
  inStock: parseAsBoolean.withDefault(false),
  onSale: parseAsBoolean.withDefault(false),
  newArrival: parseAsBoolean.withDefault(false),
  sort: parseAsStringLiteral(PRODUCT_SORT_VALUES).withDefault("featured"),
  page: parseAsInteger.withDefault(1),
  view: parseAsStringLiteral(PRODUCT_VIEW_VALUES).withDefault("grid"),
};

export interface CatalogFilterState {
  q: string;
  gender: string;
  category: string;
  type: string;
  brand: string[];
  color: string[];
  season: string[];
  usage: string[];
  size: string[];
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  inStock: boolean;
  onSale: boolean;
  newArrival: boolean;
  sort: ProductSort;
  page: number;
  view: ProductView;
}

export const RESET_CATALOG_FILTERS = {
  brand: null,
  color: null,
  season: null,
  usage: null,
  size: null,
  minPrice: null,
  maxPrice: null,
  minRating: null,
  inStock: null,
  onSale: null,
  newArrival: null,
  page: 1,
} as const;

export function toggleArrayValue(
  current: readonly string[],
  value: string,
): string[] | null {
  const exists = current.includes(value);
  const next = exists
    ? current.filter((item) => item !== value)
    : [...current, value];
  return next.length > 0 ? next : null;
}

export function countActiveFilters(
  state: CatalogFilterState,
  includeTaxonomy: boolean = false,
): number {
  let count = 0;

  if (includeTaxonomy) {
    if (state.gender) count += 1;
    if (state.category) count += 1;
    if (state.type) count += 1;
  }

  count += state.brand.length;
  count += state.color.length;
  count += state.season.length;
  count += state.usage.length;
  count += state.size.length;

  if (state.minPrice !== null) count += 1;
  if (state.maxPrice !== null) count += 1;
  if (state.minRating !== null) count += 1;
  if (state.inStock) count += 1;
  if (state.onSale) count += 1;
  if (state.newArrival) count += 1;

  return count;
}

export function isDefaultCatalogQuery(state: CatalogFilterState): boolean {
  return (
    state.q.trim().length === 0 &&
    countActiveFilters(state, false) === 0 &&
    state.sort === "featured" &&
    state.page === 1
  );
}

export interface CatalogScopeOverrides {
  gender?: string;
  category?: string;
  type?: string;
}

export function toApiQueryParams(
  state: CatalogFilterState,
  scope: CatalogScopeOverrides = {},
  limit: number = 24,
): Partial<ProductQueryParams> {
  return {
    q: state.q.trim() || undefined,
    gender: scope.gender ?? (state.gender || undefined),
    category: scope.category ?? (state.category || undefined),
    type: scope.type ?? (state.type || undefined),
    brand: state.brand.length > 0 ? state.brand.join(",") : undefined,
    color: state.color.length > 0 ? state.color.join(",") : undefined,
    season: state.season.length > 0 ? state.season.join(",") : undefined,
    usage: state.usage.length > 0 ? state.usage.join(",") : undefined,
    size: state.size.length > 0 ? state.size.join(",") : undefined,
    minPrice: state.minPrice ?? undefined,
    maxPrice: state.maxPrice ?? undefined,
    minRating: state.minRating ?? undefined,
    inStock: state.inStock || undefined,
    onSale: state.onSale || undefined,
    newArrival: state.newArrival || undefined,
    sort: state.sort,
    page: state.page,
    limit,
    view: state.view,
  };
}
