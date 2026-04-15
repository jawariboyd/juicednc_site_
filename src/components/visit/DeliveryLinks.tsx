/**
 * DeliveryLinks — renders DoorDash and Uber Eats logo buttons for a single
 * location. Used on the homepage VisitBlock cards, the /visit page
 * LocationSection, and the site Footer.
 *
 * Server component: pure, no hooks. Returns null when both URLs are missing
 * so callers can drop it in unconditionally.
 */
import Image from "next/image";

interface DeliveryLinksProps {
  doorDashUrl?: string;
  uberEatsUrl?: string;
  /**
   * Visual variant tuned to each surface:
   *   - default: visit page (cream surface, ~28px logos in pill chips)
   *   - compact: footer (small, no chip background)
   *   - card:    homepage VisitBlock cards (cream card surface, mid-size)
   */
  variant?: "default" | "compact" | "card";
  /** Used in aria-label so screen readers know which store the link goes to. */
  locationName?: string;
}

const SERVICES = [
  { key: "doordash", src: "/icons/doordash.svg", alt: "DoorDash", label: "DoorDash" },
  { key: "ubereats", src: "/icons/uber-eats.svg", alt: "Uber Eats", label: "Uber Eats" },
] as const;

export default function DeliveryLinks({
  doorDashUrl,
  uberEatsUrl,
  variant = "default",
  locationName,
}: DeliveryLinksProps) {
  const links: Array<{ key: string; src: string; alt: string; label: string; href: string }> = [];
  if (doorDashUrl) links.push({ ...SERVICES[0], href: doorDashUrl });
  if (uberEatsUrl) links.push({ ...SERVICES[1], href: uberEatsUrl });
  if (links.length === 0) return null;

  const containerClass =
    variant === "compact"
      ? "flex flex-wrap items-center gap-3"
      : "flex flex-wrap items-center gap-2";

  const linkClass =
    variant === "compact"
      ? "inline-flex items-center hover:opacity-70 transition-opacity"
      : variant === "card"
      ? "inline-flex items-center bg-white border border-brand-bark/15 hover:border-brand-green hover:shadow-sm transition-all px-3 py-1.5 rounded-sm"
      : "inline-flex items-center bg-white border border-brand-bark/20 hover:border-brand-green hover:shadow-sm transition-all px-3.5 py-2 rounded-sm";

  const logoHeight = variant === "compact" ? 12 : variant === "card" ? 14 : 16;

  return (
    <div className={containerClass}>
      {variant !== "compact" && (
        <span className="text-[11px] uppercase tracking-[0.18em] text-brand-bark/55 mr-1">
          Order
        </span>
      )}
      {links.map((s) => (
        <a
          key={s.key}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={
            locationName
              ? `Order from ${locationName} on ${s.label}`
              : `Order on ${s.label}`
          }
          className={linkClass}
        >
          <Image
            src={s.src}
            alt={s.alt}
            width={logoHeight * 4}
            height={logoHeight}
            style={{ height: logoHeight, width: "auto" }}
            className="object-contain"
          />
        </a>
      ))}
    </div>
  );
}
