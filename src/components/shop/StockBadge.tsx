/**
 * StockBadge — displays a color-coded stock status label for a product.
 * Server component: pure display, receives stock data as props.
 * Optionally shows the remaining quantity when stock is low.
 */
import { formatStockStatus } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface StockBadgeProps {
  status: "IN_STOCK" | "OUT_OF_STOCK" | "ON_BACKORDER";
  /** When provided and low (≤ 5), shows a "X left" warning. */
  quantity?: number | null;
}

export default function StockBadge({ status, quantity }: StockBadgeProps) {
  const isLowStock = status === "IN_STOCK" && quantity != null && quantity <= 5;

  return (
    <span
      className={cn(
        "inline-block text-xs font-medium px-2.5 py-0.5 rounded-full tracking-wide",
        status === "IN_STOCK" && "bg-brand-sage/60 text-brand-green",
        status === "OUT_OF_STOCK" && "bg-brand-bark/10 text-brand-bark",
        status === "ON_BACKORDER" && "bg-brand-gold/15 text-brand-gold"
      )}
    >
      {isLowStock ? `Only ${quantity} left` : formatStockStatus(status)}
    </span>
  );
}
