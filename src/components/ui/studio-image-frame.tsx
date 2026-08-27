"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { myntraImageLoader } from "@/lib/image-url";
import { cn } from "@/lib/utils";

export interface StudioImageFrameProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  aspectClassName?: string;
  className?: string;
  children?: ReactNode;
}

export function StudioImageFrame({
  src,
  alt,
  sizes,
  priority = false,
  aspectClassName = "aspect-[4/5]",
  className,
  children,
}: StudioImageFrameProps) {
  return (
    <div className={cn("p-2.5 pb-0", className)}>
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl bg-[#eeebe4] ring-1 ring-inset ring-black/6 transition-colors duration-300 group-hover:bg-[#f6f4ef] dark:bg-[#d6dae2] dark:ring-white/10 dark:group-hover:bg-[#e5e8ee]",
          aspectClassName,
        )}
      >
        <Image
          loader={myntraImageLoader}
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-contain p-3 mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-110 group-hover:will-change-transform"
        />
        {children}
      </div>
    </div>
  );
}
