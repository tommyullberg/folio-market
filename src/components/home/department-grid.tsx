import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { RevealCard } from "@/components/motion/reveal";
import { StudioImageFrame } from "@/components/ui/studio-image-frame";

export interface FeaturedDepartmentItem {
  indexLabel: string;
  title: string;
  href: string;
  count: number;
  imageUrl: string | null;
}

export interface DepartmentGridProps {
  departments: readonly FeaturedDepartmentItem[];
}

export function DepartmentGrid({ departments }: DepartmentGridProps) {
  return (
    <section
      aria-labelledby="featured-departments-heading"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
            Curated Edit
          </p>
          <h2
            id="featured-departments-heading"
            className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground"
          >
            Shop by Department
          </h2>
        </div>
        <Link
          href="/shop"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          View all departments
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {departments.map((department, index) => (
          <RevealCard key={department.indexLabel} index={index} columns={4}>
            <Link
              href={department.href}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary/45 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/40"
            >
              {department.imageUrl ? (
                <StudioImageFrame
                  src={department.imageUrl}
                  alt={department.title}
                  aspectClassName="aspect-[4/3]"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              ) : (
                <div className="p-2.5 pb-0">
                  <div className="aspect-[4/3] w-full rounded-xl bg-surface" />
                </div>
              )}
              <div className="flex items-center justify-between gap-2 px-4 py-3.5">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-[0.12em] text-foreground uppercase">
                    {department.indexLabel} / {department.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {department.count.toLocaleString("en-US")} items
                  </p>
                </div>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </div>
            </Link>
          </RevealCard>
        ))}
      </div>
    </section>
  );
}
