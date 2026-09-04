import type { TaxonomyResponse } from "@/lib/schemas/catalog";

export interface SearchIncludeToken {
  raw: string;
  value: string;
  kind: "phrase" | "wildcard" | "word";
}

export interface ParsedSearchQuery {
  normalized: string;
  include: SearchIncludeToken[];
  exclude: string[];
}

const TOKEN_PATTERN = /(-?"[^"]+"|\S+)/g;

export function parseSearchQuery(input: string): ParsedSearchQuery {
  const normalized = input.trim();
  if (!normalized) {
    return { normalized: "", include: [], exclude: [] };
  }

  const include: SearchIncludeToken[] = [];
  const exclude: string[] = [];
  const matches = normalized.match(TOKEN_PATTERN) ?? [];

  for (const rawToken of matches) {
    if (rawToken.startsWith("-") && rawToken.length > 1) {
      const stripped = rawToken.slice(1).replace(/^"|"$/g, "").trim();
      if (stripped.length > 0) {
        exclude.push(stripped);
      }
      continue;
    }

    if (rawToken.startsWith('"') && rawToken.endsWith('"') && rawToken.length > 2) {
      const phrase = rawToken.slice(1, -1).trim();
      if (phrase.length > 0) {
        include.push({ raw: rawToken, value: phrase, kind: "phrase" });
      }
      continue;
    }

    if (rawToken.includes("*")) {
      const cleaned = rawToken.replace(/\*+/g, "*").trim();
      if (cleaned !== "*" && cleaned.length > 0) {
        include.push({ raw: rawToken, value: cleaned, kind: "wildcard" });
      }
      continue;
    }

    const word = rawToken.trim();
    if (word.length > 0) {
      include.push({ raw: rawToken, value: word, kind: "word" });
    }
  }

  return { normalized, include, exclude };
}

export function escapePostgresRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function escapeLikePattern(value: string): string {
  return value.replace(/[%_\\]/g, "\\$&");
}

export interface TaxonomySuggestion {
  label: string;
  href: string;
  count: number;
  score: number;
}

export function findTaxonomySuggestions(
  query: string,
  taxonomy: TaxonomyResponse,
  maxResults: number = 4,
): TaxonomySuggestion[] {
  const cleaned = query
    .trim()
    .toLowerCase()
    .replace(/["*]/g, "")
    .replace(/(^|\s)-\S+/g, "")
    .trim();

  if (cleaned.length < 2) {
    return [];
  }

  const suggestions: TaxonomySuggestion[] = [];

  for (const dept of taxonomy.departments) {
    for (const cat of dept.categories) {
      const catLower = cat.label.toLowerCase();
      if (catLower === cleaned || catLower.startsWith(cleaned)) {
        suggestions.push({
          label: `${dept.label} / ${cat.label}`,
          href: `/shop/${dept.slug}/${cat.slug}`,
          count: cat.count,
          score: catLower === cleaned ? 90 : 50,
        });
      }

      for (const type of cat.types) {
        const typeLower = type.label.toLowerCase();
        const exactMatch =
          typeLower === cleaned ||
          typeLower === `${cleaned}s` ||
          `${typeLower}s` === cleaned;
        const wordMatch = typeLower
          .split(/\s+/)
          .some((word) => word === cleaned || word.startsWith(cleaned));

        if (exactMatch || wordMatch) {
          suggestions.push({
            label: `${dept.label} / ${type.label}`,
            href: `/shop/${dept.slug}/${cat.slug}/${type.slug}`,
            count: type.count,
            score: exactMatch ? 120 : 70,
          });
        }
      }
    }
  }

  return suggestions
    .sort((a, b) => b.score - a.score || b.count - a.count)
    .slice(0, maxResults);
}
