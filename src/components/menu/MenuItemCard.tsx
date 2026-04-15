/**
 * MenuItemCard — single menu item tile.
 * Server component. Square image + name + muted ingredient caption.
 * Consumes the WP MenuItem shape directly so the /menu page can pass
 * query results through without transformation.
 */
import Image from "next/image";
import type { MenuItemWP } from "@/types/menu-item";

interface MenuItemCardProps {
  item: MenuItemWP;
  /** Set true for the first few cards on the page to prioritize LCP. */
  priority?: boolean;
}

/** Fallback graphic when a menu item has no image file yet. */
function CupPlaceholder() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-16 h-16 text-brand-green/40"
      aria-hidden="true"
    >
      <path d="M6 8h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 8Z" />
      <path d="M9 5c0-1 .6-2 3-2s3 1 3 2" />
      <path d="M7 12h10" />
    </svg>
  );
}

export default function MenuItemCard({ item, priority = false }: MenuItemCardProps) {
  const image = item.featuredImage?.node;
  const ingredients = item.menuItemFields?.ingredients?.trim();
  const featured = item.menuItemFields?.featured === true;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm bg-brand-cream border rule hover:border-brand-green transition-colors">
      <div className="relative aspect-square bg-brand-bark/5 flex items-center justify-center overflow-hidden">
        {image?.sourceUrl ? (
          <Image
            src={image.sourceUrl}
            alt={image.altText || item.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
            priority={priority}
          />
        ) : (
          <CupPlaceholder />
        )}
        {featured && (
          <span
            className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-brand-cream/95 text-brand-bark px-2 py-1 rounded-sm shadow-sm eyebrow text-[11px]"
            aria-label="Best Seller"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-4 h-4 text-brand-gold"
              aria-hidden="true"
            >
              <path d="M12 2.5l2.95 6.18 6.8.82-5.02 4.67 1.34 6.73L12 17.77l-6.07 3.13 1.34-6.73L2.25 9.5l6.8-.82L12 2.5z" />
            </svg>
            Best Seller
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1 p-4">
        <h3 className="font-display text-lg text-brand-bark leading-tight">
          {item.title}
        </h3>
        {ingredients && (
          <p className="text-sm text-brand-bark/70 leading-relaxed">
            {ingredients}
          </p>
        )}
      </div>
    </article>
  );
}
