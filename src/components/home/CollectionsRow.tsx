/**
 * CollectionsRow — rounded-square category tiles directly under the hero.
 *
 * 6 shoppable "shelves" (teas, herbs, supplements, skincare, accessories,
 * gifts). Each tile shows a photo from /public/collections/{slug}.jpg. If
 * an asset is missing, a tinted gradient holds the space until the client
 * uploads a real image — drop a file at the expected path, done.
 */
import Image from "next/image";
import Link from "next/link";
import { existsSync } from "fs";
import { join } from "path";

type Collection = {
  slug: string;
  label: string;
  copy: string;
  /** Fallback gradient, used only when /collections/{slug}.jpg is missing. */
  tint: string;
};

const COLLECTIONS: Collection[] = [
  { slug: "teas",         label: "Teas",         copy: "Loose-leaf, by the ounce",  tint: "from-brand-sage to-brand-cream" },
  { slug: "herbs",        label: "Bulk Herbs",   copy: "120+ apothecary jars",      tint: "from-[#e8dfcb] to-brand-cream" },
  { slug: "supplements",  label: "Supplements",  copy: "Tinctures & capsules",      tint: "from-[#d9c8a8] to-brand-cream" },
  { slug: "skincare",     label: "Skincare",     copy: "Balms, oils, clays",        tint: "from-[#e7d1c4] to-brand-cream" },
  { slug: "accessories",  label: "Accessories",  copy: "Pots, infusers, kettles",   tint: "from-[#c9d6c3] to-brand-cream" },
  { slug: "gifts",        label: "Gifts",        copy: "Bundles & gift cards",      tint: "from-[#e4c8a1] to-brand-cream" },
];

function hasImage(slug: string) {
  return (
    typeof process !== "undefined" &&
    existsSync(join(process.cwd(), "public", "collections", `${slug}.jpg`))
  );
}

export default function CollectionsRow() {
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
              Every aisle, <span className="italic text-brand-green">a small study.</span>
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
          {COLLECTIONS.map((c) => {
            const imageAvailable = hasImage(c.slug);
            return (
              <li key={c.slug}>
                <Link
                  href={`/shop/${c.slug}`}
                  className="group flex flex-col text-left"
                >
                  <div
                    className={`relative aspect-square w-full rounded-2xl overflow-hidden bg-gradient-to-br ${c.tint} ring-1 ring-brand-bark/10 group-hover:ring-brand-green transition-[box-shadow,transform] duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_14px_32px_-14px_rgba(92,64,51,0.4)]`}
                  >
                    {imageAvailable ? (
                      <Image
                        src={`/collections/${c.slug}.jpg`}
                        alt={c.label}
                        fill
                        sizes="(max-width: 768px) 45vw, 16vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-50 mix-blend-multiply" />
                    )}
                    {/* Subtle bottom gradient for label legibility when real photos are added */}
                    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand-bark/20 to-transparent" />
                  </div>
                  <p className="mt-4 font-display text-xl text-brand-bark group-hover:text-brand-green transition-colors leading-tight">
                    {c.label}
                  </p>
                  <p className="text-[0.7rem] uppercase tracking-[0.18em] text-brand-bark/60 mt-1">
                    {c.copy}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
