/**
 * MenuSection — one menu category (Smoothies, Juices, etc.).
 * Renders the section heading, optional description, and a responsive grid
 * of MenuItemCards. Sections with no items render a quiet "coming soon" note
 * so you can stub the page before all items are published in WP.
 */
import type { MenuItemWP } from "@/types/menu-item";
import MenuItemCard from "./MenuItemCard";

export interface MenuSectionGroup {
  title: string;
  slug: string;
  description?: string | null;
  items: MenuItemWP[];
}

interface MenuSectionProps {
  section: MenuSectionGroup;
  /** Index into the page — used to prioritize LCP images on the first section. */
  sectionIndex?: number;
}

export default function MenuSection({ section, sectionIndex = 0 }: MenuSectionProps) {
  return (
    <section
      id={section.slug}
      className="scroll-mt-32 border-b rule pb-12 md:pb-16 last:border-b-0"
    >
      <div className="mb-6 md:mb-8">
        <h2 className="font-display text-3xl md:text-4xl text-brand-bark leading-tight">
          {section.title}
        </h2>
        {section.description && (
          <p className="mt-2 text-brand-bark/70 max-w-2xl">{section.description}</p>
        )}
      </div>

      {section.items.length === 0 ? (
        <p className="text-sm italic text-brand-bark/50">More items coming soon.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {section.items.map((item, i) => (
            <MenuItemCard
              key={item.id}
              item={item}
              priority={sectionIndex === 0 && i < 3}
            />
          ))}
        </div>
      )}
    </section>
  );
}
