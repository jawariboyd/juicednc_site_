/**
 * CategoryFilter — horizontal pill-style category filter for the shop page.
 * Client component: updates the ?category= URL search param via useRouter
 * so the server re-renders with the filtered product list.
 * The URL is the source of truth — no local state beyond the current pathname.
 */
"use client";

import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

interface CategoryFilterProps {
  categories: Array<{
    name: string;
    slug: string;
    count: number;
  }>;
  /** The currently active category slug, or null for "All". */
  activeCategory: string | null;
}

export default function CategoryFilter({
  categories,
  activeCategory,
}: CategoryFilterProps) {
  const router = useRouter();
  const pathname = usePathname();

  function selectCategory(slug: string | null) {
    const params = new URLSearchParams();
    if (slug) params.set("category", slug);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Filter by category"
    >
      {/* "All" pill */}
      <button
        onClick={() => selectCategory(null)}
        aria-pressed={activeCategory === null}
        className={cn(
          "px-4 py-1.5 rounded-full text-sm font-medium border transition-colors",
          activeCategory === null
            ? "bg-brand-green text-white border-brand-green"
            : "bg-brand-cream text-brand-bark border-brand-bark/20 hover:border-brand-green hover:text-brand-green"
        )}
      >
        All
      </button>

      {/* Category pills */}
      {categories.map((cat) => (
        <button
          key={cat.slug}
          onClick={() => selectCategory(cat.slug)}
          aria-pressed={activeCategory === cat.slug}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium border transition-colors",
            activeCategory === cat.slug
              ? "bg-brand-green text-white border-brand-green"
              : "bg-brand-cream text-brand-bark border-brand-bark/20 hover:border-brand-green hover:text-brand-green"
          )}
        >
          {cat.name}
          {cat.count > 0 && (
            <span className={cn("ml-1.5", activeCategory === cat.slug ? "opacity-70" : "text-brand-bark/50")}>
              ({cat.count})
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
