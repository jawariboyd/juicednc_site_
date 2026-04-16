/**
 * /menu — in-site food menu.
 *
 * Server component. Fetches menu items + sections from WPGraphQL, buckets
 * items by their assigned menu_section term, and renders one MenuSection
 * per category with a sticky jump-nav at the top. Closes with DeliveryLinks
 * pointing at the per-store DoorDash/Uber Eats listings.
 */
import type { Metadata } from "next";
import { getClient } from "@/lib/apollo/client";
import { GET_MENU_ITEMS, GET_MENU_SECTIONS } from "@/lib/queries/menu";
import type {
  MenuItemsQueryResult,
  MenuSectionsQueryResult,
} from "@/types/menu-item";
import { LOCATIONS } from "@/lib/locations";
import MenuSection, {
  type MenuSectionGroup,
} from "@/components/menu/MenuSection";
import MenuFilterable from "@/components/menu/MenuFilterable";
import DeliveryLinks from "@/components/visit/DeliveryLinks";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Browse the Juiced! menu — cold-pressed juices, blended smoothies, wellness shots, and herbal teas.",
};

export default async function MenuPage() {
  let items: MenuItemsQueryResult["foodItems"]["nodes"] = [];
  let sections: MenuSectionsQueryResult["menuSections"]["nodes"] = [];

  try {
    const [itemsResult, sectionsResult] = await Promise.all([
      getClient().query<MenuItemsQueryResult>({ query: GET_MENU_ITEMS }),
      getClient().query<MenuSectionsQueryResult>({ query: GET_MENU_SECTIONS }),
    ]);

    items = itemsResult.data?.foodItems.nodes ?? [];
    sections = sectionsResult.data?.menuSections.nodes ?? [];
  } catch {
    // Gracefully handle missing data — pages render empty until content is added.
  }

  // Bucket items by their first assigned section. Items with no section
  // drop into "Other" at the end.
  const buckets = new Map<string, MenuSectionGroup>();
  for (const s of sections) {
    buckets.set(s.slug, {
      title: s.name,
      slug: s.slug,
      description: s.description,
      items: [],
    });
  }
  const otherGroup: MenuSectionGroup = {
    title: "Other",
    slug: "other",
    description: null,
    items: [],
  };
  for (const item of items) {
    const slug = item.menuSections.nodes[0]?.slug;
    const bucket = slug ? buckets.get(slug) : undefined;
    if (bucket) bucket.items.push(item);
    else otherGroup.items.push(item);
  }

  const bestSellers = items.filter((i) => i.menuItemFields?.featured === true);
  const bestSellersGroup: MenuSectionGroup | null =
    bestSellers.length > 0
      ? {
          title: "Best Sellers",
          slug: "best-sellers",
          description: null,
          items: bestSellers,
        }
      : null;

  const groups: MenuSectionGroup[] = [
    ...(bestSellersGroup ? [bestSellersGroup] : []),
    ...Array.from(buckets.values()).filter((g) => g.items.length > 0),
    ...(otherGroup.items.length > 0 ? [otherGroup] : []),
  ];

  const sectionNav = groups.map(({ title, slug }) => ({ title, slug }));

  return (
    <div>
      <div className="container mx-auto px-4 pt-10 md:pt-14">
        <p className="eyebrow text-brand-green mb-3">What&apos;s on the menu</p>
        <h1 className="font-display text-4xl md:text-6xl text-brand-bark leading-[1.02] max-w-3xl">
          Fresh juice, slow mornings,{" "}
          <span className="italic text-brand-green">everything made to order.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-brand-bark/75 leading-relaxed">
          One menu, both shops. Browse what we&apos;re making today, then order pickup or
          delivery through DoorDash or Uber Eats.
        </p>
      </div>

      {groups.length > 0 ? (
        <div id="menu-top" className="scroll-mt-32">
          <MenuFilterable sections={sectionNav}>
            {groups.map((group, i) => (
              <MenuSection key={group.slug} section={group} sectionIndex={i} />
            ))}
          </MenuFilterable>
        </div>
      ) : (
        <div className="container mx-auto px-4 py-20 text-center text-brand-bark/70">
          <p className="italic">Menu items coming soon — check back shortly.</p>
        </div>
      )}

      {/* Closing order CTA */}
      <div className="container mx-auto px-4 py-14 md:py-20">
        <div className="border rule bg-brand-cream/60 p-8 md:p-12 text-center">
          <p className="eyebrow text-brand-green mb-3">Ready when you are</p>
          <h2 className="font-display text-3xl md:text-4xl text-brand-bark mb-6">
            Order pickup or delivery
          </h2>
          <div className="flex flex-col gap-6 md:flex-row md:justify-center">
            {LOCATIONS.map((loc) => (
              <div key={loc.slug} className="flex flex-col items-center gap-2">
                <p className="eyebrow text-brand-bark/60">{loc.label}</p>
                <DeliveryLinks
                  doorDashUrl={loc.doorDashUrl}
                  uberEatsUrl={loc.uberEatsUrl}
                  locationName={loc.label}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
