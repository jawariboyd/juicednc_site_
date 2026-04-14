/**
 * HerbFilterBar — category filter and text search for the herb library.
 * Client component: manages two URL params (?category= and ?q=) via useRouter.
 * The URL is the source of truth — no ephemeral search state is stored locally
 * (the text input is a controlled input synced to the URL param for consistency).
 */
"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

interface HerbFilterBarProps {
  categories: Array<{
    name: string;
    slug: string;
    count: number;
  }>;
  /** Active category slug from URL, or null for "All". */
  activeCategory: string | null;
  /** Active search query from URL, or empty string if none. */
  activeQuery: string;
}

export default function HerbFilterBar({
  categories,
  activeCategory,
  activeQuery,
}: HerbFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchValue, setSearchValue] = useState(activeQuery);

  // Sync the input value when the URL changes (e.g. browser back/forward)
  useEffect(() => {
    setSearchValue(activeQuery);
  }, [activeQuery]);

  function buildUrl(category: string | null, q: string) {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (q.trim()) params.set("q", q.trim());
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  function selectCategory(slug: string | null) {
    router.push(buildUrl(slug, searchValue));
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(buildUrl(activeCategory, searchValue));
  }

  function handleSearchClear() {
    setSearchValue("");
    router.push(buildUrl(activeCategory, ""));
  }

  return (
    <div className="space-y-4">
      {/* Text search */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex gap-2"
        role="search"
        aria-label="Search herb library"
      >
        <div className="relative flex-1">
          <input
            type="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search herbs…"
            aria-label="Search herbs"
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-brand-green"
          />
          {/* Search icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
            />
          </svg>
        </div>

        <button
          type="submit"
          className="px-3 py-2 bg-brand-green text-white text-sm rounded hover:bg-brand-green-light transition-colors"
        >
          Search
        </button>

        {(searchValue || activeQuery) && (
          <button
            type="button"
            onClick={handleSearchClear}
            className="px-3 py-2 text-sm border border-gray-300 rounded text-gray-600 hover:border-gray-400 transition-colors"
          >
            Clear
          </button>
        )}
      </form>

      {/* Category pills */}
      {categories.length > 0 && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by herb category"
        >
          <button
            onClick={() => selectCategory(null)}
            aria-pressed={activeCategory === null}
            className={cn(
              "px-3 py-1 rounded-full text-sm font-medium border transition-colors",
              activeCategory === null
                ? "bg-brand-green text-white border-brand-green"
                : "bg-white text-brand-bark border-gray-300 hover:border-brand-green hover:text-brand-green"
            )}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => selectCategory(cat.slug)}
              aria-pressed={activeCategory === cat.slug}
              className={cn(
                "px-3 py-1 rounded-full text-sm font-medium border transition-colors",
                activeCategory === cat.slug
                  ? "bg-brand-green text-white border-brand-green"
                  : "bg-white text-brand-bark border-gray-300 hover:border-brand-green hover:text-brand-green"
              )}
            >
              {cat.name}
              {cat.count > 0 && (
                <span className="ml-1 opacity-60">({cat.count})</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
