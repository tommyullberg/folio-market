"use client";

import Image from "next/image";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { myntraImageLoader } from "@/lib/image-url";
import { cn } from "@/lib/utils";

interface GalleryViewMode {
  id: string;
  label: string;
  imageClassName: string;
}

const GALLERY_VIEWS: readonly GalleryViewMode[] = [
  {
    id: "studio",
    label: "Studio view",
    imageClassName: "object-contain p-6",
  },
  {
    id: "detail-top",
    label: "Upper detail",
    imageClassName: "object-cover object-top scale-115",
  },
  {
    id: "detail-center",
    label: "Texture close-up",
    imageClassName: "object-cover object-center scale-135",
  },
];

export interface ProductGalleryProps {
  src: string;
  alt: string;
  discountPercent: number;
  isNewArrival: boolean;
  isOutOfStock: boolean;
}

export function ProductGallery({
  src,
  alt,
  discountPercent,
  isNewArrival,
  isOutOfStock,
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeView = GALLERY_VIEWS[activeIndex] ?? GALLERY_VIEWS[0];

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-border bg-card p-2">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#eeebe4] ring-1 ring-inset ring-black/6 dark:bg-[#d6dae2] dark:ring-white/10">
          <Image
            loader={myntraImageLoader}
            src={src}
            alt={alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={cn(
              "mix-blend-multiply transition-transform duration-500 ease-out",
              activeView?.imageClassName,
            )}
          />

          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
            {isOutOfStock ? (
              <Badge variant="outline" className="bg-card/90 font-mono text-xs">
                Sold out
              </Badge>
            ) : discountPercent > 0 ? (
              <Badge variant="default" className="font-mono text-xs">
                -{discountPercent}%
              </Badge>
            ) : isNewArrival ? (
              <Badge variant="secondary" className="font-mono text-xs">
                New Arrival
              </Badge>
            ) : null}
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Product gallery views"
        className="grid grid-cols-3 gap-3"
      >
        {GALLERY_VIEWS.map((view, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={view.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-pressed={isActive}
              aria-label={view.label}
              className={cn(
                "overflow-hidden rounded-xl border bg-card p-1.5 transition-all",
                isActive
                  ? "border-primary ring-2 ring-primary/25"
                  : "border-border hover:border-primary/45",
              )}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-[#eeebe4] dark:bg-[#d6dae2]">
                <Image
                  loader={myntraImageLoader}
                  src={src}
                  alt={`${alt} — ${view.label}`}
                  fill
                  sizes="180px"
                  className={cn("mix-blend-multiply", view.imageClassName)}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
