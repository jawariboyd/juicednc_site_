/**
 * HerbCard — displays a herb thumbnail in the herb library grid.
 * Server component: renders herb image, title, latin name, and categories as static HTML.
 * Links to the herb detail page at /herbs/[slug].
 * Pass priority=true for above-the-fold cards to optimize LCP image loading.
 */
import Image from "next/image";
import Link from "next/link";
import type { Herb } from "@/types/herb";
import { truncate } from "@/lib/utils/format";

interface HerbCardProps {
  herb: Herb;
  /** Set to true for the first ~4 cards to prioritize LCP image loading. */
  priority?: boolean;
}

export default function HerbCard({ herb, priority = false }: HerbCardProps) {
  return (
    <article className="group flex flex-col rounded-lg overflow-hidden border border-gray-200 hover:border-brand-green transition-colors bg-white">
      {/* Herb image */}
      <Link href={`/herbs/${herb.slug}`} tabIndex={-1} aria-hidden="true">
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          {herb.featuredImage ? (
            <Image
              src={herb.featuredImage.node.sourceUrl}
              alt={herb.featuredImage.node.altText || herb.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
              No image
            </div>
          )}
        </div>
      </Link>

      {/* Card body */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        {/* Categories */}
        {herb.herbCategories.nodes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {herb.herbCategories.nodes.slice(0, 2).map((cat) => (
              <span
                key={cat.slug}
                className="text-xs text-gray-500 uppercase tracking-wide"
              >
                {cat.name}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <Link
          href={`/herbs/${herb.slug}`}
          className="text-sm font-semibold text-brand-bark hover:text-brand-green transition-colors line-clamp-2"
        >
          {herb.title}
        </Link>

        {/* Latin name */}
        {herb.herbFields?.latinName && (
          <p className="text-xs text-gray-400 italic">{herb.herbFields.latinName}</p>
        )}

        {/* Excerpt */}
        {herb.excerpt && (
          <p className="text-xs text-gray-500 line-clamp-2 mt-auto pt-1">
            {truncate(herb.excerpt, 100)}
          </p>
        )}
      </div>
    </article>
  );
}
