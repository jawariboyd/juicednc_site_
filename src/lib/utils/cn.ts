/**
 * Utility for merging Tailwind CSS class names conditionally.
 * Filters out falsy values and joins the rest with a space.
 *
 * Usage:
 *   cn("base-class", isActive && "active-class", variant === "large" && "text-lg")
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
