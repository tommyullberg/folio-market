import { FolioLogo } from "@/components/layout/folio-logo";
import { FOOTER_SECTIONS } from "@/components/layout/navigation-data";
import { RevealSection } from "@/components/motion/reveal";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { NavLink } from "@/components/ui/nav-link";
import { Separator } from "@/components/ui/separator";

const CURRENT_YEAR = new Date().getFullYear();
const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "1.0.0";

export function SiteFooter() {
  return (
    <footer className="border-t border-chrome-border bg-chrome pb-20 text-chrome-foreground md:pb-0">
        <RevealSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="space-y-4 md:col-span-5">
              <FolioLogo surface="chrome" size="compact" showMarket />
              <p className="max-w-sm text-sm leading-relaxed text-chrome-muted">
                Scandinavian editorial apparel, footwear, sports gear, and everyday
                essentials curated for unpredictable seasons.
              </p>
              <p className="font-mono text-xs text-chrome-muted">
                Free express shipping on orders over $150.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              {FOOTER_SECTIONS.map((section) => (
                <div key={section.title} className="space-y-3">
                  <h2 className="font-mono text-xs font-medium tracking-[0.18em] text-chrome-foreground/75 uppercase">
                    {section.title}
                  </h2>
                  <ul className="space-y-1.5">
                    {section.links.map((link) => (
                      <li key={link.href}>
                        <NavLink href={link.href} variant="footer">
                          {link.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <Separator className="my-8 bg-chrome-border" />

          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="text-xs text-chrome-muted">
              <p>
                &copy; {CURRENT_YEAR} Folio Market.{" "}
                <span className="font-mono text-[10px] text-chrome-muted/80">
                  v{APP_VERSION}
                </span>
              </p>
              <p className="text-[9px] text-chrome-muted font-mono">
                <a href="http://www.github.com/tommyullberg/folio-market" target="_blank" className="underline">Project</a> by Tommy Ullberg &ndash;&nbsp;
                <a href="http://www.github.com/tommyullberg" target="_blank" className="underline">
                  GitHub
                </a>&nbsp;|&nbsp;<a href="https://linkedin.com/in/tommy-ullberg" target="_blank" className="underline">
                  LinkedIn
                </a><br />
                Built with Next.js, TypeScript, and PostgreSQL. See <a href="http://www.github.com/tommyullberg/folio-market" target="_blank" className="underline">GitHub</a> for more information.
              </p>
            </div>
            <ThemeToggle variant="segmented" surface="chrome" />
          </div>
    </RevealSection>
    </footer >
  );
}
