import "dotenv/config";
import { readFileSync } from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { getDb, getPool } from "@/db";
import { productReviews, products } from "@/db/schema";
import type { NewProductReviewRow, NewProductRow } from "@/db/schema";
import {
  deriveDescription,
  deriveMaterials,
  derivePricing,
  deriveRatingAndStock,
  deriveSizes,
  extractBrand,
  normalizeGender,
  normalizeMyntraUrl,
  parseCsvLine,
} from "@/lib/catalog-seed-helpers";
import type { RawStyleRow } from "@/lib/catalog-seed-helpers";
import { deterministicHash, parsePositiveInt, slugify } from "@/lib/format";

const TARGET_PRODUCT_COUNT = 2840;
const BATCH_SIZE = 250;

const ALLOWED_MASTER_CATEGORIES = new Set([
  "Apparel",
  "Footwear",
  "Accessories",
  "Sporting Goods",
  "Personal Care",
]);

const FEMALE_REVIEW_AUTHORS: readonly string[] = [
  "Elena Lindqvist",
  "Maja Bergstrom",
  "Astrid Nyman",
  "Freja Lind",
  "Nora Engstrom",
  "Clara Holmberg",
  "Linnea Forsberg",
  "Sofia Ekstrom",
];

const MALE_REVIEW_AUTHORS: readonly string[] = [
  "Henrik Holm",
  "Lukas Ek",
  "Oskar Soderberg",
  "Viktor Sandberg",
  "Emil Norberg",
  "Johan Lindholm",
  "Filip Berg",
  "Marcus Wallin",
];

const UNISEX_REVIEW_AUTHORS: readonly string[] = [
  ...FEMALE_REVIEW_AUTHORS,
  ...MALE_REVIEW_AUTHORS,
];

const REVIEW_TEMPLATES: readonly { title: string; comment: string; rating: number }[] = [
  {
    title: "Clean fit and great finish",
    comment:
      "True to size with a sharp Scandinavian silhouette. The fabric weight feels substantial right out of the box.",
    rating: 5,
  },
  {
    title: "Reliable everyday essential",
    comment:
      "Worn this several times a week since delivery. Holds its shape well and pairs effortlessly with neutral layers.",
    rating: 5,
  },
  {
    title: "Solid quality for the price",
    comment:
      "Comfortable and well constructed. Color matches the studio photography closely.",
    rating: 4,
  },
  {
    title: "Thoughtful details",
    comment:
      "Stitching and hardware feel noticeably better than standard retail alternatives. Fast shipping as well.",
    rating: 5,
  },
];

function loadImageMap(imagesCsvPath: string): Map<number, string> {
  const content = readFileSync(imagesCsvPath, "utf8");
  const lines = content.split(/\r?\n/);
  const imageMap = new Map<number, string>();

  for (let index = 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line) {
      continue;
    }

    const [filename, link] = parseCsvLine(line);
    if (!filename || !link) {
      continue;
    }

    const idString = filename.replace(/\.jpg$/i, "");
    const id = parsePositiveInt(idString, -1);
    const normalizedUrl = normalizeMyntraUrl(link);
    if (id > 0 && normalizedUrl) {
      imageMap.set(id, normalizedUrl);
    }
  }

  return imageMap;
}

function loadStyleRows(stylesCsvPath: string, imageMap: Map<number, string>): RawStyleRow[] {
  const content = readFileSync(stylesCsvPath, "utf8");
  const lines = content.split(/\r?\n/);
  const rows: RawStyleRow[] = [];

  for (let index = 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line) {
      continue;
    }

    const columns = parseCsvLine(line);
    if (columns.length < 10) {
      continue;
    }

    const id = parsePositiveInt(columns[0], -1);
    if (id <= 0 || !imageMap.has(id)) {
      continue;
    }

    const gender = columns[1] ?? "";
    const masterCategory = columns[2] ?? "";
    const subCategory = columns[3] ?? "";
    const articleType = columns[4] ?? "";
    const baseColour = columns[5] ?? "";
    const season = columns[6] ?? "";
    const year = parsePositiveInt(columns[7], 2016);
    const usage = columns[8] ?? "";
    const productDisplayName = columns.slice(9).join(", ").trim();

    if (
      !ALLOWED_MASTER_CATEGORIES.has(masterCategory) ||
      !subCategory ||
      !articleType ||
      !baseColour ||
      !season ||
      !usage ||
      productDisplayName.length < 4
    ) {
      continue;
    }

    rows.push({
      id,
      gender,
      masterCategory,
      subCategory,
      articleType,
      baseColour,
      season,
      year,
      usage,
      productDisplayName,
    });
  }

  return rows;
}

function curateBalancedProducts(rows: RawStyleRow[], targetCount: number): RawStyleRow[] {
  const buckets = new Map<string, RawStyleRow[]>();

  for (const row of rows) {
    const normalizedGender = normalizeGender(row.gender);
    const key = `${normalizedGender}::${row.masterCategory}::${row.articleType}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.push(row);
    } else {
      buckets.set(key, [row]);
    }
  }

  for (const bucketRows of buckets.values()) {
    bucketRows.sort((a, b) => deterministicHash(`pick:${a.id}`) - deterministicHash(`pick:${b.id}`));
  }

  const bucketKeys = Array.from(buckets.keys()).sort();
  const selected: RawStyleRow[] = [];
  let cursor = 0;

  while (selected.length < targetCount) {
    let addedInPass = false;

    for (const key of bucketKeys) {
      if (selected.length >= targetCount) {
        break;
      }
      const bucket = buckets.get(key);
      const candidate = bucket?.[cursor];
      if (candidate) {
        selected.push(candidate);
        addedInPass = true;
      }
    }

    if (!addedInPass) {
      break;
    }

    cursor += 1;
  }

  return selected;
}

function toProductRows(
  selectedRows: RawStyleRow[],
  imageMap: Map<number, string>,
): NewProductRow[] {
  return selectedRows.map((row, index) => {
    const brand = extractBrand(row.productDisplayName);
    const gender = normalizeGender(row.gender);
    const pricing = derivePricing(row.id, row.masterCategory, row.articleType);
    const { rating, reviewCount, stockCount } = deriveRatingAndStock(row.id);
    const sizes = deriveSizes(row.masterCategory, row.subCategory, row.articleType, gender);
    const imageUrl = imageMap.get(row.id) ?? "";
    const baseSlug = slugify(row.productDisplayName) || `product-${row.id}`;

    return {
      id: row.id,
      slug: `${baseSlug}-${row.id}`,
      title: row.productDisplayName,
      brand,
      brandSlug: slugify(brand) || "folio",
      gender,
      genderSlug: slugify(gender),
      masterCategory: row.masterCategory,
      masterCategorySlug: slugify(row.masterCategory),
      subCategory: row.subCategory,
      subCategorySlug: slugify(row.subCategory),
      articleType: row.articleType,
      articleTypeSlug: slugify(row.articleType),
      baseColour: row.baseColour,
      baseColourSlug: slugify(row.baseColour),
      season: row.season,
      seasonSlug: slugify(row.season),
      year: row.year,
      usage: row.usage,
      usageSlug: slugify(row.usage),
      priceCents: pricing.priceCents,
      originalPriceCents: pricing.originalPriceCents,
      discountPercent: pricing.discountPercent,
      rating,
      reviewCount,
      stockCount,
      sizes,
      imageUrl,
      description: deriveDescription(row, brand),
      materials: deriveMaterials(row.masterCategory, row.articleType),
      isFeatured: index < 48 || deterministicHash(`feat:${row.id}`) % 25 === 0,
      isNewArrival: deterministicHash(`new:${row.id}`) % 7 === 0,
    };
  });
}

function buildSeedReviews(productList: NewProductRow[]): NewProductReviewRow[] {
  const reviews: NewProductReviewRow[] = [];
  const nowMs = Date.now();
  const dayMs = 86_400_000;

  for (const product of productList) {
    const authorPool =
      product.gender === "Women"
        ? FEMALE_REVIEW_AUTHORS
        : product.gender === "Men"
          ? MALE_REVIEW_AUTHORS
          : UNISEX_REVIEW_AUTHORS;
    const count = 2 + (deterministicHash(`revcount:${product.id}`) % 2);
    for (let index = 0; index < count; index += 1) {
      const authorIndex =
        deterministicHash(`author:${product.id}:${index}`) % authorPool.length;
      const templateIndex =
        deterministicHash(`tpl:${product.id}:${index}`) % REVIEW_TEMPLATES.length;
      const authorName = authorPool[authorIndex] ?? authorPool[0] ?? "Elena Lindqvist";
      const template = REVIEW_TEMPLATES[templateIndex] ?? REVIEW_TEMPLATES[0];
      const daysAgo = 12 + (deterministicHash(`revdate:${product.id}:${index}`) % 64);
      const hoursOffset = deterministicHash(`revhour:${product.id}:${index}`) % 24;

      reviews.push({
        productId: product.id,
        authorName,
        rating: template.rating,
        title: template.title,
        comment: template.comment,
        verifiedPurchase: true,
        createdAt: new Date(nowMs - daysAgo * dayMs - hoursOffset * 3_600_000),
      });
    }
  }

  return reviews;
}

async function seedCatalog(): Promise<void> {
  const dataDir = path.resolve(process.cwd(), "data");
  const stylesCsvPath = path.join(dataDir, "styles.csv");
  const imagesCsvPath = path.join(dataDir, "images.csv");

  console.log("Loading dataset CSV files...");
  const imageMap = loadImageMap(imagesCsvPath);
  const styleRows = loadStyleRows(stylesCsvPath, imageMap);
  console.log(
    `Parsed ${imageMap.size} verified image URLs and ${styleRows.length} eligible style rows.`,
  );

  const curated = curateBalancedProducts(styleRows, TARGET_PRODUCT_COUNT);
  const productRows = toProductRows(curated, imageMap);
  const reviewRows = buildSeedReviews(productRows);

  const db = getDb();
  console.log(`Seeding ${productRows.length} products into PostgreSQL...`);

  for (let start = 0; start < productRows.length; start += BATCH_SIZE) {
    const batch = productRows.slice(start, start + BATCH_SIZE);
    await db
      .insert(products)
      .values(batch)
      .onConflictDoUpdate({
        target: products.id,
        set: {
          title: sql`excluded.title`,
          brand: sql`excluded.brand`,
          brandSlug: sql`excluded.brand_slug`,
          priceCents: sql`excluded.price_cents`,
          originalPriceCents: sql`excluded.original_price_cents`,
          discountPercent: sql`excluded.discount_percent`,
          stockCount: sql`excluded.stock_count`,
          imageUrl: sql`excluded.image_url`,
          isFeatured: sql`excluded.is_featured`,
          isNewArrival: sql`excluded.is_new_arrival`,
          updatedAt: sql`now()`,
        },
      });
  }

  console.log(`Refreshing ${reviewRows.length} product reviews...`);
  await db.delete(productReviews);
  for (let start = 0; start < reviewRows.length; start += BATCH_SIZE) {
    const batch = reviewRows.slice(start, start + BATCH_SIZE);
    await db.insert(productReviews).values(batch);
  }

  const [{ count: totalProducts } = { count: 0 }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products);
  const [{ count: totalReviews } = { count: 0 }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(productReviews);

  console.log(`Catalog seed complete: ${totalProducts} products and ${totalReviews} reviews.`);
}

seedCatalog()
  .catch((error: unknown) => {
    console.error("Failed to seed catalog:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await getPool().end();
  });
