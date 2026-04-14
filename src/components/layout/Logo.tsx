/**
 * Logo — brand mark used in Header and Footer.
 *
 * Renders /public/logo.svg when provided; otherwise falls back to a styled
 * "Juiced!" wordmark typeset in the display serif so the page never breaks
 * before the client uploads their asset.
 */
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { existsSync } from "fs";
import { join } from "path";

interface LogoProps {
  href?: string;
  className?: string;
  tone?: "bark" | "cream";
}

const LOGO_PATH = "/logo.svg";

export default function Logo({ href = "/", className, tone = "bark" }: LogoProps) {
  // Resolved at build/render time on the server — no runtime cost in the browser.
  const hasLogo =
    typeof process !== "undefined" &&
    existsSync(join(process.cwd(), "public", "logo", "black.png"));

  const color = tone === "cream" ? "text-brand-cream" : "text-brand-bark";

  const content = hasLogo ? (
    <Image
      src={"/logo/black.png"}
      alt="Juiced!"
      width={220}
      height={140}
      priority
      className="h-16 md:h-20 w-auto"
    />
  ) : (
    <span
      className={cn(
        "font-display text-[2.75rem] md:text-[3.5rem] leading-none tracking-tight",
        color
      )}
      style={{ fontVariationSettings: '"SOFT" 100, "opsz" 144' }}
    >
      Juiced
      <span className="text-brand-green">!</span>
    </span>
  );

  return (
    <Link
      href={href}
      aria-label="Juiced! home"
      className={cn("inline-flex items-center shrink-0", className)}
    >
      {content}
    </Link>
  );
}
