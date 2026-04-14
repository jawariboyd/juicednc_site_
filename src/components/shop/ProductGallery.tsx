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
/** Horizontal pixels required to register a swipe as a navigation gesture. */
const SWIPE_THRESHOLD = 50;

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
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  function goNext() {
    if (allImages.length < 2) return;
    setActiveIndex((i) => (i + 1) % allImages.length);
  }
  function goPrev() {
    if (allImages.length < 2) return;
    setActiveIndex((i) => (i - 1 + allImages.length) % allImages.length);
  }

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

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    swipeStart.current = { x: e.clientX, y: e.clientY };
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return;
    if (dx < 0) goNext();
    else goPrev();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (allImages.length < 2) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={containerRef}
        onMouseEnter={() => active && setZooming(true)}
        onMouseLeave={() => setZooming(false)}
        onMouseMove={handleMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-label={`${productName} image gallery. Use arrow keys to navigate.`}
        aria-roledescription="carousel"
        className="group relative aspect-square bg-brand-cream rounded-sm overflow-hidden border border-brand-bark/15 cursor-zoom-in select-none touch-pan-y focus:outline-none focus:ring-2 focus:ring-brand-green"
      >
        {active ? (
          <Image
            key={active.sourceUrl}
            src={active.sourceUrl}
            alt={active.altText || productName}
            fill
            className="object-contain transition-transform duration-500 ease-out"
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

        {allImages.length > 1 && (
          <>
            <ArrowButton direction="prev" onClick={goPrev} />
            <ArrowButton direction="next" onClick={goNext} />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-brand-bark/80 text-white text-[11px] tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">
              {activeIndex + 1} / {allImages.length}
            </div>
          </>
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

function ArrowButton({
  direction,
  onClick,
}: {
  direction: "prev" | "next";
  onClick: () => void;
}) {
  const isPrev = direction === "prev";
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={isPrev ? "Previous image" : "Next image"}
      className={`absolute top-1/2 -translate-y-1/2 ${
        isPrev ? "left-3" : "right-3"
      } w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm text-brand-bark shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-white transition-opacity cursor-pointer`}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d={isPrev ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5"}
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
