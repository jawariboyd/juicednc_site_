/**
 * HeroSlider — client-side carousel for the homepage hero.
 *
 * Owns the active-slide state, prev/next/dot controls, keyboard arrows,
 * and autoplay (paused on hover/focus and when the OS requests reduced
 * motion). Content slides crossfade; the decorative backdrop in Hero.tsx
 * stays put so it doesn't flash between transitions.
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export type HeroSlide = {
  id: string;
  eyebrow: string;
  headline: string;
  headlineItalic: string;
  subhead: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
};

interface Props {
  slides: HeroSlide[];
  /** Autoplay interval in ms. 0 disables autoplay. */
  interval?: number;
}

export default function HeroSlider({ slides, interval = 7000 }: Props) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);
  const count = slides.length;

  const go = useCallback(
    (next: number) => setActive(((next % count) + count) % count),
    [count]
  );
  const prev = useCallback(() => go(active - 1), [active, go]);
  const next = useCallback(() => go(active + 1), [active, go]);

  // Autoplay — respects prefers-reduced-motion and hover/focus pause.
  useEffect(() => {
    if (!interval || count <= 1 || paused) return;
    if (typeof window !== "undefined") {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;
    }
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % count);
    }, interval);
    return () => window.clearInterval(id);
  }, [count, interval, paused]);

  // Keyboard nav when focused
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  // Touch swipe — horizontal gestures only, so vertical page scroll isn't hijacked.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const SWIPE_THRESHOLD = 50;
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) next();
    else prev();
  };

  return (
    <div
      ref={regionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured announcements"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="absolute inset-0 outline-none touch-pan-y"
    >
      {/* Slides */}
      {slides.map((slide, i) => {
        const isActive = i === active;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            className={cn(
              "absolute inset-0 transition-opacity duration-500 ease-linear",
              isActive ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          >
            <div className="relative container mx-auto h-full px-6 flex items-center">
              <div className="max-w-xl lg:max-w-2xl min-w-0">
                <p className="eyebrow mb-5 flex items-center gap-3 text-brand-green">
                  <span className="inline-block w-8 h-px bg-brand-green" />
                  {slide.eyebrow}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-[5.5rem] leading-[0.95] text-brand-bark break-words">
                  {slide.headline}
                  <br />
                  <span className="italic text-brand-green">{slide.headlineItalic}</span>
                </h1>
                <p className="mt-6 max-w-lg text-lg text-brand-bark/85 leading-relaxed">
                  {slide.subhead}
                </p>
                <div className="mt-8 md:mt-10 flex flex-col sm:flex-row sm:items-stretch gap-3">
                  <Link
                    href={slide.primary.href}
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-gold hover:bg-brand-bark text-brand-cream px-6 py-3 text-[0.72rem] sm:text-xs font-semibold tracking-[0.18em] uppercase transition-colors"
                  >
                    {slide.primary.label}
                    <svg viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-2.5 transition-transform group-hover:translate-x-1">
                      <path d="M0 6h17M12 1l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                  {slide.secondary && (
                    <Link
                      href={slide.secondary.href}
                      className="inline-flex items-center justify-center rounded-full border border-brand-bark/30 bg-transparent px-6 py-3 text-[0.72rem] sm:text-xs font-semibold tracking-[0.18em] uppercase text-brand-bark hover:border-brand-green hover:text-brand-green transition-colors"
                    >
                      {slide.secondary.label}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Prev / Next — paired in the bottom-right corner */}
      {count > 1 && (
        <div className="absolute right-3 md:right-6 bottom-3 md:bottom-6 flex items-center gap-2 z-10">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-full border border-brand-bark/20 bg-brand-cream/80 backdrop-blur text-brand-bark hover:bg-brand-green hover:text-brand-cream hover:border-brand-green transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
              <path d="M10 3 5 8l5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-full border border-brand-bark/20 bg-brand-cream/80 backdrop-blur text-brand-bark hover:bg-brand-green hover:text-brand-cream hover:border-brand-green transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
              <path d="M6 3l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}

      {/* Dots */}
      {count > 1 && (
        <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 z-10">
          {slides.map((s, i) => {
            const isActive = i === active;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={isActive}
                // Generous tap target (44px) wraps a smaller visible pill, so
                // the controls are easy to hit on mobile without looking heavy.
                className="px-2 py-3 group"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-all",
                    isActive
                      ? "w-8 bg-brand-green"
                      : "w-2 bg-brand-bark/30 group-hover:bg-brand-bark/60"
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
