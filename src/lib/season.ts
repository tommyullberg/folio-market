export const EDITORIAL_SEASONS = [
  "spring",
  "summer",
  "fall",
  "winter",
] as const;

export type EditorialSeason = (typeof EDITORIAL_SEASONS)[number];

export interface SeasonalEditorialConfig {
  season: EditorialSeason;
  eyebrow: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  seasonQuery: string;
  heroTypes: string;
  trendingTypes: string;
}

export function parseEditorialSeason(
  value: string | null | undefined,
): EditorialSeason | null {
  if (!value) {
    return null;
  }
  const normalized = value.trim().toLowerCase();
  if (
    normalized === "spring" ||
    normalized === "summer" ||
    normalized === "fall" ||
    normalized === "winter"
  ) {
    return normalized;
  }
  return null;
}

export function getNextEditorialSeason(
  current: EditorialSeason,
): EditorialSeason {
  const index = EDITORIAL_SEASONS.indexOf(current);
  return EDITORIAL_SEASONS[(index + 1) % EDITORIAL_SEASONS.length] ?? "winter";
}

export function getSeasonalEditorialBySeason(
  season: EditorialSeason,
  date: Date = new Date(),
): SeasonalEditorialConfig {
  const shortYear = String(date.getFullYear()).slice(-2);

  if (season === "spring") {
    return {
      season: "spring",
      eyebrow: `SS${shortYear} / Spring Edit`,
      headline: "THE SPRING / TRANSITIONAL COLLECTION",
      description:
        "Lightweight outerwear, breathable trainers, and refined everyday layers built for shifting Nordic weather.",
      ctaLabel: "Shop Spring Edit",
      ctaHref: "/search?season=spring",
      seasonQuery: "spring,summer",
      heroTypes: "dresses,tops,jackets,shirts,bra,sweatshirts,tshirts",
      trendingTypes:
        "jackets,shirts,tshirts,jeans,bra,casual-shoes,sports-shoes,backpacks,watches,sunglasses",
    };
  }

  if (season === "summer") {
    return {
      season: "summer",
      eyebrow: `SS${shortYear} / Summer Edit`,
      headline: "THE SUMMER / ESSENTIAL COLLECTION",
      description:
        "Breathable cottons, lightweight footwear, and minimal accessories designed for warm, effortless days.",
      ctaLabel: "Shop Summer Edit",
      ctaHref: "/search?season=summer",
      seasonQuery: "summer,spring",
      heroTypes: "dresses,tops,shirts,bra,tshirts,tunics,jeggings",
      trendingTypes:
        "tshirts,shirts,shorts,dresses,bra,jeggings,watches,sunglasses",
    };
  }

  if (season === "fall") {
    return {
      season: "fall",
      eyebrow: `AW${shortYear} / Autumn Edit`,
      headline: "THE AUTUMN / WINTER COLLECTION",
      description:
        "Functional outerwear, performance footwear, and refined essentials tailored for unpredictable seasons.",
      ctaLabel: "Shop Autumn Edit",
      ctaHref: "/search?season=fall",
      seasonQuery: "fall,winter",
      heroTypes: "jackets,sweaters,bra,sweatshirts,dresses,tops,shirts",
      trendingTypes:
        "jackets,sweatshirts,sweaters,jeans,bra,trousers,casual-shoes,sports-shoes,backpacks,watches,scarves",
    };
  }

  return {
    season: "winter",
    eyebrow: `AW${shortYear} / Winter Edit`,
    headline: "THE AUTUMN / WINTER COLLECTION",
    description:
      "Insulated outerwear, heavy knitwear, and weather-ready essentials curated for cold Nordic days.",
    ctaLabel: "Shop Winter Edit",
    ctaHref: "/search?season=winter",
    seasonQuery: "winter,fall",
    heroTypes: "jackets,sweaters,bra,sweatshirts,dresses,tops,shirts",
    trendingTypes:
      "jackets,sweaters,bra,sweatshirts,jeans,trousers,casual-shoes,sports-shoes,backpacks,watches,scarves",
  };
}

export function getCurrentSeasonalEditorial(
  date: Date = new Date(),
): SeasonalEditorialConfig {
  const month = date.getMonth() + 1;

  if (month >= 3 && month <= 5) {
    return getSeasonalEditorialBySeason("spring", date);
  }
  if (month >= 6 && month <= 8) {
    return getSeasonalEditorialBySeason("summer", date);
  }
  if (month >= 9 && month <= 11) {
    return getSeasonalEditorialBySeason("fall", date);
  }
  return getSeasonalEditorialBySeason("winter", date);
}
