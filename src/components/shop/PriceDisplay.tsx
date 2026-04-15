/**
 * PriceDisplay — renders a product's price, handling regular vs sale price display.
 * Server component: pure display, receives raw WooCommerce price strings.
 * Automatically shows a strikethrough regular price when a sale price exists.
 * Uses formatPrice() to strip HTML from WooCommerce price strings.
 */
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface PriceDisplayProps {
  /** Raw current price from WooCommerce (may contain HTML). */
  price: string;
  /** Raw regular (non-sale) price. */
  regularPrice: string;
  /** Raw sale price, null if not on sale. */
  salePrice: string | null;
  /** Controls text size. Defaults to "md". */
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "text-lg font-bold",
  md: "text-base",
  lg: "text-4xl md:text-5xl font-display tracking-tight",
};

export default function PriceDisplay({
  price,
  regularPrice,
  salePrice,
  size = "md",
}: PriceDisplayProps) {
  const isOnSale = Boolean(
    salePrice &&
      formatPrice(salePrice) &&
      formatPrice(salePrice) !== formatPrice(regularPrice)
  );

  return (
    <div className={cn("flex items-baseline gap-2", sizeClasses[size])}>
      {isOnSale ? (
        <>
          <span className="font-semibold text-brand-gold">
            {formatPrice(salePrice!)}
          </span>
          <span className="line-through text-brand-bark/50 text-sm">
            {formatPrice(regularPrice)}
          </span>
        </>
      ) : (
        <span className="font-semibold text-brand-green">
          {formatPrice(price || regularPrice)}
        </span>
      )}
    </div>
  );
}
