/**
 * ProductAccordions — full-width Description panel below the main grid.
 * The ingredient/how-to-use/benefits accordions now live inside the buy box
 * (ProductBuyBoxAccordions); this component only holds the long-form
 * product description so it can span the full page width.
 */
import Accordion from "@/components/ui/Accordion";
import type { SimpleProduct } from "@/types/product";

interface ProductAccordionsProps {
  product: SimpleProduct;
}

export default function ProductAccordions({ product }: ProductAccordionsProps) {
  if (!product.description) return null;

  return (
    <section aria-label="Product description" className="mt-16 md:mt-20 border-t rule">
      <Accordion title="Description" defaultOpen>
        <div
          className="prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: product.description }}
        />
      </Accordion>
    </section>
  );
}
