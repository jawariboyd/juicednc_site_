/**
 * RelatedProductLinks — lists products associated with a herb via ACF relationship field.
 * Server component: pure display, renders links to /product/[slug].
 * Rendered in HerbDetail when the herb has related WooCommerce products.
 */
import Link from "next/link";

interface RelatedProductLinksProps {
  products: Array<{
    name: string;
    slug: string;
  }>;
}

export default function RelatedProductLinks({ products }: RelatedProductLinksProps) {
  if (products.length === 0) return null;

  return (
    <div className="border-t border-gray-200 pt-6">
      <h3 className="text-base font-semibold text-brand-bark mb-3">
        Shop Related Products
      </h3>
      <ul className="flex flex-wrap gap-2">
        {products.map((product) => (
          <li key={product.slug}>
            <Link
              href={`/product/${product.slug}`}
              className="inline-block px-4 py-2 border border-brand-green text-brand-green text-sm font-medium rounded hover:bg-brand-green hover:text-white transition-colors"
            >
              {product.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
