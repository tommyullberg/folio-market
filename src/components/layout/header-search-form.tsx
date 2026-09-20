"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import type { FormEvent } from "react";
import { cn } from "@/lib/utils";

const INTRO_RAINBOW_DURATION_MS = 3300;

export interface HeaderSearchFormProps {
  className?: string;
  surface?: "default" | "chrome";
  onSubmitted?: () => void;
  "data-guide-target"?: string;
}

export function HeaderSearchForm({
  className,
  surface = "default",
  onSubmitted,
  "data-guide-target": guideTarget,
}: HeaderSearchFormProps) {
  const router = useRouter();
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [introRainbow, setIntroRainbow] = useState(true);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setIntroRainbow(false);
    }, INTRO_RAINBOW_DURATION_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed = query.trim();
    const destination = trimmed
      ? `/search?q=${encodeURIComponent(trimmed)}`
      : "/search";
    setQuery("");
    router.push(destination);
    onSubmitted?.();
  }

  return (
    <form
      role="search"
      aria-label="Search catalog"
      data-guide-target={guideTarget}
      onSubmit={handleSubmit}
      className={cn(
        "rainbow-border-hover rounded-full",
        introRainbow && "rainbow-border-always",
        className,
      )}
    >
      <div
        className={cn(
          "relative flex items-center rounded-full border transition-colors focus-within:border-transparent",
          surface === "chrome"
            ? "border-white/20 bg-white/10 focus-within:bg-white/15"
            : "border-border bg-surface focus-within:bg-card",
        )}
      >
        <label htmlFor={inputId} className="sr-only">
          Search products
        </label>
        <Search
          className={cn(
            "pointer-events-none absolute left-3.5 size-4",
            surface === "chrome"
              ? "text-chrome-foreground/75"
              : "text-muted-foreground",
          )}
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search 2,840+ curated products..."
          autoComplete="off"
          className={cn(
            "h-9 w-full rounded-full bg-transparent pr-9 pl-10 text-sm focus:outline-none [&::-webkit-search-cancel-button]:appearance-none",
            surface === "chrome"
              ? "text-chrome-foreground placeholder:text-chrome-foreground/65"
              : "text-foreground placeholder:text-muted-foreground",
          )}
        />
        {query.length > 0 ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search query"
            className={cn(
              "absolute right-2.5 inline-flex size-5 items-center justify-center rounded-full transition-colors",
              surface === "chrome"
                ? "text-chrome-muted hover:bg-white/10 hover:text-chrome-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </form>
  );
}
