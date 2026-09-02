import { cva } from "class-variance-authority";

export const navLinkVariants = cva(
  "rainbow-border-hover inline-flex items-center gap-1.5 rounded-full border border-transparent transition-colors focus-visible:outline-none",
  {
    variants: {
      variant: {
        header:
          "px-3.5 py-1.5 text-sm text-chrome-muted hover:bg-white/5 hover:text-chrome-foreground focus-visible:bg-white/5 focus-visible:text-chrome-foreground",
        footer:
          "-mx-2.5 px-2.5 py-1 text-sm text-chrome-muted hover:bg-white/5 hover:text-chrome-foreground focus-visible:bg-white/5 focus-visible:text-chrome-foreground",
        pill:
          "border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground hover:bg-foreground/5 dark:hover:bg-white/5",
      },
      active: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        variant: "header",
        active: true,
        className: "bg-white/10 font-semibold text-chrome-foreground",
      },
      {
        variant: "pill",
        active: true,
        className:
          "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground dark:hover:bg-primary",
      },
    ],
    defaultVariants: {
      variant: "header",
      active: false,
    },
  },
);
