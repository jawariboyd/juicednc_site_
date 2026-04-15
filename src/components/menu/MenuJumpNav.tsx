/**
 * MenuJumpNav — sticky horizontal pill row of menu section anchors.
 * Tracks the active section via IntersectionObserver so the matching pill
 * stays highlighted as the user scrolls. Mobile-first: horizontally
 * scrollable rail; on desktop the pills wrap naturally.
 */
"use client";

import { useEffect, useState } from "react";

interface MenuJumpNavProps {
  sections: Array<{ title: string; slug: string }>;
}

export default function MenuJumpNav({ sections }: MenuJumpNavProps) {
  const [activeSlug, setActiveSlug] = useState<string>(sections[0]?.slug ?? "");

  useEffect(() => {
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the topmost entry currently intersecting.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveSlug(visible[0].target.id);
        }
      },
      {
        // Trigger when a heading is in the top ~30% of the viewport.
        rootMargin: "-120px 0px -60% 0px",
        threshold: 0,
      },
    );

    for (const s of sections) {
      const el = document.getElementById(s.slug);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav
      aria-label="Menu sections"
      className="sticky top-[72px] z-30 -mx-4 md:-mx-0 bg-brand-paper/85 backdrop-blur border-b rule"
    >
      <ul className="flex gap-2 overflow-x-auto no-scrollbar px-4 py-3">
        <li className="shrink-0">
          <a
            href="#menu-top"
            className="inline-block px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] border rule transition-colors bg-white text-brand-bark border-brand-bark/20 hover:border-brand-green hover:text-brand-green"
          >
            All
          </a>
        </li>
        {sections.map((s) => {
          const active = s.slug === activeSlug;
          return (
            <li key={s.slug} className="shrink-0">
              <a
                href={`#${s.slug}`}
                className={`inline-block px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] border rule transition-colors ${
                  active
                    ? "bg-brand-green text-white border-brand-green"
                    : "bg-white text-brand-bark border-brand-bark/20 hover:border-brand-green hover:text-brand-green"
                }`}
              >
                {s.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
