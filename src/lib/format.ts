export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parsePositiveInt(
  value: string | number | null | undefined,
  fallback: number,
): number {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : fallback;
  }

  if (typeof value !== "string") {
    return fallback;
  }

  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) {
    return fallback;
  }

  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function parseNonNegativeInt(
  value: string | number | null | undefined,
  fallback: number,
): number {
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 0 ? value : fallback;
  }

  if (typeof value !== "string") {
    return fallback;
  }

  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) {
    return fallback;
  }

  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPriceCents(cents: number): string {
  return usdFormatter.format(cents / 100);
}

export function deterministicHash(seed: string): number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function seededUnitFloat(seed: string): number {
  return deterministicHash(seed) / 4294967296;
}

export function pickRandomSubset<T>(
  items: readonly T[],
  count: number,
  random: () => number = Math.random,
): T[] {
  if (count <= 0 || items.length === 0) {
    return [];
  }

  const copy = [...items];
  const limit = Math.min(count, copy.length);

  for (let index = 0; index < limit; index += 1) {
    const swapIndex = index + Math.floor(random() * (copy.length - index));
    const current = copy[index];
    const target = copy[swapIndex];
    if (current !== undefined && target !== undefined) {
      copy[index] = target;
      copy[swapIndex] = current;
    }
  }

  return copy.slice(0, limit);
}
