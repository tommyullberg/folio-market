import type { FeaturedDepartmentItem } from "@/components/home/department-grid";
import { HomeView } from "@/components/home/home-view";
import { queryProducts } from "@/lib/catalog-queries";
import { pickRandomSubset } from "@/lib/format";
import { productQuerySchema } from "@/lib/schemas/catalog";
import {
  getCurrentSeasonalEditorial,
  getSeasonalEditorialBySeason,
  parseEditorialSeason,
} from "@/lib/season";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ season?: string | string[] }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const rawSeason = Array.isArray(resolvedSearchParams.season)
    ? resolvedSearchParams.season[0]
    : resolvedSearchParams.season;
  const overrideSeason = parseEditorialSeason(rawSeason);
  const editorial = overrideSeason
    ? getSeasonalEditorialBySeason(overrideSeason)
    : getCurrentSeasonalEditorial();

  const [
    allProductsResult,
    womenHeroPool,
    menHeroPool,
    seasonalTrendingPool,
    onSalePool,
    apparelCountResult,
    apparelPreviewPool,
    footwearCountResult,
    footwearPreviewPool,
    sportsCountResult,
    sportsPreviewPool,
    accessoriesCountResult,
    accessoriesPreviewPool,
  ] = await Promise.all([
    queryProducts(productQuerySchema.parse({ limit: 1 })),
    queryProducts(
      productQuerySchema.parse({
        gender: "women",
        season: editorial.seasonQuery,
        type: editorial.heroTypes,
        inStock: true,
        limit: 24,
        sort: "rating-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        gender: "men",
        season: editorial.seasonQuery,
        type: editorial.heroTypes,
        inStock: true,
        limit: 16,
        sort: "rating-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        season: editorial.seasonQuery,
        type: editorial.trendingTypes,
        inStock: true,
        limit: 28,
        sort: "featured",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        season: editorial.seasonQuery,
        type: editorial.trendingTypes,
        onSale: true,
        inStock: true,
        limit: 24,
        sort: "discount-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "apparel",
        limit: 1,
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "apparel",
        type: "jackets,sweaters,sweatshirts,shirts",
        inStock: true,
        limit: 8,
        sort: "rating-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "footwear",
        limit: 1,
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "footwear",
        type: "casual-shoes,sports-shoes,formal-shoes",
        inStock: true,
        limit: 8,
        sort: "rating-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        usage: "sports",
        limit: 1,
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        usage: "sports",
        type: "sports-shoes,track-pants,tshirts,sweatshirts",
        inStock: true,
        limit: 8,
        sort: "rating-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "accessories",
        limit: 1,
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "accessories",
        type: "watches,backpacks,handbags,sunglasses",
        inStock: true,
        limit: 8,
        sort: "rating-desc",
      }),
    ),
  ]);

  const womenHeroPicks = pickRandomSubset(womenHeroPool.items, 3);
  const menHeroPicks = pickRandomSubset(menHeroPool.items, 1);
  const combinedHero = [...womenHeroPicks, ...menHeroPicks];
  const showcaseProducts = pickRandomSubset(
    combinedHero.length > 0 ? combinedHero : seasonalTrendingPool.items,
    4,
  );
  const heroIds = new Set(showcaseProducts.map((item) => item.id));

  const trendingCandidates = seasonalTrendingPool.items.filter(
    (item) => !heroIds.has(item.id),
  );
  const trendingProducts = pickRandomSubset(trendingCandidates, 8);
  const usedIds = new Set([
    ...heroIds,
    ...trendingProducts.map((item) => item.id),
  ]);

  const onSaleCandidates = onSalePool.items.filter(
    (item) => !usedIds.has(item.id),
  );
  const onSaleProducts = pickRandomSubset(
    onSaleCandidates.length >= 8 ? onSaleCandidates : onSalePool.items,
    8,
  );

  const departments: FeaturedDepartmentItem[] = [
    {
      indexLabel: "01",
      title: "APPAREL",
      href: "/search?category=apparel",
      count: apparelCountResult.total,
      imageUrl: pickRandomSubset(apparelPreviewPool.items, 1)[0]?.imageUrl ?? null,
    },
    {
      indexLabel: "02",
      title: "FOOTWEAR",
      href: "/search?category=footwear",
      count: footwearCountResult.total,
      imageUrl: pickRandomSubset(footwearPreviewPool.items, 1)[0]?.imageUrl ?? null,
    },
    {
      indexLabel: "03",
      title: "SPORTSWEAR",
      href: "/search?usage=sports",
      count: sportsCountResult.total,
      imageUrl: pickRandomSubset(sportsPreviewPool.items, 1)[0]?.imageUrl ?? null,
    },
    {
      indexLabel: "04",
      title: "ACCESSORIES",
      href: "/search?category=accessories",
      count: accessoriesCountResult.total,
      imageUrl: pickRandomSubset(accessoriesPreviewPool.items, 1)[0]?.imageUrl ?? null,
    },
  ];

  return (
    <HomeView
      editorial={editorial}
      totalProducts={allProductsResult.total}
      showcaseProducts={showcaseProducts}
      departments={departments}
      trendingProducts={trendingProducts}
      onSaleProducts={onSaleProducts}
      brands={seasonalTrendingPool.facets.brands}
    />
  );
}
