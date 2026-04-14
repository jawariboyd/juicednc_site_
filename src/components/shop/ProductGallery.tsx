/**
 * ProductGallery — main product image with clickable thumbnail strip.
 * Client component so clicking a thumbnail swaps the main image without
 * a page refresh. Falls back to single-image layout if there are no
 * gallery images, and to a "no image" placeholder if there's no main image.
 */
"use client";

import Image from "next/image";
import { useState, useMemo, useRef } from "react";
import type { ProductImage, GalleryImage } from "@/types/product";

/** Magnification multiplier for the hover zoom (e.g. 2.5x). */
const ZOOM_LEVEL = 2.5;

interface ProductGalleryProps {
  mainImage: ProductImage | null;
  galleryImages: GalleryImage[];
  productName: string;
}

export default function ProductGallery({
  mainImage,
  galleryImages,
  productName,
}: ProductGalleryProps) {
  const allImages = useMemo(() => {
    const list: Array<{ id: string; sourceUrl: string; altText: string }> = [];
    if (mainImage) {
      list.push({ id: "main", sourceUrl: mainImage.sourceUrl, altText: mainImage.altText });
    }
    for (const img of galleryImages) {
      if (img.sourceUrl !== mainImage?.sourceUrl) {
        list.push(img);
      }
    }
    return list;
  }, [mainImage, galleryImages]);

  const [activeIndex, setActiveIndex] = useState(0);
  const active = allImages[activeIndex];

  const containerRef = useRef<HTMLDivElement>(null);
  const [zooming, setZooming] = useState(false);
  const [origin, setOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={containerRef}
        onMouseEnter={() => active && setZooming(true)}
        onMouseLeave={() => setZooming(false)}
        onMouseMove={handleMove}
        className="relative aspect-square bg-brand-cream rounded-sm overflow-hidden border border-brand-bark/15 cursor-zoom-in select-none"
      >
        {active ? (
          <Image
            key={active.sourceUrl}
            src={active.sourceUrl}
            alt={active.altText || productName}
            fill
            className="object-contain transition-transform duration-150 ease-out"
            sizes="(max-width: 768px) 100vw, 50vw"
            style={{
              transform: zooming ? `scale(${ZOOM_LEVEL})` : "scale(1)",
              transformOrigin: `${origin.x}% ${origin.y}%`,
            }}
            draggable={false}
            priority
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-brand-bark/50 text-sm">
            No image available
          </div>
        )}
      </div>

      {allImages.length > 1 && (
        <div aria-label="Product image thumbnails" className="flex gap-3 flex-wrap">
          {allImages.map((img, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={img.id + i}
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={`View image ${i + 1}`}
                aria-pressed={isActive}
                className={`relative w-20 h-20 rounded-sm overflow-hidden border transition-all ${
                  isActive
                    ? "border-brand-green ring-1 ring-brand-green"
                    : "border-brand-bark/15 hover:border-brand-bark/40"
                }`}
              >
                <Image
                  src={img.sourceUrl}
                  alt={img.altText || `${productName} thumbnail ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
