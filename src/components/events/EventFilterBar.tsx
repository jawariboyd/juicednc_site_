/**
 * EventFilterBar — search + collapsible filter menu for the events index.
 *
 * Top row: search input + a "Filters" toggle. The toggle opens a panel with
 * category pills, a date range (with Today/Tomorrow quick picks), and a cost
 * radio (Free / Paid). All filter state lives in URL params so the server
 * component can apply them and the selection survives page refreshes.
 *
 * URL params:
 *   q        — free-text search
 *   category — event category slug
 *   from,to  — ISO date range (YYYY-MM-DD)
 *   when     — "today" | "tomorrow" (convenience; sets from==to)
 *   cost     — "free" | "paid"
 */
"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

interface EventFilterBarProps {
  categories: Array<{
    name: string;
    slug: string;
    count: number;
  }>;
  activeCategory: string | null;
  activeQuery: string;
  activeFrom: string;
  activeTo: string;
  activeWhen: "today" | "tomorrow" | null;
  activeCost: "free" | "paid" | null;
}

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export default function EventFilterBar({
  categories,
  activeCategory,
  activeQuery,
  activeFrom,
  activeTo,
  activeWhen,
  activeCost,
}: EventFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchValue, setSearchValue] = useState(activeQuery);
  const [open, setOpen] = useState(false);
  const [fromValue, setFromValue] = useState(activeFrom);
  const [toValue, setToValue] = useState(activeTo);

  useEffect(() => {
    setSearchValue(activeQuery);
  }, [activeQuery]);
  useEffect(() => {
    setFromValue(activeFrom);
  }, [activeFrom]);
  useEffect(() => {
    setToValue(activeTo);
  }, [activeTo]);

  const activeCount = useMemo(() => {
    let n = 0;
    if (activeCategory) n++;
    if (activeFrom || activeTo || activeWhen) n++;
    if (activeCost) n++;
    return n;
  }, [activeCategory, activeFrom, activeTo, activeWhen, activeCost]);

  interface UrlArgs {
    category?: string | null;
    q?: string;
    from?: string;
    to?: string;
    when?: "today" | "tomorrow" | null;
    cost?: "free" | "paid" | null;
  }

  function buildUrl(args: UrlArgs = {}) {
    const params = new URLSearchParams();
    const category = args.category !== undefined ? args.category : activeCategory;
    const q = args.q !== undefined ? args.q : searchValue;
    const from = args.from !== undefined ? args.from : activeFrom;
    const to = args.to !== undefined ? args.to : activeTo;
    const when = args.when !== undefined ? args.when : activeWhen;
    const cost = args.cost !== undefined ? args.cost : activeCost;

    if (category) params.set("category", category);
    if (q && q.trim()) params.set("q", q.trim());
    if (when) params.set("when", when);
    else {
      if (from) params.set("from", from);
      if (to) params.set("to", to);
    }
    if (cost) params.set("cost", cost);

    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  function push(args: UrlArgs = {}) {
    router.push(buildUrl(args));
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    push({ q: searchValue });
  }

  function handleSearchClear() {
    setSearchValue("");
    push({ q: "" });
  }

  function applyDateRange() {
    // Applying a custom range clears the when shortcut.
    push({ from: fromValue, to: toValue, when: null });
  }

  function clearAll() {
    setSearchValue("");
    setFromValue("");
    setToValue("");
    router.push(pathname);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <form
          onSubmit={handleSearchSubmit}
          className="flex gap-2 flex-1"
          role="search"
          aria-label="Search events"
        >
          <div className="relative flex-1">
            <input
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search events…"
              aria-label="Search events"
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-brand-green"
            />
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

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={cn(
            "inline-flex items-center gap-2 px-3 py-2 text-sm border rounded transition-colors whitespace-nowrap",
            open || activeCount > 0
              ? "bg-brand-green text-white border-brand-green"
              : "bg-white text-brand-bark border-gray-300 hover:border-brand-green hover:text-brand-green",
          )}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M2.628 1.601C5.028 1.206 7.49 1 10 1s4.973.206 7.372.601a.75.75 0 0 1 .628.74v2.288a2.25 2.25 0 0 1-.659 1.59l-4.682 4.683a2.25 2.25 0 0 0-.659 1.59v3.037c0 .684-.31 1.33-.844 1.757l-1.937 1.55A.75.75 0 0 1 8 18.25v-5.757a2.25 2.25 0 0 0-.659-1.591L2.659 6.22A2.25 2.25 0 0 1 2 4.629V2.34a.75.75 0 0 1 .628-.74Z"
              clipRule="evenodd"
            />
          </svg>
          Filters
          {activeCount > 0 && (
            <span
              className={cn(
                "inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full text-[11px] font-semibold",
                open || activeCount > 0
                  ? "bg-white text-brand-green"
                  : "bg-brand-green text-white",
              )}
            >
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {open && (
        <div className="border border-gray-200 rounded bg-white p-4 space-y-5">
          {/* Category */}
          {categories.length > 0 && (
            <fieldset>
              <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-bark mb-2">
                Category
              </legend>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => push({ category: null })}
                  aria-pressed={activeCategory === null}
                  className={cn(
                    "px-3 py-1 rounded-full text-sm font-medium border transition-colors",
                    activeCategory === null
                      ? "bg-brand-green text-white border-brand-green"
                      : "bg-white text-brand-bark border-gray-300 hover:border-brand-green hover:text-brand-green",
                  )}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => push({ category: cat.slug })}
                    aria-pressed={activeCategory === cat.slug}
                    className={cn(
                      "px-3 py-1 rounded-full text-sm font-medium border transition-colors",
                      activeCategory === cat.slug
                        ? "bg-brand-green text-white border-brand-green"
                        : "bg-white text-brand-bark border-gray-300 hover:border-brand-green hover:text-brand-green",
                    )}
                  >
                    {cat.name}
                    {cat.count > 0 && (
                      <span className="ml-1 opacity-60">({cat.count})</span>
                    )}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {/* Date range + Today/Tomorrow */}
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-bark mb-2">
              When
            </legend>
            <div className="flex flex-wrap gap-2 mb-3">
              <button
                type="button"
                onClick={() =>
                  push({
                    when: activeWhen === "today" ? null : "today",
                    from: "",
                    to: "",
                  })
                }
                aria-pressed={activeWhen === "today"}
                className={cn(
                  "px-3 py-1 rounded-full text-sm font-medium border transition-colors",
                  activeWhen === "today"
                    ? "bg-brand-green text-white border-brand-green"
                    : "bg-white text-brand-bark border-gray-300 hover:border-brand-green hover:text-brand-green",
                )}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() =>
                  push({
                    when: activeWhen === "tomorrow" ? null : "tomorrow",
                    from: "",
                    to: "",
                  })
                }
                aria-pressed={activeWhen === "tomorrow"}
                className={cn(
                  "px-3 py-1 rounded-full text-sm font-medium border transition-colors",
                  activeWhen === "tomorrow"
                    ? "bg-brand-green text-white border-brand-green"
                    : "bg-white text-brand-bark border-gray-300 hover:border-brand-green hover:text-brand-green",
                )}
              >
                Tomorrow
              </button>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-end gap-2">
              <label className="flex-1 text-xs text-gray-600">
                From
                <input
                  type="date"
                  value={fromValue}
                  min={todayIso()}
                  onChange={(e) => setFromValue(e.target.value)}
                  className="mt-1 w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:border-brand-green"
                />
              </label>
              <label className="flex-1 text-xs text-gray-600">
                To
                <input
                  type="date"
                  value={toValue}
                  min={fromValue || todayIso()}
                  onChange={(e) => setToValue(e.target.value)}
                  className="mt-1 w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:border-brand-green"
                />
              </label>
              <button
                type="button"
                onClick={applyDateRange}
                disabled={!fromValue && !toValue}
                className="px-3 py-1.5 text-sm bg-brand-green text-white rounded hover:bg-brand-green-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Apply
              </button>
            </div>
            {(activeFrom || activeTo) && !activeWhen && (
              <p className="mt-2 text-xs text-gray-500">
                Showing events{activeFrom ? ` from ${activeFrom}` : ""}
                {activeTo ? ` through ${activeTo}` : ""}.{" "}
                <button
                  type="button"
                  onClick={() => {
                    setFromValue("");
                    setToValue("");
                    push({ from: "", to: "" });
                  }}
                  className="underline hover:text-brand-green"
                >
                  Clear dates
                </button>
              </p>
            )}
          </fieldset>

          {/* Cost */}
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-bark mb-2">
              Cost
            </legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { value: null, label: "Any" },
                  { value: "free", label: "Free" },
                  { value: "paid", label: "Paid" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => push({ cost: opt.value })}
                  aria-pressed={activeCost === opt.value}
                  className={cn(
                    "px-3 py-1 rounded-full text-sm font-medium border transition-colors",
                    activeCost === opt.value
                      ? "bg-brand-green text-white border-brand-green"
                      : "bg-white text-brand-bark border-gray-300 hover:border-brand-green hover:text-brand-green",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {activeCount > 0 && (
            <div className="pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={clearAll}
                className="text-sm text-brand-green hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
