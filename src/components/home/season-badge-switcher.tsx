"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { Badge } from "@/components/ui/badge";
import {
  type EditorialSeason,
  getNextEditorialSeason,
} from "@/lib/season";

export interface SeasonBadgeSwitcherProps {
  season: EditorialSeason;
  eyebrow: string;
}

export function SeasonBadgeSwitcher({
  season,
  eyebrow,
}: SeasonBadgeSwitcherProps) {
  const router = useRouter();

  function handleDoubleClick(event: MouseEvent<HTMLSpanElement>): void {
    if (!event.ctrlKey && !event.metaKey) {
      return;
    }
    const nextSeason = getNextEditorialSeason(season);
    router.push(`/?season=${nextSeason}`, { scroll: false });
  }

  return (
    <Badge
      variant="outline"
      onDoubleClick={handleDoubleClick}
      className="select-none font-mono tracking-[0.16em] uppercase"
    >
      {eyebrow}
    </Badge>
  );
}
