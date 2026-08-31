"use client";

import Link from "next/link";
import { useState } from "react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface FolioLogoProps {
  surface?: "chrome" | "default";
  size?: "default" | "compact";
  showMarket?: boolean;
  onClick?: () => void;
  className?: string;
}

export function FolioLogo({
  surface = "chrome",
  size = "default",
  showMarket = false,
  onClick,
  className,
}: FolioLogoProps) {
  const [sweepKey, setSweepKey] = useState(0);
  const [mode, setMode] = useState<"load" | "hover">("load");

  function handleMouseEnter(): void {
    setMode("hover");
    setSweepKey((prev) => prev + 1);
  }

  const baseColor =
    surface === "chrome" ? "var(--chrome-foreground)" : "var(--foreground)";
  const shadowColor =
    surface === "chrome" ? "rgba(0, 0, 0, 0.65)" : "rgba(28, 27, 25, 0.32)";

  const styleVariables = {
    "--logo-base": baseColor,
  } as CSSProperties;

  const animationClass =
    mode === "load" ? "folio-logo-animate-load" : "folio-logo-animate-hover";

  return (
    <Link
      href="/"
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      aria-label="FOLIO"
      style={styleVariables}
      className={cn(
        "group inline-flex items-center gap-2.5 select-none focus-visible:rounded-md",
        className,
      )}
    >
      <span
        className={cn(
          "relative inline-block shrink-0",
          size === "compact" ? "size-6" : "size-7",
        )}
        aria-hidden="true"
      >
        <span
          className="folio-logo-tristar-mask absolute inset-0 block bg-primary opacity-90"
          style={{ transform: "translate(-3px, -1.5px) rotate(-14deg) scale(0.94)" }}
        />
        <span
          className="absolute inset-0 block"
          style={{
            transform: "translate(2px, 2px)",
            filter: `drop-shadow(-2px -1px 2.5px ${shadowColor})`,
          }}
        >
          <span
            key={`mark-${sweepKey}`}
            className={cn(
              "folio-logo-tristar-mask folio-logo-sweep block size-full",
              animationClass,
            )}
          />
        </span>
      </span>

      <span className="inline-flex items-baseline gap-2">
        <span
          key={`word-${sweepKey}`}
          style={{ animationDelay: "110ms" }}
          className={cn(
            "folio-logo-sweep bg-clip-text font-heading font-bold tracking-[0.14em] text-transparent uppercase",
            size === "compact" ? "text-lg leading-none" : "text-[1.35rem] leading-none",
            animationClass,
          )}
        >
          FOLIO
        </span>
        {showMarket ? (
          <span
            className={cn(
              "font-mono text-[10px] font-medium tracking-[0.26em] uppercase",
              surface === "chrome" ? "text-chrome-muted" : "text-muted-foreground",
            )}
          >
            MARKET
          </span>
        ) : null}
      </span>
    </Link>
  );
}
