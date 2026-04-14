/**
 * Hero — homepage banner (server shell).
 *
 * Owns the outer section, the shared botanical backdrop, and the benefits
 * strip underneath. Slide content + interactive controls live in the
 * client-side <HeroSlider /> so only the interactive bit ships to the
 * browser.
 *
 * Slides are hardcoded here for now; the shape matches what WP/ACF will
 * eventually return, so swapping to a CMS-driven list is a query change.
 */
import HeroSlider, { type HeroSlide } from "./HeroSlider";

const SLIDES: HeroSlide[] = [
  {
    id: "spring-teas",
    eyebrow: "New this week · Spring 2026",
    headline: "Little leaves,",
    headlineItalic: "big rituals.",
    subhead:
      "Fresh spring teas, new tinctures, and a quiet corner on Front Street — steeped in North Carolina, sourced with care.",
    primary: { label: "Shop now", href: "/shop" },
    secondary: { label: "Browse the Herb Library", href: "/herbs" },
  },
  {
    id: "herb-library",
    eyebrow: "For the curious · Est. 2019",
    headline: "Every herb we carry,",
    headlineItalic: "explained plainly.",
    subhead:
      "Origin, traditional use, preparation notes, and honest cautions — written by our in-house herbalist.",
    primary: { label: "Open the library", href: "/herbs" },
    secondary: { label: "See this week's arrivals", href: "/shop?sort=new" },
  },
  {
    id: "workshops",
    eyebrow: "In the back room",
    headline: "Tastings, herb walks,",
    headlineItalic: "and a tincture class.",
    subhead:
      "Small, hands-on workshops most weekends. Grab a chair before they fill — regulars book out fast.",
    primary: { label: "See the calendar", href: "/events" },
    secondary: { label: "Visit the shop", href: "/visit" },
  },
];

export default function Hero() {
  return (
    <section className="relative bg-brand-cream">
      {/* Image + overlay frame */}
      <div className="relative h-[calc(100svh-10.25rem)] md:h-[calc(100svh-11.25rem)] min-h-[380px] max-h-[620px] overflow-hidden">
        {/* Shared decorative backdrop (doesn't change per slide) */}
        <div aria-hidden="true" className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-sage via-brand-cream to-brand-paper" />
          <svg
            viewBox="0 0 1200 720"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full text-brand-green/30 mix-blend-multiply"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
          >
            <g strokeWidth="1.6">
              <path d="M-40 720 C 100 560, 220 520, 300 360 C 360 240, 340 140, 400 40" />
              <path d="M1240 720 C 1100 580, 980 540, 900 400 C 840 290, 860 180, 800 60" />
              <path d="M600 720 C 610 560, 580 440, 620 280 C 650 180, 600 80, 640 -10" />
            </g>
            {[
              [300, 360, -1], [330, 290, 1], [360, 220, -1], [380, 140, 1],
              [900, 400, 1], [870, 310, -1], [840, 230, 1], [820, 150, -1],
              [610, 480, -1], [625, 380, 1], [615, 280, -1], [630, 180, 1],
            ].map(([cx, cy, dir], i) => (
              <path
                key={i}
                strokeWidth="1"
                d={`M${cx} ${cy} C ${cx + 50 * (dir as number)} ${(cy as number) - 10}, ${cx + 80 * (dir as number)} ${(cy as number) - 30}, ${cx + 110 * (dir as number)} ${(cy as number) - 50} C ${cx + 60 * (dir as number)} ${(cy as number) - 30}, ${cx + 30 * (dir as number)} ${(cy as number) - 15}, ${cx} ${cy}`}
              />
            ))}
            {[
              [200, 150, 14], [1000, 200, 18], [500, 120, 10], [820, 500, 16], [160, 480, 12],
            ].map(([cx, cy, r], i) => (
              <g key={`b-${i}`} className="text-brand-gold/60" stroke="currentColor">
                <circle cx={cx} cy={cy} r={r} strokeWidth="1.2" />
                <circle cx={cx} cy={cy} r={(r as number) / 3} fill="currentColor" />
              </g>
            ))}
          </svg>

          <div className="absolute inset-0 bg-gradient-to-r from-brand-cream/80 via-brand-cream/40 to-transparent" />
          <div className="absolute inset-0 bg-grain opacity-50" />
        </div>

        {/* Interactive slide content */}
        <HeroSlider slides={SLIDES} />
      </div>

      {/* Benefits strip */}
      <div className="bg-brand-bark text-brand-cream">
        <div className="container mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4 text-center">
          {[
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className="w-6 h-6"><path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-4 2-6 5-10Z"/><path d="M12 13v-4"/></svg>
              ),
              title: "Free local pickup",
              desc: "Order online, skip the line",
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className="w-6 h-6"><path d="M4 11l1-6h14l1 6"/><path d="M4 11v9h16v-9"/><path d="M9 20v-5h6v5"/></svg>
              ),
              title: "Visit the shop",
              desc: "121 Front St, Wilmington NC",
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className="w-6 h-6"><path d="M12 21a9 9 0 1 0-9-9"/><path d="M12 12V7"/><path d="M12 12l4 2"/></svg>
              ),
              title: "Herbalist on staff",
              desc: "Same-day consults, no appt.",
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className="w-6 h-6"><path d="M4 6h16v13H4z"/><path d="M4 10h16"/><path d="M9 6V3M15 6V3"/></svg>
              ),
              title: "Weekly workshops",
              desc: "Tastings, herb walks, classes",
            },
          ].map((item, i) => (
            <div key={i} className="flex md:flex-col items-center md:items-center gap-3 md:gap-2 justify-center">
              <span className="text-brand-gold shrink-0">{item.icon}</span>
              <div className="text-left md:text-center">
                <p className="text-sm font-semibold tracking-wide">{item.title}</p>
                <p className="text-[0.72rem] uppercase tracking-[0.18em] text-brand-cream/60 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
