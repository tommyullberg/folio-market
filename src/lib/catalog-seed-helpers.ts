import { clamp, deterministicHash, seededUnitFloat } from "@/lib/format";

export interface RawStyleRow {
  id: number;
  gender: string;
  masterCategory: string;
  subCategory: string;
  articleType: string;
  baseColour: string;
  season: string;
  year: number;
  usage: string;
  productDisplayName: string;
}

const KNOWN_MULTI_WORD_BRANDS: readonly string[] = [
  "United Colors of Benetton",
  "Flying Machine",
  "Peter England",
  "Louis Philippe",
  "Allen Solly",
  "Van Heusen",
  "Jack & Jones",
  "Tommy Hilfiger",
  "Calvin Klein",
  "Ralph Lauren",
  "Marks & Spencer",
  "New Balance",
  "Under Armour",
  "The North Face",
  "U.S. Polo Assn.",
  "US Polo Assn",
  "John Players",
  "Indian Terrain",
  "Ed Hardy",
  "Red Tape",
  "Lotto Sport",
  "Gas Jeans",
  "Lee Cooper",
  "Timberland",
  "French Connection",
  "Banana Republic",
  "Kenneth Cole",
  "Steve Madden",
  "Michael Kors",
  "Daniel Klein",
  "G-Shock",
  "Casio",
  "Fossil",
  "Titan",
  "Timex",
  "Seiko",
  "Oakley",
  "Ray-Ban",
  "Salomon",
  "Converse",
  "Reebok",
  "Adidas",
  "Puma",
  "Nike",
  "Asics",
  "Vans",
  "Fila",
  "Skechers",
  "Crocs",
  "Clarks",
  "Woodland",
  "Wrangler",
  "Levi's",
  "Levis",
  "Pepe Jeans",
  "Spykar",
  "Diesel",
  "Gant",
  "Lacoste",
  "Nautica",
  "Arrow",
  "Esprit",
  "Mango",
  "Zara",
  "Vero Moda",
  "Only",
  "Forever 21",
  "H&M",
  "Biba",
  "Fabindia",
  "W",
  "Global Desi",
  "Catwalk",
  "Inc 5",
  "Baggit",
  "Lavie",
  "Wildcraft",
  "Skybags",
  "American Tourister",
  "Samsonite",
];

const CURATED_BASE_PRICES_CENTS: Record<string, [number, number]> = {
  Footwear: [6800, 22000],
  Apparel: [3200, 18500],
  Accessories: [2400, 16500],
  "Sporting Goods": [3800, 19500],
  "Personal Care": [1800, 7800],
};

export function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  fields.push(current.trim());
  return fields;
}

export function normalizeMyntraUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) {
    return null;
  }

  const httpsUrl = trimmed.replace(/^http:\/\//i, "https://");
  if (!httpsUrl.startsWith("https://assets.myntassets.com/")) {
    return null;
  }

  return httpsUrl;
}

export function normalizeGender(rawGender: string): "Men" | "Women" | "Unisex" {
  const normalized = rawGender.trim().toLowerCase();
  if (normalized === "men" || normalized === "boys") {
    return "Men";
  }
  if (normalized === "women" || normalized === "girls") {
    return "Women";
  }
  return "Unisex";
}

export function extractBrand(productDisplayName: string): string {
  const cleaned = productDisplayName.trim();
  const lower = cleaned.toLowerCase();

  for (const brand of KNOWN_MULTI_WORD_BRANDS) {
    const candidate = brand.toLowerCase();
    if (lower === candidate || lower.startsWith(`${candidate} `)) {
      return brand === "Levis" ? "Levi's" : brand;
    }
  }

  const firstToken = cleaned.split(/\s+/)[0] ?? "Folio";
  const sanitized = firstToken.replace(/[^a-zA-Z0-9&'.-]/g, "");
  return sanitized.length >= 2 ? sanitized : "Folio";
}

export function deriveSizes(
  masterCategory: string,
  subCategory: string,
  articleType: string,
  gender: "Men" | "Women" | "Unisex",
): string[] {
  const category = masterCategory.toLowerCase();
  const sub = subCategory.toLowerCase();
  const type = articleType.toLowerCase();

  if (category === "footwear" || sub.includes("shoe") || type.includes("shoe")) {
    if (gender === "Women") {
      return ["36", "37", "38", "39", "40", "41"];
    }
    return ["39", "40", "41", "42", "43", "44", "45"];
  }

  if (category === "apparel") {
    if (type.includes("jeans") || type.includes("trousers")) {
      return ["28", "30", "32", "34", "36"];
    }
    return ["XS", "S", "M", "L", "XL"];
  }

  return ["OS"];
}

export interface DerivedPricing {
  priceCents: number;
  originalPriceCents: number | null;
  discountPercent: number;
}

export function derivePricing(
  productId: number,
  masterCategory: string,
  articleType: string,
): DerivedPricing {
  const [minCents, maxCents] =
    CURATED_BASE_PRICES_CENTS[masterCategory] ?? [3500, 14000];
  const typeBoost =
    articleType.toLowerCase().includes("jacket") ||
    articleType.toLowerCase().includes("watch") ||
    articleType.toLowerCase().includes("boot")
      ? 1.25
      : 1;

  const unit = seededUnitFloat(`price:${productId}`);
  const rawBase = Math.round((minCents + unit * (maxCents - minCents)) * typeBoost);
  const roundedBase = Math.max(1500, Math.round(rawBase / 500) * 500);

  const saleRoll = seededUnitFloat(`sale:${productId}`);
  if (saleRoll < 0.28) {
    const discountOptions = [10, 15, 20, 25, 30] as const;
    const discountIndex = deterministicHash(`disc:${productId}`) % discountOptions.length;
    const discountPercent = discountOptions[discountIndex] ?? 15;
    const salePrice = Math.round((roundedBase * (100 - discountPercent)) / 100 / 100) * 100;
    return {
      priceCents: Math.max(1200, salePrice),
      originalPriceCents: roundedBase,
      discountPercent,
    };
  }

  return {
    priceCents: roundedBase,
    originalPriceCents: null,
    discountPercent: 0,
  };
}

export function deriveRatingAndStock(productId: number): {
  rating: number;
  reviewCount: number;
  stockCount: number;
} {
  const ratingRoll = seededUnitFloat(`rating:${productId}`);
  const rating = Number(clamp(3.9 + ratingRoll * 1.1, 3.9, 5.0).toFixed(1));
  const reviewCount = 12 + (deterministicHash(`reviews:${productId}`) % 220);

  const stockRoll = seededUnitFloat(`stock:${productId}`);
  const stockCount =
    stockRoll < 0.04 ? 0 : 4 + (deterministicHash(`qty:${productId}`) % 38);

  return { rating, reviewCount, stockCount };
}

export function deriveDescription(row: RawStyleRow, brand: string): string {
  const colour = row.baseColour.toLowerCase();
  const type = row.articleType.toLowerCase();
  const usage = row.usage.toLowerCase();
  const season = row.season.toLowerCase();

  return `Curated by ${brand}, this ${colour} ${type} is designed for ${usage} wear across ${season} conditions. Finished with clean architectural lines, balanced proportions, and durable everyday construction.`;
}

export function deriveMaterials(masterCategory: string, articleType: string): string {
  const type = articleType.toLowerCase();
  if (masterCategory === "Footwear" || type.includes("shoe")) {
    return "Engineered breathable mesh upper, responsive dual-density EVA midsole, and high-traction rubber outsole.";
  }
  if (type.includes("jacket") || type.includes("coat")) {
    return "Weather-resistant 3-layer recycled nylon shell with taped seams and brushed tricot interior lining.";
  }
  if (type.includes("watch")) {
    return "Brushed 316L stainless steel case, hardened mineral crystal glass, and water-resistant sealed crown.";
  }
  if (masterCategory === "Accessories") {
    return "Heavyweight organic cotton canvas and vegetable-tanned trim with matte anodized hardware.";
  }
  if (masterCategory === "Personal Care") {
    return "Dermatologically tested botanical formulation, paraben-free and packaged in recyclable glass.";
  }
  return "100% combed organic cotton (240 GSM) with reinforced double-needle stitching and pre-washed soft handfeel.";
}
