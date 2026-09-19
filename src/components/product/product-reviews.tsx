import { CheckCircle2, Star } from "lucide-react";
import { RevealCard } from "@/components/motion/reveal";
import type { ProductReview } from "@/lib/schemas/catalog";

export interface ProductReviewsProps {
  reviews: readonly ProductReview[];
  averageRating: number;
  reviewCount: number;
}

function formatReviewDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function ProductReviews({
  reviews,
  averageRating,
  reviewCount,
}: ProductReviewsProps) {
  return (
    <section
      id="reviews"
      aria-labelledby="customer-reviews-heading"
      className="mt-16 border-t border-border pt-12"
    >
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
            Verified Feedback
          </p>
          <h2
            id="customer-reviews-heading"
            className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground"
          >
            Customer Reviews
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 font-mono text-xs">
          <Star
            className="size-4 fill-amber-500 text-amber-500"
            aria-hidden="true"
          />
          <span className="font-semibold text-foreground">
            {averageRating.toFixed(1)}
          </span>
          <span className="text-muted-foreground">
            ({reviewCount.toLocaleString("en-US")} reviews)
          </span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          No written reviews yet for this item.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((review, index) => (
            <RevealCard key={review.id} index={index} columns={2} className="flex">
              <article className="flex w-full flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        className={
                          index < review.rating
                            ? "size-3.5 fill-amber-500 text-amber-500"
                            : "size-3.5 text-muted-foreground/30"
                        }
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <time
                    dateTime={review.createdAt}
                    className="font-mono text-[11px] text-muted-foreground"
                  >
                    {formatReviewDate(review.createdAt)}
                  </time>
                </div>

                <h3 className="font-heading text-sm font-semibold text-foreground">
                  {review.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {review.comment}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span className="font-medium text-foreground">
                  {review.authorName}
                </span>
                {review.verifiedPurchase ? (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                    <CheckCircle2
                      className="size-3.5 text-primary"
                      aria-hidden="true"
                    />
                    <span>Verified purchase</span>
                  </span>
                ) : null}
              </div>
              </article>
            </RevealCard>
          ))}
        </div>
      )}
    </section>
  );
}
