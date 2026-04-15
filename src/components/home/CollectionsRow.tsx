/**
 * CollectionsRow — rounded-square category tiles directly under the hero.
 *
 * Data source: live WPGraphQL query against WooCommerce product categories,
 * filtered by an ACF "Collection Display" field group on the product_cat
 * taxonomy. The store owner manages everything in WP — image, tagline,
 * visibility, and order — without touching the codebase.
 *
 * If a category is flagged for the homepage but has no `collectionImage`
 * uploaded yet, the tile renders with a soft brand-cream background so the
 * layout still works while the photo is being added.
 */
import Image from "next/image";
import Link from "next/link";
import { getClient } from "@/lib/apollo/client";
import { GET_HOMEPAGE_COLLECTIONS } from "@/lib/queries/products";
import type {
  HomepageCollectionsQueryResult,
  HomepageCollectionCategory,
} from "@/types/product";

function sortForHomepage(
  cats: HomepageCollectionCategory[],
): HomepageCollectionCategory[] {
  return cats
    .filter((c) => c.collectionDisplay?.showOnHomepage)
    .sort((a, b) => {
      const ao = a.collectionDisplay?.homepageOrder ?? 999;
      const bo = b.collectionDisplay?.homepageOrder ?? 999;
      if (ao !== bo) return ao - bo;
      return a.name.localeCompare(b.name);
    });
}

export default async function CollectionsRow() {
  const result = await getClient().query<HomepageCollectionsQueryResult>({
    query: GET_HOMEPAGE_COLLECTIONS,
  });

  const collections = sortForHomepage(
    result.data?.productCategories.nodes ?? [],
  ).slice(0, 6);

  if (collections.length === 0) return null;

  return (
    <section className="bg-brand-paper border-b rule">
      <div className="container mx-auto px-6 py-14 md:py-16">
        {/* Heading */}
        <div className="flex items-end justify-between gap-6 mb-10">
          <div>
            <p className="eyebrow mb-2 flex items-center gap-3">
              <span className="inline-block w-6 h-px bg-brand-bark/60" />
              Shop the shelves
            </p>
            <h2 className="font-display text-3xl md:text-4xl text-brand-bark leading-[1.05]">
              Every aisle,{" "}
              <span className="italic text-brand-green">a small study.</span>
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden md:inline-flex text-xs font-semibold tracking-[0.18em] uppercase text-brand-bark border-b-2 border-brand-bark/40 hover:border-brand-green hover:text-brand-green pb-1 transition-colors"
          >
            All collections &rarr;
          </Link>
        </div>

        {/* Rail */}
        <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 md:gap-5">
          {collections.map((c) => {
            const fields = c.collectionDisplay;
            const image = fields?.collectionImage?.node;
            return (
              <li key={c.slug}>
                <Link
                  href={`/shop/${c.slug}`}
                  className="group flex flex-col text-left"
                >
                  <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-brand-cream ring-1 ring-brand-bark/10 group-hover:ring-brand-green transition-[box-shadow,transform] duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_14px_32px_-14px_rgba(92,64,51,0.4)]">
                    {image ? (
                      <Image
                        src={image.sourceUrl}
                        alt={image.altText || c.name}
                        fill
                        sizes="(max-width: 768px) 45vw, 16vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-grain opacity-50 mix-blend-multiply"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand-bark/20 to-transparent"
                    />
                  </div>
                  <p className="mt-4 font-display text-xl text-brand-bark group-hover:text-brand-green transition-colors leading-tight">
                    {c.name}
                  </p>
                  {fields?.tagline && (
                    <p className="text-[0.7rem] uppercase tracking-[0.18em] text-brand-bark/60 mt-1">
                      {fields.tagline}
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
