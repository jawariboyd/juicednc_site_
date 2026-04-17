/**
 * /search — site-wide search results.
 *
 * Reads the `?q=` URL param, runs the GLOBAL_SEARCH query against WPGraphQL,
 * and renders the matching herbs, menu items, and events in grouped sections.
 * Empty query renders a prompt; zero results render a friendly empty state.
 */
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getClient } from "@/lib/apollo/client";
import { GLOBAL_SEARCH, type GlobalSearchResult } from "@/lib/queries/search";
import { stripHtml } from "@/lib/utils/seo";
import { formatCadence, normalizeDaysOfWeek } from "@/lib/utils/event-dates";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Search",
  description: "Search the Juiced! site — herbs, menu items, and events.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const term = (q ?? "").trim();

  let results: GlobalSearchResult | null = null;
  if (term.length > 0) {
    try {
      const { data } = await getClient().query<GlobalSearchResult>({
        query: GLOBAL_SEARCH,
        variables: { term },
      });
      results = data ?? null;
    } catch {
      // Swallow errors — show an empty-state below.
    }
  }

  const herbCount = results?.herbs.nodes.length ?? 0;
  const menuCount = results?.foodItems.nodes.length ?? 0;
  const eventCount = results?.events.nodes.length ?? 0;
  const totalCount = herbCount + menuCount + eventCount;

  return (
    <div className="container mx-auto px-4 py-10 md:py-14">
      {/* Header + search form */}
      <p className="eyebrow text-brand-green mb-3">Search</p>
      <h1 className="font-display text-4xl md:text-5xl text-brand-bark mb-6">
        {term ? (
          <>
            Results for{" "}
            <span className="italic text-brand-green">&ldquo;{term}&rdquo;</span>
          </>
        ) : (
          "Search the site"
        )}
      </h1>

      <form
        role="search"
        action="/search"
        method="get"
        className="flex items-center gap-2 border-b-2 border-brand-bark/25 focus-within:border-brand-green transition-colors pb-2 max-w-2xl mb-10"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5 text-brand-bark/60">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          name="q"
          defaultValue={term}
          placeholder="Search herbs, menu items, events…"
          className="flex-1 bg-transparent placeholder:text-brand-bark/40 text-brand-bark focus:outline-none"
          aria-label="Search the site"
          autoFocus
        />
      </form>

      {/* Empty prompt */}
      {!term && (
        <p className="text-brand-bark/70 italic">
          Type something above to search the herb library, menu, and events.
        </p>
      )}

      {/* No results */}
      {term && totalCount === 0 && (
        <div className="py-12 text-center text-brand-bark/70">
          <p className="italic">
            No results for <strong>&ldquo;{term}&rdquo;</strong>. Try a different term.
          </p>
        </div>
      )}

      {/* Result sections */}
      {term && totalCount > 0 && (
        <div className="space-y-14">
          {herbCount > 0 && (
            <ResultSection title="Herb Library" count={herbCount} viewAllHref={`/herbs?q=${encodeURIComponent(term)}`}>
              {results!.herbs.nodes.map((h) => (
                <ResultCard
                  key={h.id}
                  href={`/herbs/${h.slug}`}
                  title={h.title}
                  subtitle={h.herbFields?.latinName ?? undefined}
                  description={stripHtml(h.excerpt)}
                  image={h.featuredImage?.node}
                />
              ))}
            </ResultSection>
          )}

          {menuCount > 0 && (
            <ResultSection title="Menu" count={menuCount} viewAllHref="/menu">
              {results!.foodItems.nodes.map((m) => (
                <ResultCard
                  key={m.id}
                  href="/menu"
                  title={m.title}
                  subtitle={m.menuSections.nodes[0]?.name}
                  description={m.menuItemFields?.ingredients ?? ""}
                  image={m.featuredImage?.node}
                />
              ))}
            </ResultSection>
          )}

          {eventCount > 0 && (
            <ResultSection title="Events" count={eventCount} viewAllHref="/events">
              {results!.events.nodes.map((ev) => {
                const days = normalizeDaysOfWeek(ev.eventFields?.dayOfWeek);
                const cadence = days.length > 0 ? formatCadence(days) : null;
                const whenParts = [cadence, ev.eventFields?.startTime].filter(Boolean);
                return (
                  <ResultCard
                    key={ev.id}
                    href={`/events`}
                    title={ev.title}
                    subtitle={whenParts.join(" · ") || ev.eventFields?.location || undefined}
                    description={stripHtml(ev.excerpt)}
                    image={ev.featuredImage?.node}
                  />
                );
              })}
            </ResultSection>
          )}
        </div>
      )}
    </div>
  );
}

function ResultSection({
  title,
  count,
  viewAllHref,
  children,
}: {
  title: string;
  count: number;
  viewAllHref: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-baseline justify-between mb-4 border-b rule pb-3">
        <h2 className="font-display text-2xl md:text-3xl text-brand-bark">
          {title} <span className="text-brand-bark/50 text-lg">({count})</span>
        </h2>
        <Link
          href={viewAllHref}
          className="text-sm uppercase tracking-[0.16em] text-brand-green hover:text-brand-bark transition-colors"
        >
          View all
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {children}
      </div>
    </section>
  );
}

function ResultCard({
  href,
  title,
  subtitle,
  description,
  image,
}: {
  href: string;
  title: string;
  subtitle?: string;
  description: string;
  image?: { sourceUrl: string; altText: string } | null;
}) {
  return (
    <Link
      href={href}
      className="group flex gap-4 p-4 border rule bg-white hover:bg-brand-cream/60 transition-colors"
    >
      {image?.sourceUrl ? (
        <div className="relative w-20 h-20 shrink-0 overflow-hidden rounded bg-brand-cream">
          <Image
            src={image.sourceUrl}
            alt={image.altText || title}
            fill
            sizes="80px"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="w-20 h-20 shrink-0 rounded bg-brand-cream" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-brand-bark group-hover:text-brand-green transition-colors line-clamp-1">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs uppercase tracking-[0.12em] text-brand-bark/60 mt-0.5 line-clamp-1">
            {subtitle}
          </p>
        )}
        {description && (
          <p className="text-sm text-brand-bark/75 mt-1 line-clamp-2">
            {description}
          </p>
        )}
      </div>
    </Link>
  );
}
