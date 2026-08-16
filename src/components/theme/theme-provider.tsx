"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import {
  ThemeContext,
  applyThemeToDocument,
  getNextTheme,
  getSystemTheme,
  readStoredThemePreference,
  resolveTheme,
  subscribeSystemTheme,
  subscribeThemePreference,
  writeStoredThemePreference,
} from "@/components/theme/theme-context";
import type {
  ResolvedTheme,
  ThemeContextValue,
  ThemePreference,
} from "@/components/theme/theme-context";

interface ThemeProviderProps {
  children: ReactNode;
}

const getServerThemeSnapshot = (): ThemePreference => "system";
const getServerSystemSnapshot = (): ResolvedTheme => "light";

export function ThemeProvider({ children }: ThemeProviderProps) {
  const theme = useSyncExternalStore(
    subscribeThemePreference,
    readStoredThemePreference,
    getServerThemeSnapshot,
  );

  const systemTheme = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemTheme,
    getServerSystemSnapshot,
  );

  const resolvedTheme = resolveTheme(theme, systemTheme);

  useEffect(() => {
    applyThemeToDocument(theme, resolvedTheme);
  }, [theme, resolvedTheme]);

  const setTheme = useCallback((nextTheme: ThemePreference) => {
    writeStoredThemePreference(nextTheme);
  }, []);

  const cycleTheme = useCallback(() => {
    writeStoredThemePreference(getNextTheme(theme));
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      cycleTheme,
    }),
    [theme, resolvedTheme, setTheme, cycleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
