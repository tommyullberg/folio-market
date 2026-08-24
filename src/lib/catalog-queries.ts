import { and, asc, desc, eq, gt, gte, inArray, lte, ne, or, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { productReviews, products } from "@/db/schema";
import type { ProductRow } from "@/db/schema";
import type {
  CatalogFacets,
  FacetOption,
  HealthResponse,
  ProductDetail,
  ProductQueryParams,
  ProductSort,
  ProductSummary,
  ProductsResponse,
  TaxonomyResponse,
} from "@/lib/schemas/catalog";

function splitCsvSlugs(value: string | undefined): string[] {
  if (!value) {
    return [];
  }
  return value
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0);
}

function splitCsvValues(value: string | undefined): string[] {
  if (!value) {
    return [];
  }
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

export function mapProductRowToSummary(row: ProductRow): ProductSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    brand: row.brand,
    brandSlug: row.brandSlug,
    gender: row.gender,
    genderSlug: row.genderSlug,
    masterCategory: row.masterCategory,
    masterCategorySlug: row.masterCategorySlug,
    subCategory: row.subCategory,
    subCategorySlug: row.subCategorySlug,
    articleType: row.articleType,
    articleTypeSlug: row.articleTypeSlug,
    baseColour: row.baseColour,
    baseColourSlug: row.baseColourSlug,
    season: row.season,
    seasonSlug: row.seasonSlug,
    year: row.year,
    usage: row.usage,
    usageSlug: row.usageSlug,
    priceCents: row.priceCents,
    originalPriceCents: row.originalPriceCents,
    discountPercent: row.discountPercent,
    rating: row.rating,
    reviewCount: row.reviewCount,
    stockCount: row.stockCount,
    sizes: row.sizes,
    imageUrl: row.imageUrl,
    isFeatured: row.isFeatured,
    isNewArrival: row.isNewArrival,
  };
}

function buildWhereConditions(params: ProductQueryParams): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.q) {
    const pattern = `%${params.q}%`;
    const searchCondition = or(
      sql`to_tsvector('english', ${products.title} || ' ' || ${products.brand} || ' ' || ${products.articleType} || ' ' || ${products.baseColour}) @@ websearch_to_tsquery('english', ${params.q})`,
      sql`${products.title} ILIKE ${pattern}`,
      sql`${products.brand} ILIKE ${pattern}`,
      sql`${products.articleType} ILIKE ${pattern}`,
      sql`${products.baseColour} ILIKE ${pattern}`,
    );
    if (searchCondition) {
      conditions.push(searchCondition);
    }
  }

  const genders = splitCsvSlugs(params.gender);
  if (genders.length > 0) {
    conditions.push(inArray(products.genderSlug, genders));
  }

  const categories = splitCsvSlugs(params.category);
  if (categories.length > 0) {
    conditions.push(inArray(products.masterCategorySlug, categories));
  }

  const types = splitCsvSlugs(params.type);
  if (types.length > 0) {
    conditions.push(inArray(products.articleTypeSlug, types));
  }

  const brands = splitCsvSlugs(params.brand);
  if (brands.length > 0) {
    conditions.push(inArray(products.brandSlug, brands));
  }

  const colors = splitCsvSlugs(params.color);
  if (colors.length > 0) {
    conditions.push(inArray(products.baseColourSlug, colors));
  }

  const seasons = splitCsvSlugs(params.season);
  if (seasons.length > 0) {
    conditions.push(inArray(products.seasonSlug, seasons));
  }

  const usages = splitCsvSlugs(params.usage);
  if (usages.length > 0) {
    conditions.push(inArray(products.usageSlug, usages));
  }

  const sizes = splitCsvValues(params.size);
  if (sizes.length > 0) {
    const sizeArraySql = sql`ARRAY[${sql.join(
      sizes.map((size) => sql`${size}`),
      sql`, `,
    )}]::text[]`;
    conditions.push(sql`${products.sizes} && ${sizeArraySql}`);
  }

  if (typeof params.minPrice === "number") {
    conditions.push(gte(products.priceCents, Math.round(params.minPrice * 100)));
  }

  if (typeof params.maxPrice === "number") {
    conditions.push(lte(products.priceCents, Math.round(params.maxPrice * 100)));
  }

  if (typeof params.minRating === "number") {
    conditions.push(gte(products.rating, params.minRating));
  }

  if (params.inStock) {
    conditions.push(gt(products.stockCount, 0));
  }

  if (params.onSale) {
    conditions.push(gt(products.discountPercent, 0));
  }

  if (params.featured) {
    conditions.push(eq(products.isFeatured, true));
  }

  if (params.newArrival) {
    conditions.push(eq(products.isNewArrival, true));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

function buildOrderBy(sort: ProductSort): SQL[] {
  switch (sort) {
    case "newest":
      return [desc(products.isNewArrival), desc(products.year), desc(products.id)];
    case "price-asc":
      return [asc(products.priceCents), asc(products.id)];
    case "price-desc":
      return [desc(products.priceCents), asc(products.id)];
    case "rating-desc":
      return [desc(products.rating), desc(products.reviewCount), asc(products.id)];
    case "discount-desc":
      return [desc(products.discountPercent), desc(products.rating), asc(products.id)];
    case "featured":
    default:
      return [desc(products.isFeatured), desc(products.rating), asc(products.id)];
  }
}

async function fetchFacets(whereClause: SQL | undefined): Promise<CatalogFacets> {
  const db = getDb();

  const [
    genderRows,
    categoryRows,
    typeRows,
    brandRows,
    colorRows,
    seasonRows,
    usageRows,
    sizeRows,
    priceRangeRows,
  ] = await Promise.all([
    db
      .select({
        value: products.genderSlug,
        label: products.gender,
        count: sql<number>`count(*)::int`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(products.genderSlug, products.gender)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({
        value: products.masterCategorySlug,
        label: products.masterCategory,
        count: sql<number>`count(*)::int`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(products.masterCategorySlug, products.masterCategory)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({
        value: products.articleTypeSlug,
        label: products.articleType,
        count: sql<number>`count(*)::int`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(products.articleTypeSlug, products.articleType)
      .orderBy(desc(sql`count(*)`))
      .limit(24),
    db
      .select({
        value: products.brandSlug,
        label: products.brand,
        count: sql<number>`count(*)::int`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(products.brandSlug, products.brand)
      .orderBy(desc(sql`count(*)`))
      .limit(24),
    db
      .select({
        value: products.baseColourSlug,
        label: products.baseColour,
        count: sql<number>`count(*)::int`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(products.baseColourSlug, products.baseColour)
      .orderBy(desc(sql`count(*)`))
      .limit(20),
    db
      .select({
        value: products.seasonSlug,
        label: products.season,
        count: sql<number>`count(*)::int`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(products.seasonSlug, products.season)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({
        value: products.usageSlug,
        label: products.usage,
        count: sql<number>`count(*)::int`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(products.usageSlug, products.usage)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({
        size: sql<string>`unnest(${products.sizes})`,
        count: sql<number>`count(*)::int`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(sql`1`)
      .orderBy(desc(sql`count(*)`))
      .limit(20),
    db
      .select({
        minCents: sql<number>`coalesce(min(${products.priceCents}), 0)::int`,
        maxCents: sql<number>`coalesce(max(${products.priceCents}), 0)::int`,
      })
      .from(products)
      .where(whereClause),
  ]);

  const sizes: FacetOption[] = sizeRows.map((row) => ({
    value: row.size,
    label: row.size,
    count: row.count,
  }));

  const priceRange = priceRangeRows[0] ?? { minCents: 0, maxCents: 0 };

  return {
    genders: genderRows,
    categories: categoryRows,
    types: typeRows,
    brands: brandRows,
    colors: colorRows,
    seasons: seasonRows,
    usages: usageRows,
    sizes,
    priceRange,
  };
}

export async function queryProducts(
  params: ProductQueryParams,
): Promise<ProductsResponse> {
  const db = getDb();
  const whereClause = buildWhereConditions(params);
  const offset = (params.page - 1) * params.limit;

  const [rows, countRows, facets] = await Promise.all([
    db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(...buildOrderBy(params.sort))
      .limit(params.limit)
      .offset(offset),
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(products)
      .where(whereClause),
    fetchFacets(whereClause),
  ]);

  const total = countRows[0]?.total ?? 0;
  const totalPages = total === 0 ? 0 : Math.ceil(total / params.limit);

  return {
    items: rows.map(mapProductRowToSummary),
    total,
    page: params.page,
    limit: params.limit,
    totalPages,
    facets,
  };
}

export async function getProductById(id: number): Promise<ProductDetail | null> {
  const db = getDb();
  const [product] = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!product) {
    return null;
  }

  const [reviews, relatedRows] = await Promise.all([
    db
      .select()
      .from(productReviews)
      .where(eq(productReviews.productId, product.id))
      .orderBy(desc(productReviews.createdAt), desc(productReviews.id)),
    db
      .select()
      .from(products)
      .where(
        and(
          ne(products.id, product.id),
          eq(products.genderSlug, product.genderSlug),
          eq(products.masterCategorySlug, product.masterCategorySlug),
        ),
      )
      .orderBy(
        desc(sql`case when ${products.articleTypeSlug} = ${product.articleTypeSlug} then 1 else 0 end`),
        desc(products.rating),
        asc(products.id),
      )
      .limit(4),
  ]);

  return {
    ...mapProductRowToSummary(product),
    description: product.description,
    materials: product.materials,
    reviews: reviews.map((review) => ({
      id: review.id,
      productId: review.productId,
      authorName: review.authorName,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      verifiedPurchase: review.verifiedPurchase,
      createdAt: review.createdAt.toISOString(),
    })),
    relatedProducts: relatedRows.map(mapProductRowToSummary),
  };
}

export async function getTaxonomy(): Promise<TaxonomyResponse> {
  const db = getDb();
  const rows = await db
    .select({
      genderSlug: products.genderSlug,
      gender: products.gender,
      categorySlug: products.masterCategorySlug,
      category: products.masterCategory,
      typeSlug: products.articleTypeSlug,
      type: products.articleType,
      count: sql<number>`count(*)::int`,
    })
    .from(products)
    .groupBy(
      products.genderSlug,
      products.gender,
      products.masterCategorySlug,
      products.masterCategory,
      products.articleTypeSlug,
      products.articleType,
    )
    .orderBy(desc(sql`count(*)`));

  const departmentMap = new Map<
    string,
    {
      slug: string;
      label: string;
      count: number;
      categories: Map<
        string,
        {
          slug: string;
          label: string;
          count: number;
          types: { slug: string; label: string; count: number }[];
        }
      >;
    }
  >();

  let totalProducts = 0;

  for (const row of rows) {
    totalProducts += row.count;

    let department = departmentMap.get(row.genderSlug);
    if (!department) {
      department = {
        slug: row.genderSlug,
        label: row.gender,
        count: 0,
        categories: new Map(),
      };
      departmentMap.set(row.genderSlug, department);
    }
    department.count += row.count;

    let category = department.categories.get(row.categorySlug);
    if (!category) {
      category = {
        slug: row.categorySlug,
        label: row.category,
        count: 0,
        types: [],
      };
      department.categories.set(row.categorySlug, category);
    }
    category.count += row.count;

    category.types.push({
      slug: row.typeSlug,
      label: row.type,
      count: row.count,
    });
  }

  const departments = Array.from(departmentMap.values())
    .sort((a, b) => b.count - a.count)
    .map((department) => ({
      slug: department.slug,
      label: department.label,
      count: department.count,
      categories: Array.from(department.categories.values())
        .sort((a, b) => b.count - a.count)
        .map((category) => ({
          slug: category.slug,
          label: category.label,
          count: category.count,
          types: category.types.sort((a, b) => b.count - a.count),
        })),
    }));

  return {
    totalProducts,
    departments,
  };
}

export async function getHealthStatus(): Promise<HealthResponse> {
  const db = getDb();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products);

  return {
    status: "ok",
    database: "connected",
    productCount: row?.count ?? 0,
    timestamp: new Date().toISOString(),
  };
}
