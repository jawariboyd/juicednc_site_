/**
 * HerbGrid — renders a responsive grid of HerbCard components.
 * Server component: maps over a list of herbs and delegates rendering to HerbCard.
 * Passes priority=true to the first 4 cards to optimize LCP image loading.
 */
import type { Herb } from "@/types/herb";
import HerbCard from "./HerbCard";

interface HerbGridProps {
  herbs: Herb[];
}

export default function HerbGrid({ herbs }: HerbGridProps) {
  if (herbs.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        No herbs found.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {herbs.map((herb, index) => (
        <HerbCard
          key={herb.id}
          herb={herb}
          priority={index < 4}
        />
      ))}
    </div>
  );
}
