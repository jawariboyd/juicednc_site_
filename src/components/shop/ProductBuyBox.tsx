/**
 * ProductBuyBox — holds the quantity state and renders the purchase controls:
 * categories, name, rating summary, price/stock, short description,
 * quantity stepper + add-to-cart, and shipping/returns trust cues.
 * Client component because it owns quantity state shared between the
 * stepper and the add-to-cart mutation.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import type { SimpleProduct } from "@/types/product";
import PriceDisplay from "./PriceDisplay";
import StockBadge from "./StockBadge";
import AddToCartButton from "./AddToCartButton";
import ProductBuyBoxAccordions from "./ProductBuyBoxAccordions";
import QuantityStepper from "@/components/ui/QuantityStepper";
import StarRating from "@/components/ui/StarRating";

interface ProductBuyBoxProps {
  product: SimpleProduct;
}

export default function ProductBuyBox({ product }: ProductBuyBoxProps) {
  const [quantity, setQuantity] = useState(1);

  const maxQty = product.stockQuantity ?? null;
  const reviewCount = product.reviewCount ?? 0;
  const rating = product.averageRating ?? 0;

  return (
    <div className="space-y-6">
      {product.productCategories.nodes.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {product.productCategories.nodes.map((cat) => (
            <span key={cat.slug} className="eyebrow">
              {cat.name}
            </span>
          ))}
        </div>
      )}

      <h1 className="font-display text-4xl md:text-5xl leading-[1.05] text-brand-bark">
        {product.name}
      </h1>

      {product.shortDescription && (
        <div
          className="text-brand-ink/80 leading-relaxed prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: product.shortDescription }}
        />
      )}

      {reviewCount > 0 && (
        <a
          href="#reviews"
          className="inline-flex items-center gap-2 text-sm text-brand-bark/70 hover:text-brand-green transition-colors"
        >
          <StarRating rating={rating} size={14} />
          <span>
            {rating.toFixed(1)} ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
          </span>
        </a>
      )}

      <div className="flex items-center gap-4">
        <PriceDisplay
          price={product.price}
          regularPrice={product.regularPrice}
          salePrice={product.salePrice}
          size="lg"
        />
        <StockBadge status={product.stockStatus} quantity={product.stockQuantity} />
      </div>

      <div className="flex items-center gap-4 pt-2">
        <span className="eyebrow">Qty</span>
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          min={1}
          max={maxQty}
          disabled={product.stockStatus === "OUT_OF_STOCK"}
        />
      </div>

      <AddToCartButton
        productId={product.databaseId}
        productName={product.name}
        stockStatus={product.stockStatus}
        quantity={quantity}
      />

      <ProductBuyBoxAccordions product={product} />

      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t rule text-xs text-brand-bark/75">
        <TrustCue
          icon={
            <path d="M2 7h14l2 4v4h-2a2 2 0 11-4 0H8a2 2 0 11-4 0H2V7z M16 7l2 4" />
          }
          title="Free shipping"
          detail="On orders over $50"
        />
        <TrustCue
          icon={
            <path d="M4 4h12v12H4z M8 9l2 2 4-4" />
          }
          title="30-day returns"
          detail="Hassle-free"
        />
        <TrustCue
          icon={
            <path d="M10 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L10 14.3 5.2 16.9l.9-5.4L2.2 7.7l5.4-.8L10 2z" />
          }
          title="Small batch"
          detail="Crafted with care"
        />
      </ul>

      <p className="text-xs text-brand-bark/60">
        Questions?{" "}
        <Link href="/contact" className="underline hover:text-brand-green">
          Contact us
        </Link>
      </p>
    </div>
  );
}

function TrustCue({
  icon,
  title,
  detail,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
}) {
  return (
    <li className="flex items-start gap-2">
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-brand-green shrink-0 mt-0.5"
        aria-hidden="true"
      >
        {icon}
      </svg>
      <span className="flex flex-col leading-tight">
        <span className="font-medium text-brand-bark">{title}</span>
        <span>{detail}</span>
      </span>
    </li>
  );
}
