import type { ImageLoaderProps } from "next/image";

export type ImagePreset = "thumb" | "card" | "detail" | "hero";

export interface ImageDimensions {
  width: number;
  height: number;
  quality: number;
}

export const IMAGE_PRESETS: Record<ImagePreset, ImageDimensions> = {
  thumb: { width: 180, height: 240, quality: 75 },
  card: { width: 480, height: 640, quality: 82 },
  detail: { width: 900, height: 1200, quality: 88 },
  hero: { width: 1200, height: 1500, quality: 88 },
};

const MYNTRA_HOST = "assets.myntassets.com";
const EXISTING_TRANSFORM_PATTERN = /^\/h_\d+,q_\d+,w_\d+\//;

export function buildMyntraImageUrl(
  rawUrl: string,
  preset: ImagePreset = "card",
): string {
  const { width, height, quality } = IMAGE_PRESETS[preset];
  return formatMyntraResizeUrl(rawUrl, width, height, quality);
}

function formatMyntraResizeUrl(
  rawUrl: string,
  width: number,
  height: number,
  quality: number,
): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return "";
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.replace(/^http:\/\//i, "https://"));
  } catch {
    return trimmed;
  }

  if (parsed.hostname !== MYNTRA_HOST) {
    return parsed.toString();
  }

  const cleanPath = parsed.pathname.replace(EXISTING_TRANSFORM_PATTERN, "/");
  const normalizedPath = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;

  return `https://${MYNTRA_HOST}/h_${height},q_${quality},w_${width}${normalizedPath}`;
}

export function myntraImageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  const clampedWidth = Math.min(Math.max(Math.round(width), 120), 1400);
  const height = Math.round(clampedWidth * 1.25);
  const q = quality ?? 82;
  return formatMyntraResizeUrl(src, clampedWidth, height, q);
}
