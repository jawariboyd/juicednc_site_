/**
 * ProductReviews — rating summary, distribution bars, and review list.
 * Server component shell; WriteReviewButton is the client island.
 * Distribution is computed client-side from reviews.edges since WPGraphQL
 * doesn't expose a per-star breakdown directly.
 */
import type { SimpleProduct, ProductReviewEdge } from "@/types/product";
import StarRating from "@/components/ui/StarRating";
import WriteReviewButton from "./WriteReviewButton";

interface ProductReviewsProps {
  product: SimpleProduct;
}

export default function ProductReviews({ product }: ProductReviewsProps) {
  const rating = product.averageRating ?? 0;
  const reviewCount = product.reviewCount ?? 0;
  const edges: ProductReviewEdge[] = product.reviews?.edges ?? [];

  const distribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = edges.filter((e) => Math.round(e.rating) === stars).length;
    const percent = reviewCount > 0 ? (count / reviewCount) * 100 : 0;
    return { stars, count, percent };
  });

  return (
    <section id="reviews" className="mt-20 md:mt-24 border-t rule pt-12">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr] gap-10 items-start">
        <div className="space-y-4">
          <p className="eyebrow">Reviews</p>
          <div className="flex items-baseline gap-3">
            <span className="font-display text-5xl text-brand-bark leading-none">
              {rating.toFixed(1)}
            </span>
            <span className="text-sm text-brand-bark/60">out of 5</span>
          </div>
          <StarRating rating={rating} size={20} />
          <p className="text-sm text-brand-bark/70">
            Based on {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
          </p>

          {reviewCount > 0 && (
            <ul className="space-y-1.5 pt-2">
              {distribution.map((row) => (
                <li key={row.stars} className="flex items-center gap-3 text-xs text-brand-bark/70">
                  <span className="w-3 text-right">{row.stars}</span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="text-brand-gold shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L10 14.77 4.8 17.5l.99-5.78L1.58 7.62l5.82-.85L10 1.5z" />
                  </svg>
                  <span className="flex-1 h-2 rounded-full bg-brand-bark/10 overflow-hidden">
                    <span
                      className="block h-full bg-brand-green"
                      style={{ width: `${row.percent}%` }}
                    />
                  </span>
                  <span className="w-8 text-right tabular-nums">{row.count}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-2">
            <WriteReviewButton
              productId={product.databaseId}
              productName={product.name}
            />
          </div>
        </div>

        <div>
          {edges.length === 0 ? (
            <div className="rounded-sm border border-brand-bark/15 bg-brand-cream/50 p-8 text-center text-sm text-brand-bark/70">
              No reviews yet. Be the first to share your experience.
            </div>
          ) : (
            <ul className="divide-y rule">
              {edges.map((edge) => (
                <ReviewItem key={edge.node.id} edge={edge} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function ReviewItem({ edge }: { edge: ProductReviewEdge }) {
  const { rating, node } = edge;
  const authorName = node.author?.node?.name || "Anonymous";
  const initial = authorName.charAt(0).toUpperCase();
  const date = node.date
    ? new Date(node.date).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <li className="py-6 first:pt-0">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="w-9 h-9 rounded-full bg-brand-green/15 text-brand-green flex items-center justify-center text-sm font-semibold shrink-0"
        >
          {initial}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-1">
            <span className="font-medium text-brand-bark text-sm">{authorName}</span>
            <StarRating rating={rating} size={12} />
            {date && <span className="text-xs text-brand-bark/50">{date}</span>}
          </div>
          <div
            className="prose prose-sm max-w-none text-brand-ink/80"
            dangerouslySetInnerHTML={{ __html: node.content }}
          />
        </div>
      </div>
    </li>
  );
}
