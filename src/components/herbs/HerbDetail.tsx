/**
 * HerbDetail — full herb detail layout for the /herbs/[slug] page.
 * Server component: composes the featured image, herb content, HerbFields (ACF data),
 * and RelatedProductLinks into a two-column page layout.
 */
import Image from "next/image";
import type { Herb } from "@/types/herb";
import HerbFields from "./HerbFields";
import RelatedProductLinks from "./RelatedProductLinks";

interface HerbDetailProps {
  herb: Herb;
}

export default function HerbDetail({ herb }: HerbDetailProps) {
  const relatedProducts =
    herb.herbFields?.relatedProducts?.nodes ?? [];

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        {/* Featured image */}
        <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
          {herb.featuredImage ? (
            <Image
              src={herb.featuredImage.node.sourceUrl}
              alt={herb.featuredImage.node.altText || herb.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              No image available
            </div>
          )}
        </div>

        {/* Herb info */}
        <div className="space-y-6">
          {/* Categories */}
          {herb.herbCategories.nodes.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {herb.herbCategories.nodes.map((cat) => (
                <span
                  key={cat.slug}
                  className="text-xs text-gray-500 uppercase tracking-wider"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-3xl font-bold text-brand-bark">{herb.title}</h1>

          {/* ACF fields (latin name, origin, benefits, prep methods, usage notes, cautions) */}
          {herb.herbFields && (
            <HerbFields fields={herb.herbFields} showAll />
          )}

          {/* Main content (WP editor content) */}
          {herb.content && (
            <div className="border-t border-gray-200 pt-6">
              <div
                className="text-gray-600 leading-relaxed prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: herb.content }}
              />
            </div>
          )}

          {/* Related products */}
          {relatedProducts.length > 0 && (
            <RelatedProductLinks products={relatedProducts} />
          )}
        </div>
      </div>
    </div>
  );
}
