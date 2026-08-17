import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-5xl flex-col items-center justify-center px-6 py-20 text-center">
      <p className="font-mono text-xs font-medium tracking-[0.25em] text-muted-foreground uppercase">
        FOLIO / EDITORIAL STOREFRONT
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        Folio Market
      </h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        Curated apparel, footwear, sports gear, and everyday essentials.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/shop">Explore Catalog</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/search">Search Products</Link>
        </Button>
      </div>
    </main>
  );
}
