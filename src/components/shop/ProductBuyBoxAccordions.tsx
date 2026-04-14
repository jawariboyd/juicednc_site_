/**
 * ProductBuyBoxAccordions — compact accordion stack that lives directly
 * inside the buy box column, under the add-to-cart controls. Renders the
 * ACF-driven product detail panels (Ingredients, How to Use, Benefits).
 * The full Description accordion stays below the grid in ProductAccordions.
 */
import Link from "next/link";
import Image from "next/image";
import Accordion from "@/components/ui/Accordion";
import type { SimpleProduct, ProductIngredientHerb } from "@/types/product";

interface ProductBuyBoxAccordionsProps {
  product: SimpleProduct;
}

export default function ProductBuyBoxAccordions({ product }: ProductBuyBoxAccordionsProps) {
  const details = product.productDetails ?? null;
  const ingredients = details?.ingredients?.nodes ?? [];
  const howToUse = details?.howToUse?.trim() || "";
  const benefitsRaw = details?.benefits?.trim() || "";
  const benefits = benefitsRaw
    ? benefitsRaw
        .split(/\r?\n+/)
        .map((line) => line.replace(/^[-•*]\s*/, "").trim())
        .filter(Boolean)
    : [];

  if (ingredients.length === 0 && !howToUse && benefits.length === 0) return null;

  return (
    <div className="pt-2 border-t rule">
      {ingredients.length > 0 && (
        <Accordion title="Ingredients">
          <p className="mb-4 text-sm text-brand-ink/70">
            Each ingredient links to its entry in our Herb Library.
          </p>
          <ul className="flex flex-wrap gap-3">
            {ingredients.map((herb) => (
              <li key={herb.id}>
                <IngredientChip herb={herb} />
              </li>
            ))}
          </ul>
        </Accordion>
      )}

      {howToUse && (
        <Accordion title="How to Use">
          <div
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: howToUse }}
          />
        </Accordion>
      )}

      {benefits.length > 0 && (
        <Accordion title="Benefits">
          <ul className="space-y-2">
            {benefits.map((b, i) => (
              <li key={i} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 rounded-full bg-brand-green shrink-0"
                />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </Accordion>
      )}
    </div>
  );
}

function IngredientChip({ herb }: { herb: ProductIngredientHerb }) {
  const img = herb.featuredImage?.node;
  return (
    <Link
      href={`/herbs/${herb.slug}`}
      className="inline-flex items-center gap-2 pr-4 pl-1 py-1 rounded-full border border-brand-bark/20 hover:border-brand-green hover:bg-brand-cream transition-colors"
    >
      {img ? (
        <span className="relative w-7 h-7 rounded-full overflow-hidden bg-brand-cream shrink-0">
          <Image
            src={img.sourceUrl}
            alt={img.altText || herb.title}
            fill
            className="object-cover"
            sizes="28px"
          />
        </span>
      ) : (
        <span className="w-7 h-7 rounded-full bg-brand-green/15 shrink-0" aria-hidden="true" />
      )}
      <span className="text-sm text-brand-bark">{herb.title}</span>
    </Link>
  );
}
