import Link from "next/link";
import { FOOTER_SECTIONS } from "@/components/layout/navigation-data";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Separator } from "@/components/ui/separator";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/50 pb-20 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Link
              href="/"
              className="inline-block font-heading text-lg font-bold tracking-[0.18em] text-foreground uppercase"
            >
              FOLIO
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Scandinavian editorial apparel, footwear, sports gear, and everyday
              essentials curated for unpredictable seasons.
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              Free express shipping on orders over $150.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title} className="space-y-3">
                <h2 className="font-mono text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                  {section.title}
                </h2>
                <ul className="space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-foreground/85 transition-colors hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            &copy; 2026 Folio Market. Crafted with Next.js, TypeScript, and PostgreSQL.
          </p>
          <ThemeToggle variant="segmented" />
        </div>
      </div>
    </footer>
  );
}
