"use client";

import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Toaster } from "sonner";
import { useTheme } from "@/components/theme/theme-context";

export function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme}
      position="bottom-right"
      closeButton
      icons={{
        success: (
          <CheckCircle2
            className="size-4 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
        ),
        error: (
          <AlertCircle
            className="size-4 text-destructive"
            aria-hidden="true"
          />
        ),
        warning: (
          <AlertTriangle
            className="size-4 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
        ),
        info: (
          <Info
            className="size-4 text-sky-700 dark:text-sky-400"
            aria-hidden="true"
          />
        ),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "group flex w-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 font-sans text-sm text-card-foreground shadow-[0_12px_30px_-6px_rgba(28,27,25,0.22),0_4px_12px_-2px_rgba(28,27,25,0.12)] ring-1 ring-black/6 dark:shadow-[0_14px_34px_-6px_rgba(0,0,0,0.65)] dark:ring-white/8",
          title: "text-sm font-medium leading-snug text-card-foreground",
          description: "text-xs text-muted-foreground",
          icon: "shrink-0",
          actionButton:
            "ml-auto shrink-0 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary",
          cancelButton:
            "shrink-0 rounded-full border border-border bg-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
          closeButton:
            "absolute -top-2 -right-2 inline-flex size-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-xs transition-colors hover:border-primary/40 hover:text-foreground",
          success:
            "border-l-[3px] border-l-emerald-700/80 dark:border-l-emerald-400/80",
          error: "border-l-[3px] border-l-destructive",
          warning:
            "border-l-[3px] border-l-amber-600/80 dark:border-l-amber-400/80",
          info: "border-l-[3px] border-l-sky-700/80 dark:border-l-sky-400/80",
        },
      }}
    />
  );
}
