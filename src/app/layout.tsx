import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans, Sora } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { ReactNode } from "react";
import { ConnectedShoppingBagDrawer } from "@/components/cart/connected-shopping-bag-drawer";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { FlyToCartProvider } from "@/components/motion/fly-to-cart-provider";
import { AppToaster } from "@/components/providers/app-toaster";
import { MotionProvider } from "@/components/providers/motion-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { ReduxProvider } from "@/components/providers/redux-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { THEME_INIT_SCRIPT } from "@/components/theme/theme-script";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-sora",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Folio Market",
    template: "%s | Folio Market",
  },
  description: "Scandinavian editorial apparel, footwear, sports gear, and everyday essentials.",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${sora.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className="flex min-h-screen flex-col bg-background text-foreground antialiased"
        suppressHydrationWarning
      >
        <NuqsAdapter>
          <MotionProvider>
            <ReduxProvider>
              <QueryProvider>
                <ThemeProvider>
                  <TooltipProvider>
                    <FlyToCartProvider>
                      <a
                        href="#main-content"
                        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
                      >
                        Skip to main content
                      </a>
                      <SiteHeader />
                      <div id="main-content" className="flex-1">
                        {children}
                      </div>
                      <SiteFooter />
                      <MobileBottomNav />
                      <ConnectedShoppingBagDrawer />
                      <AppToaster />
                    </FlyToCartProvider>
                  </TooltipProvider>
                </ThemeProvider>
              </QueryProvider>
            </ReduxProvider>
          </MotionProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
