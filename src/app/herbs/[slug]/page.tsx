/**
 * Herb detail page — statically generated at build time via generateStaticParams,
 * then revalidated every 30 seconds (ISR). Calls notFound() if the slug is unknown.
 * Renders the full HerbDetail layout and injects JSON-LD Article structured data.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getClient } from "@/lib/apollo/client";
import { GET_HERB, GET_ALL_HERB_SLUGS } from "@/lib/queries/herbs";
import type { SingleHerbQueryResult, HerbsQueryResult } from "@/types/herb";
import HerbDetail from "@/components/herbs/HerbDetail";
import { stripHtml, buildHerbJsonLd } from "@/lib/utils/seo";

export const revalidate = 30;

/** Pre-build all published herb pages at build time. */
export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  try {
    const result = await getClient().query<HerbsQueryResult>({
      query: GET_ALL_HERB_SLUGS,
    });
    return (result.data?.herbs.nodes ?? []).map((h) => ({ slug: h.slug }));
  } catch {
    return [];
  }
}

/** Dynamic Open Graph metadata per herb. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  // Next.js 15: params is a Promise — must be awaited
  const { slug } = await params;

  let herb;
  try {
    const result = await getClient().query<SingleHerbQueryResult>({
      query: GET_HERB,
      variables: { slug },
    });
    herb = result.data?.herb;
  } catch {
    // Query failed — fall through to not-found metadata.
  }
  if (!herb) return { title: "Herb Not Found" };

  const description = stripHtml(herb.excerpt).slice(0, 155);

  return {
    title: herb.title,
    description,
    openGraph: {
      title: herb.title,
      description,
      images: herb.featuredImage
        ? [{ url: herb.featuredImage.node.sourceUrl, alt: herb.featuredImage.node.altText }]
        : [],
    },
  };
}

interface HerbPageProps {
  params: Promise<{ slug: string }>;
}

export default async function HerbPage({ params }: HerbPageProps) {
  // Next.js 15: params is a Promise — must be awaited
  const { slug } = await params;

  let herb;
  try {
    const result = await getClient().query<SingleHerbQueryResult>({
      query: GET_HERB,
      variables: { slug },
    });
    herb = result.data?.herb;
  } catch {
    // Query failed — show 404.
  }
  if (!herb) notFound();

  const jsonLd = buildHerbJsonLd(herb);

  return (
    <>
      {/* JSON-LD structured data for search engine rich results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HerbDetail herb={herb} />
    </>
  );
}
