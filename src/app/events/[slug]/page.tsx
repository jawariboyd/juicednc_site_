/**
 * Event detail page — statically generated at build time via generateStaticParams,
 * then revalidated every hour (ISR). Calls notFound() if the slug is unknown.
 * Renders EventDetail and injects JSON-LD Event structured data.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getClient } from "@/lib/apollo/client";
import { GET_EVENT, GET_ALL_EVENT_SLUGS } from "@/lib/queries/events";
import type { SingleEventQueryResult, EventsQueryResult } from "@/types/event";
import EventDetail from "@/components/events/EventDetail";
import { stripHtml, buildEventJsonLd } from "@/lib/utils/seo";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  try {
    const result = await getClient().query<EventsQueryResult>({
      query: GET_ALL_EVENT_SLUGS,
    });
    return (result.data?.events.nodes ?? []).map((e) => ({ slug: e.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  let event;
  try {
    const result = await getClient().query<SingleEventQueryResult>({
      query: GET_EVENT,
      variables: { slug },
    });
    event = result.data?.event;
  } catch {
    // Query failed — fall through to not-found metadata.
  }
  if (!event) return { title: "Event Not Found" };

  const description = stripHtml(event.excerpt).slice(0, 155);

  return {
    title: event.title,
    description,
    openGraph: {
      title: event.title,
      description,
      images: event.featuredImage
        ? [
            {
              url: event.featuredImage.node.sourceUrl,
              alt: event.featuredImage.node.altText,
            },
          ]
        : [],
    },
  };
}

interface EventPageProps {
  params: Promise<{ slug: string }>;
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params;

  let event;
  try {
    const result = await getClient().query<SingleEventQueryResult>({
      query: GET_EVENT,
      variables: { slug },
    });
    event = result.data?.event;
  } catch {
    // Query failed — show 404.
  }
  if (!event) notFound();

  const jsonLd = buildEventJsonLd(event);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EventDetail event={event} />
    </>
  );
}
