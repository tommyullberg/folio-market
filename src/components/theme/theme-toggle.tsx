"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import type { ComponentType } from "react";
import { getNextTheme, useTheme } from "@/components/theme/theme-context";
import type { ThemePreference } from "@/components/theme/theme-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ThemeOption {
  value: ThemePreference;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export interface ThemeToggleProps {
  variant?: "icon" | "segmented";
  className?: string;
}

export function ThemeToggle({ variant = "icon", className }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme, cycleTheme } = useTheme();

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label="Theme preference"
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1",
          className,
        )}
      >
        {THEME_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isActive = theme === option.value;
          const label =
            option.value === "system"
              ? `System (${resolvedTheme})`
              : option.label;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setTheme(option.value)}
              aria-pressed={isActive}
              aria-label={`Use ${label.toLowerCase()} theme`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const nextTheme = getNextTheme(theme);
  const currentOption =
    THEME_OPTIONS.find((option) => option.value === theme) ?? THEME_OPTIONS[2];
  const Icon = currentOption.icon;
  const currentDescription =
    theme === "system" ? `System (${resolvedTheme})` : currentOption.label;
  const ariaLabel = `Theme: ${currentDescription}. Switch to ${nextTheme} theme`;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={cycleTheme}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={cn("rounded-full", className)}
    >
      <Icon className="size-4" aria-hidden="true" />
    </Button>
  );
}
