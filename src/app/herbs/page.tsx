/**
 * Herb library index page — displays all published herbs with category filtering and text search.
 * Server component: fetches all herbs and herb categories in parallel, then filters in-process.
 *
 * Both ?category= and ?q= filtering are done server-side after fetching all herbs,
 * since the WPGraphQL herb schema does not expose herbCategoryName as a where arg.
 * This is efficient at current scale (≤ 200 herbs) and avoids a second round-trip.
 */
import type { Metadata } from "next";
import { getClient } from "@/lib/apollo/client";
import { GET_HERBS, GET_HERB_CATEGORIES } from "@/lib/queries/herbs";
import type { HerbsQueryResult, Herb } from "@/types/herb";
import HerbGrid from "@/components/herbs/HerbGrid";
import HerbFilterBar from "@/components/herbs/HerbFilterBar";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Herb Library",
  description:
    "Browse our digital herb reference library — benefits, preparation methods, cautions, and more.",
};

interface HerbCategory {
  name: string;
  slug: string;
  count: number;
}

interface HerbCategoriesResult {
  herbCategories: {
    nodes: HerbCategory[];
  };
}

interface HerbsPageProps {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function HerbsPage({ searchParams }: HerbsPageProps) {
  // Next.js 15: searchParams is a Promise — must be awaited before use
  const { category, q } = await searchParams;

  let herbs: Herb[] = [];
  let categories: HerbCategory[] = [];

  try {
    const [herbsResult, categoriesResult] = await Promise.all([
      getClient().query<HerbsQueryResult>({
        query: GET_HERBS,
        variables: { first: 50 },
      }),
      getClient().query<HerbCategoriesResult>({
        query: GET_HERB_CATEGORIES,
      }),
    ]);

    herbs = herbsResult.data?.herbs.nodes ?? [];
    categories = categoriesResult.data?.herbCategories.nodes ?? [];
  } catch {
    // Gracefully handle missing data — pages render empty until content is added.
  }

  // Server-side category filter (by matching category slug in herbCategories.nodes)
  if (category) {
    herbs = herbs.filter((herb) =>
      herb.herbCategories.nodes.some((cat) => cat.slug === category)
    );
  }

  // Server-side text search filter (title, latin name, excerpt)
  if (q?.trim()) {
    const query = q.trim().toLowerCase();
    herbs = herbs.filter(
      (herb) =>
        herb.title.toLowerCase().includes(query) ||
        herb.herbFields?.latinName?.toLowerCase().includes(query) ||
        herb.excerpt?.toLowerCase().includes(query)
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-brand-bark mb-8">Herb Library</h1>

      {/* Filter bar (search + category pills) */}
      <div className="mb-8">
        <HerbFilterBar
          categories={categories}
          activeCategory={category ?? null}
          activeQuery={q ?? ""}
        />
      </div>

      {/* Herb grid */}
      <HerbGrid herbs={herbs} />
    </div>
  );
}
