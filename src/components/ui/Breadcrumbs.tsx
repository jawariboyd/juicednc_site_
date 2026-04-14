/**
 * Breadcrumbs — simple horizontal trail for page hierarchy.
 * Server component. Items with href render as links; the last item (current page)
 * should omit href and renders as static text.
 */
import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs tracking-wide text-brand-bark/60">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {item.href && !isLast ? (
                <Link href={item.href} className="hover:text-brand-green transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? "text-brand-bark" : undefined} aria-current={isLast ? "page" : undefined}>
                  {item.label}
                </span>
              )}
              {!isLast && <span className="text-brand-bark/40">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
