/**
 * VisitBlock — closing homepage section that tells you where the physical
 * store is, what the hours are, and how to reach someone. Functions as the
 * "community anchor" at the bottom of the page.
 */
import Link from "next/link";

export default function VisitBlock() {
  return (
    <section className="relative bg-brand-bark text-brand-cream">
      {/* Decorative top edge */}
      <div aria-hidden="true" className="absolute inset-x-0 -top-px h-4 bg-[linear-gradient(to_right,transparent_0,transparent_8px,var(--color-brand-cream)_8px,var(--color-brand-cream)_10px,transparent_10px,transparent_24px)] bg-[length:24px_16px]" />

      <div className="container mx-auto px-6 py-20 md:py-28 grid grid-cols-12 gap-10">
        {/* Left: invitation */}
        <div className="col-span-12 md:col-span-7">
          <p className="eyebrow text-brand-gold mb-5">Come say hello</p>
          <h2 className="font-display text-4xl md:text-6xl leading-[1.02] text-brand-cream">
            121 Front Street.<br />
            <span className="italic text-brand-green-light">The kettle is already on.</span>
          </h2>
          <p className="mt-6 max-w-lg text-brand-cream/75 leading-relaxed">
            Our shop sits between the river and the coffee roaster on Front.
            Stop in for a cup, a consultation, or just a slow lap around the
            tea wall. Regulars get first dibs on new blends — become one.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="https://maps.google.com/?q=121+Front+Street+Wilmington+NC"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 bg-brand-cream text-brand-bark hover:bg-brand-green hover:text-brand-cream transition-colors px-6 py-3.5 text-sm font-medium uppercase tracking-[0.14em]"
            >
              Get directions
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
                <path d="M6 2h8v8M14 2 4 12" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <Link
              href="tel:+19105550134"
              className="inline-flex items-center gap-2 border border-brand-cream/40 hover:border-brand-green-light text-brand-cream px-6 py-3.5 text-sm font-medium uppercase tracking-[0.14em] transition-colors"
            >
              (910) 555-0134
            </Link>
          </div>
        </div>

        {/* Right: hours card */}
        <div className="col-span-12 md:col-span-5">
          <div className="bg-brand-cream text-brand-bark p-8 md:p-10 h-full flex flex-col">
            <p className="eyebrow text-brand-green mb-4">Store hours</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-lg font-display">
              <dt className="text-brand-bark/70">Mon – Fri</dt><dd>10 – 6</dd>
              <dt className="text-brand-bark/70">Saturday</dt><dd>10 – 7</dd>
              <dt className="text-brand-bark/70">Sunday</dt><dd>11 – 4</dd>
            </dl>

            <div className="mt-8 pt-6 border-t rule space-y-2 text-sm text-brand-bark/80">
              <p className="flex items-center gap-2">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                Free local pickup — order online, skip the line.
              </p>
              <p className="flex items-center gap-2">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                Same-day consultations, no appointment needed.
              </p>
              <p className="flex items-center gap-2">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                Dog-friendly. We have treats behind the counter.
              </p>
            </div>

            <p className="mt-auto pt-10 font-display italic text-brand-bark/50 text-sm">
              — June, Margot, and the rest of the shop
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
