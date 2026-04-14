/**
 * HerbLibraryTeaser — editorial split promoting the Digital Herb Library.
 * Left: serif pull-quote + CTA. Right: 3 herb cards from the live library.
 */
import Link from "next/link";
import type { Herb } from "@/types/herb";
import HerbCard from "@/components/herbs/HerbCard";

interface Props {
  herbs: Herb[];
}

export default function HerbLibraryTeaser({ herbs }: Props) {
  const preview = herbs.slice(0, 3);

  return (
    <section className="relative bg-brand-cream border-b rule">
      <div className="container mx-auto px-6 py-20 md:py-28 grid grid-cols-12 gap-10">
        {/* Left: pull-quote */}
        <div className="col-span-12 md:col-span-5 flex flex-col">
          <p className="eyebrow mb-5">A reference, not a prescription</p>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-brand-bark leading-[1.02]">
            Every herb <span className="italic text-brand-green">we carry,</span><br />
            explained plainly.
          </h2>
          <p className="mt-6 text-brand-bark/80 leading-relaxed max-w-md">
            Origin, traditional use, preparation notes, and honest cautions —
            written by our in-house herbalist, updated as we learn more. Use
            it as a field guide while you shop, or just to satisfy a question
            at midnight.
          </p>
          <div className="mt-8">
            <Link
              href="/herbs"
              className="inline-flex items-center gap-3 px-7 py-4 bg-brand-green text-brand-cream hover:bg-brand-bark transition-colors text-sm font-medium tracking-[0.14em] uppercase"
            >
              Open the library
              <svg viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-3">
                <path d="M0 6h18M13 1l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>

          {/* Small fact bar */}
          <dl className="mt-12 grid grid-cols-3 gap-6 border-t rule pt-6 max-w-md">
            <div>
              <dt className="eyebrow mb-1">Entries</dt>
              <dd className="font-display text-3xl text-brand-bark">120+</dd>
            </div>
            <div>
              <dt className="eyebrow mb-1">Categories</dt>
              <dd className="font-display text-3xl text-brand-bark">9</dd>
            </div>
            <div>
              <dt className="eyebrow mb-1">Updated</dt>
              <dd className="font-display text-3xl text-brand-bark italic">weekly</dd>
            </div>
          </dl>
        </div>

        {/* Right: herb cards, offset slightly */}
        <div className="col-span-12 md:col-span-7">
          {preview.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:gap-5">
              {preview.map((herb, i) => (
                <div
                  key={herb.id}
                  className={i === 0 ? "col-span-2 md:col-span-2 md:-mt-6" : ""}
                >
                  <HerbCard herb={herb} priority={i === 0} />
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full min-h-[360px] flex items-center justify-center border rule bg-brand-paper text-brand-bark/60 font-display italic text-xl">
              Herbs will appear here once the library is populated.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
