"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { FormEvent } from "react";
import { cn } from "@/lib/utils";

export interface HeaderSearchFormProps {
  className?: string;
  onSubmitted?: () => void;
}

export function HeaderSearchForm({ className, onSubmitted }: HeaderSearchFormProps) {
  const router = useRouter();
  const inputId = useId();
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed = query.trim();
    const destination = trimmed
      ? `/search?q=${encodeURIComponent(trimmed)}`
      : "/search";
    router.push(destination);
    onSubmitted?.();
  }

  return (
    <form
      role="search"
      aria-label="Search catalog"
      onSubmit={handleSubmit}
      className={cn("rainbow-border-hover rounded-full", className)}
    >
      <div className="relative flex items-center rounded-full border border-border bg-surface transition-colors focus-within:border-transparent focus-within:bg-card">
        <label htmlFor={inputId} className="sr-only">
          Search products
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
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
          className="h-9 w-full rounded-full bg-transparent pr-9 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query.length > 0 ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search query"
            className="absolute right-2.5 inline-flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </form>
  );
}
