import { z } from "zod";

export const PRODUCT_SORT_VALUES = [
  "featured",
  "newest",
  "price-asc",
  "price-desc",
  "rating-desc",
  "discount-desc",
] as const;

export const PRODUCT_VIEW_VALUES = ["grid", "list"] as const;

export type ProductSort = (typeof PRODUCT_SORT_VALUES)[number];
export type ProductView = (typeof PRODUCT_VIEW_VALUES)[number];

const booleanParamSchema = z
  .union([z.boolean(), z.string()])
  .optional()
  .transform((value) => {
    if (typeof value === "boolean") {
      return value;
    }
    if (typeof value === "string") {
      const normalized = value.trim().toLowerCase();
      if (normalized === "true" || normalized === "1") {
        return true;
      }
      if (normalized === "false" || normalized === "0") {
        return false;
      }
    }
    return undefined;
  });

const optionalTrimmedString = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : undefined))
  .optional();

const optionalNumberParam = z
  .union([z.number(), z.string()])
  .optional()
  .transform((value) => {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === "string" && value.trim().length > 0) {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : undefined;
    }
    return undefined;
  });

export const productQuerySchema = z.object({
  q: optionalTrimmedString,
  gender: optionalTrimmedString,
  category: optionalTrimmedString,
  type: optionalTrimmedString,
  brand: optionalTrimmedString,
  color: optionalTrimmedString,
  season: optionalTrimmedString,
  usage: optionalTrimmedString,
  size: optionalTrimmedString,
  minPrice: optionalNumberParam.pipe(z.number().min(0).max(10000).optional()),
  maxPrice: optionalNumberParam.pipe(z.number().min(0).max(10000).optional()),
  minRating: optionalNumberParam.pipe(z.number().min(0).max(5).optional()),
  inStock: booleanParamSchema,
  onSale: booleanParamSchema,
  featured: booleanParamSchema,
  newArrival: booleanParamSchema,
  sort: z.enum(PRODUCT_SORT_VALUES).catch("featured"),
  page: optionalNumberParam.pipe(z.number().int().min(1).max(500).default(1)),
  limit: optionalNumberParam.pipe(z.number().int().min(1).max(60).default(24)),
  view: z.enum(PRODUCT_VIEW_VALUES).catch("grid"),
});

export type ProductQueryParams = z.infer<typeof productQuerySchema>;

export const productSummarySchema = z.object({
  id: z.number().int().positive(),
  slug: z.string(),
  title: z.string(),
  brand: z.string(),
  brandSlug: z.string(),
  gender: z.string(),
  genderSlug: z.string(),
  masterCategory: z.string(),
  masterCategorySlug: z.string(),
  subCategory: z.string(),
  subCategorySlug: z.string(),
  articleType: z.string(),
  articleTypeSlug: z.string(),
  baseColour: z.string(),
  baseColourSlug: z.string(),
  season: z.string(),
  seasonSlug: z.string(),
  year: z.number().int(),
  usage: z.string(),
  usageSlug: z.string(),
  priceCents: z.number().int().nonnegative(),
  originalPriceCents: z.number().int().nonnegative().nullable(),
  discountPercent: z.number().int().min(0).max(95),
  rating: z.number().min(0).max(5),
  reviewCount: z.number().int().nonnegative(),
  stockCount: z.number().int().nonnegative(),
  sizes: z.array(z.string()),
  imageUrl: z.string().url(),
  isFeatured: z.boolean(),
  isNewArrival: z.boolean(),
});

export type ProductSummary = z.infer<typeof productSummarySchema>;

export const productReviewSchema = z.object({
  id: z.number().int().positive(),
  productId: z.number().int().positive(),
  authorName: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  comment: z.string(),
  verifiedPurchase: z.boolean(),
  createdAt: z.string(),
});

export type ProductReview = z.infer<typeof productReviewSchema>;

export const productDetailSchema = productSummarySchema.extend({
  description: z.string(),
  materials: z.string(),
  reviews: z.array(productReviewSchema),
  relatedProducts: z.array(productSummarySchema),
});

export type ProductDetail = z.infer<typeof productDetailSchema>;

export const facetOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
  count: z.number().int().nonnegative(),
});

export type FacetOption = z.infer<typeof facetOptionSchema>;

export const catalogFacetsSchema = z.object({
  genders: z.array(facetOptionSchema),
  categories: z.array(facetOptionSchema),
  types: z.array(facetOptionSchema),
  brands: z.array(facetOptionSchema),
  colors: z.array(facetOptionSchema),
  seasons: z.array(facetOptionSchema),
  usages: z.array(facetOptionSchema),
  sizes: z.array(facetOptionSchema),
  priceRange: z.object({
    minCents: z.number().int().nonnegative(),
    maxCents: z.number().int().nonnegative(),
  }),
});

export type CatalogFacets = z.infer<typeof catalogFacetsSchema>;

export const productsResponseSchema = z.object({
  items: z.array(productSummarySchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
  facets: catalogFacetsSchema,
});

export type ProductsResponse = z.infer<typeof productsResponseSchema>;

export const taxonomyTypeNodeSchema = z.object({
  slug: z.string(),
  label: z.string(),
  count: z.number().int().nonnegative(),
});

export const taxonomyCategoryNodeSchema = z.object({
  slug: z.string(),
  label: z.string(),
  count: z.number().int().nonnegative(),
  types: z.array(taxonomyTypeNodeSchema),
});

export const taxonomyDepartmentNodeSchema = z.object({
  slug: z.string(),
  label: z.string(),
  count: z.number().int().nonnegative(),
  categories: z.array(taxonomyCategoryNodeSchema),
});

export const taxonomyResponseSchema = z.object({
  totalProducts: z.number().int().nonnegative(),
  departments: z.array(taxonomyDepartmentNodeSchema),
});

export type TaxonomyResponse = z.infer<typeof taxonomyResponseSchema>;

export const healthResponseSchema = z.object({
  status: z.enum(["ok", "error"]),
  database: z.enum(["connected", "disconnected"]),
  productCount: z.number().int().nonnegative(),
  timestamp: z.string(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
