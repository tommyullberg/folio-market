"use client";

import { createContext, useContext } from "react";
import { THEME_STORAGE_KEY } from "@/components/theme/theme-script";
import type { ResolvedTheme, ThemePreference } from "@/components/theme/theme-script";

export { THEME_STORAGE_KEY };
export type { ResolvedTheme, ThemePreference };

export interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
  cycleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

const themeListeners = new Set<() => void>();
let fallbackPreference: ThemePreference = "system";

function notifyThemeListeners(): void {
  for (const listener of themeListeners) {
    listener();
  }
}

export function isThemePreference(value: string | null): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function readStoredThemePreference(): ThemePreference {
  if (typeof window === "undefined") {
    return "system";
  }

  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      fallbackPreference = stored;
      return stored;
    }
    fallbackPreference = "system";
    return "system";
  } catch {
    return fallbackPreference;
  }
}

export function writeStoredThemePreference(theme: ThemePreference): void {
  fallbackPreference = theme;

  if (typeof window !== "undefined") {
    try {
      if (theme === "system") {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      }
    } catch {
      // Keep in-memory fallback when localStorage is unavailable
    }
  }

  notifyThemeListeners();
}

export function subscribeThemePreference(callback: () => void): () => void {
  themeListeners.add(callback);

  if (typeof window === "undefined") {
    return () => {
      themeListeners.delete(callback);
    };
  }

  const handleStorage = (event: StorageEvent): void => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function subscribeSystemTheme(callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleChange = (): void => {
    callback();
  };

  mediaQuery.addEventListener("change", handleChange);

  return () => {
    mediaQuery.removeEventListener("change", handleChange);
  };
}

export function resolveTheme(
  theme: ThemePreference,
  systemTheme: ResolvedTheme,
): ResolvedTheme {
  return theme === "system" ? systemTheme : theme;
}

export function getNextTheme(current: ThemePreference): ThemePreference {
  if (current === "light") {
    return "dark";
  }
  if (current === "dark") {
    return "system";
  }
  return "light";
}

export function applyThemeToDocument(
  theme: ThemePreference,
  resolvedTheme: ResolvedTheme,
): void {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  root.classList.toggle("dark", resolvedTheme === "dark");
  root.classList.toggle("light", resolvedTheme === "light");

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", theme === "system" ? "light dark" : theme);
  }
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
