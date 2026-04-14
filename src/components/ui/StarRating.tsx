/**
 * StarRating — renders five stars filled proportionally to a 0–5 rating.
 * Server component. Uses an SVG mask + linear-gradient trick so fractional
 * ratings (e.g. 4.3) render as a partial fill, not a rounded star count.
 */

interface StarRatingProps {
  /** 0–5 numeric rating. Values outside range are clamped. */
  rating: number;
  /** Star size in px. Default 16. */
  size?: number;
  /** Optional accessible label; falls back to "X out of 5 stars". */
  ariaLabel?: string;
}

export default function StarRating({ rating, size = 16, ariaLabel }: StarRatingProps) {
  const clamped = Math.max(0, Math.min(5, rating || 0));
  const percent = (clamped / 5) * 100;
  const label = ariaLabel ?? `${clamped.toFixed(1)} out of 5 stars`;

  return (
    <span
      role="img"
      aria-label={label}
      className="inline-flex items-center"
      style={{ height: size }}
    >
      <span className="relative inline-block" style={{ width: size * 5, height: size }}>
        {/* Empty stars (background) */}
        <StarRow size={size} className="text-brand-bark/20" />
        {/* Filled overlay clipped to percent */}
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${percent}%` }}
        >
          <StarRow size={size} className="text-brand-gold" />
        </span>
      </span>
    </span>
  );
}

function StarRow({ size, className }: { size: number; className: string }) {
  return (
    <span className={`flex ${className}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 20 20"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L10 14.77 4.8 17.5l.99-5.78L1.58 7.62l5.82-.85L10 1.5z" />
        </svg>
      ))}
    </span>
  );
}
