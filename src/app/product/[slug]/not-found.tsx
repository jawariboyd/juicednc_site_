/**
 * 404 page for /product/[slug] — rendered when notFound() is called
 * because the product slug does not match any published WooCommerce product.
 */
import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-brand-bark mb-3">
        Product not found
      </h1>
      <p className="text-gray-500 mb-8">
        This product may have been removed or the URL is incorrect.
      </p>
      <Link
        href="/shop"
        className="inline-block px-5 py-2.5 bg-brand-green text-white text-sm font-medium rounded hover:bg-brand-green-light transition-colors"
      >
        Back to Shop
      </Link>
    </div>
  );
}
