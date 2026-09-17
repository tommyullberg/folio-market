import { Skeleton } from "@/components/ui/skeleton";

export interface StorefrontPageSkeletonProps {
  label: string;
  columns?: "split" | "grid";
}

export function StorefrontPageSkeleton({
  label,
  columns = "split",
}: StorefrontPageSkeletonProps) {
  return (
    <main
      role="status"
      aria-label={label}
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <Skeleton className="h-4 w-40 rounded-md" />
      <Skeleton className="mt-4 h-9 w-64 rounded-lg" />

      {columns === "grid" ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-border bg-card p-3"
            >
              <Skeleton className="aspect-[4/5] w-full rounded-xl" />
              <Skeleton className="mt-3 h-4 w-3/4 rounded-md" />
              <Skeleton className="mt-2 h-4 w-1/3 rounded-md" />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7 xl:col-span-8">
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-5 xl:col-span-4">
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        </div>
      )}
    </main>
  );
}
