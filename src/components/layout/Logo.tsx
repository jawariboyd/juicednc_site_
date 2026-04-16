/**
 * Logo — brand mark used in Header and Footer.
 *
 * Renders the PNG asset committed at /public/logo/. `tone` picks the dark or
 * light variant so the same component works on cream and bark backgrounds.
 */
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface LogoProps {
  href?: string;
  className?: string;
  tone?: "bark" | "cream";
}

export default function Logo({ href = "/", className, tone = "bark" }: LogoProps) {
  const src = tone === "cream" ? "/logo/white.png" : "/logo/black.png";

  return (
    <Link
      href={href}
      aria-label="Juiced! home"
      className={cn("inline-flex items-center shrink-0", className)}
    >
      <Image
        src={src}
        alt="Juiced!"
        width={220}
        height={140}
        priority
        className="h-16 md:h-20 w-auto"
      />
    </Link>
  );
}
