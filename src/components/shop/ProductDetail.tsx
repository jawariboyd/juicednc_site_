/**
 * ProductDetail — composes the full /product/[slug] experience.
 * Server component that orchestrates the gallery, buy box, accordion
 * sections, related products, and reviews. Breadcrumbs are driven by
 * the first product category when available.
 */
import type { SimpleProduct } from "@/types/product";
import Breadcrumbs, { type BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import ProductGallery from "./ProductGallery";
import ProductBuyBox from "./ProductBuyBox";
import ProductAccordions from "./ProductAccordions";
import RelatedProducts from "./RelatedProducts";
import ProductReviews from "./ProductReviews";

interface ProductDetailProps {
  product: SimpleProduct;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const primaryCategory = product.productCategories.nodes[0];

  const crumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
  ];
  if (primaryCategory) {
    crumbs.push({
      label: primaryCategory.name,
      href: `/shop?category=${primaryCategory.slug}`,
    });
  }
  crumbs.push({ label: product.name });

  const galleryImages = product.galleryImages?.nodes ?? [];
  const upsells = product.upsell?.nodes ?? [];
  const related = product.related?.nodes ?? [];

  return (
    <div className="container mx-auto px-4 py-10 md:py-12 max-w-6xl">
      <div className="mb-8">
        <Breadcrumbs items={crumbs} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-start">
        <ProductGallery
          mainImage={product.image}
          galleryImages={galleryImages}
          productName={product.name}
        />
        <ProductBuyBox product={product} />
      </div>

      <ProductAccordions product={product} />

      <RelatedProducts
        upsells={upsells}
        related={related}
        currentProductId={product.id}
      />

      <ProductReviews product={product} />
    </div>
  );
}
