import { ThemeToggle } from "@/components/theme/theme-toggle";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-24 text-center">
      <p className="font-mono text-xs font-medium tracking-[0.25em] text-muted-foreground uppercase">
        FOLIO
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        Folio Market
      </h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        Curated apparel, footwear, sports gear, and everyday essentials.
      </p>
      <div className="mt-8">
        <ThemeToggle variant="segmented" />
      </div>
    </main>
  );
}
