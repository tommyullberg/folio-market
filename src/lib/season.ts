export type EditorialSeason = "spring" | "summer" | "fall" | "winter";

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

export function getCurrentSeasonalEditorial(
  date: Date = new Date(),
): SeasonalEditorialConfig {
  const month = date.getMonth() + 1;
  const shortYear = String(date.getFullYear()).slice(-2);

  if (month >= 3 && month <= 5) {
    return {
      season: "spring",
      eyebrow: `SS${shortYear} / Spring Edit`,
      headline: "THE SPRING / TRANSITIONAL COLLECTION",
      description:
        "Lightweight outerwear, breathable trainers, and refined everyday layers built for shifting Nordic weather.",
      ctaLabel: "Shop Spring Edit",
      ctaHref: "/search?season=spring",
      seasonQuery: "spring,summer",
      heroTypes: "jackets,shirts,casual-shoes,sports-shoes,backpacks,watches",
      trendingTypes:
        "jackets,shirts,tshirts,jeans,casual-shoes,sports-shoes,backpacks,watches,sunglasses",
    };
  }

  if (month >= 6 && month <= 8) {
    return {
      season: "summer",
      eyebrow: `SS${shortYear} / Summer Edit`,
      headline: "THE SUMMER / ESSENTIAL COLLECTION",
      description:
        "Breathable cottons, lightweight footwear, and minimal accessories designed for warm, effortless days.",
      ctaLabel: "Shop Summer Edit",
      ctaHref: "/search?season=summer",
      seasonQuery: "summer,spring",
      heroTypes: "tshirts,shirts,sunglasses,casual-shoes,sports-shoes,watches",
      trendingTypes:
        "tshirts,shirts,shorts,dresses,casual-shoes,sports-shoes,sunglasses,watches,handbags",
    };
  }

  if (month >= 9 && month <= 11) {
    return {
      season: "fall",
      eyebrow: `AW${shortYear} / Autumn Edit`,
      headline: "THE AUTUMN / WINTER COLLECTION",
      description:
        "Functional outerwear, performance footwear, and refined essentials tailored for unpredictable seasons.",
      ctaLabel: "Shop Autumn Edit",
      ctaHref: "/search?season=fall",
      seasonQuery: "fall,winter",
      heroTypes: "jackets,sweatshirts,sweaters,casual-shoes,sports-shoes,backpacks,watches",
      trendingTypes:
        "jackets,sweatshirts,sweaters,jeans,trousers,casual-shoes,sports-shoes,backpacks,watches,scarves",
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
    heroTypes: "jackets,sweaters,sweatshirts,casual-shoes,backpacks,watches,scarves",
    trendingTypes:
      "jackets,sweaters,sweatshirts,jeans,trousers,casual-shoes,sports-shoes,backpacks,watches,scarves",
  };
}
