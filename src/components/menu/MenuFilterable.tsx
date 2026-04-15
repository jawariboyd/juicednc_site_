/**
 * MenuFilterable — client wrapper that turns the section pills into a filter.
 * "All" shows every section; each section pill narrows the grid to that one
 * section only. Section children are pre-rendered on the server and passed
 * in as `children`, aligned by index with `sections`.
 */
"use client";

import { Children, useState, type ReactNode } from "react";

interface MenuFilterableProps {
  sections: Array<{ title: string; slug: string }>;
  children: ReactNode;
}

export default function MenuFilterable({
  sections,
  children,
}: MenuFilterableProps) {
  const [active, setActive] = useState<string>("all");
  const items = Children.toArray(children);

  return (
    <>
      <div className="container mx-auto px-4 mt-8 md:mt-10">
        <nav
          aria-label="Menu sections"
          className="sticky top-[72px] z-30 -mx-4 md:-mx-0 bg-brand-paper/85 backdrop-blur border-b rule"
        >
          <ul className="flex gap-2 overflow-x-auto no-scrollbar px-4 py-3">
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => setActive("all")}
                className={`inline-block px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] border rule transition-colors ${
                  active === "all"
                    ? "bg-brand-green text-white border-brand-green"
                    : "bg-white text-brand-bark border-brand-bark/20 hover:border-brand-green hover:text-brand-green"
                }`}
              >
                All
              </button>
            </li>
            {sections.map((s) => {
              const isActive = s.slug === active;
              return (
                <li key={s.slug} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setActive(s.slug)}
                    className={`inline-block px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] border rule transition-colors ${
                      isActive
                        ? "bg-brand-green text-white border-brand-green"
                        : "bg-white text-brand-bark border-brand-bark/20 hover:border-brand-green hover:text-brand-green"
                    }`}
                  >
                    {s.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="container mx-auto px-4 mt-10 md:mt-14 space-y-12 md:space-y-16">
        {items.map((child, i) => {
          const slug = sections[i]?.slug;
          const visible = active === "all" || active === slug;
          return (
            <div key={slug ?? i} className={visible ? "" : "hidden"}>
              {child}
            </div>
          );
        })}
      </div>
    </>
  );
}
