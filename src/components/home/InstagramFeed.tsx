/**
 * InstagramFeed — official Instagram profile embed for @juicednc_backup.
 *
 * Drops in the blockquote Instagram provides and loads their embed.js
 * lazily so it doesn't block the homepage. The script replaces the
 * blockquote with IG's hosted profile card on mount.
 *
 * Note: this is IG's *profile* embed, not a thumbnail grid. If a grid is
 * desired later, swap this component for a Behold / Graph API widget —
 * the surrounding section chrome stays the same.
 */
"use client";

import Script from "next/script";
import { useEffect } from "react";

interface InstagramGlobal {
  Embeds?: { process: () => void };
}

declare global {
  interface Window {
    instgrm?: InstagramGlobal;
  }
}

export default function InstagramFeed() {
  // Re-process embeds on client navigation (Next.js doesn't re-run <Script> when
  // the component re-mounts via route change within the same session).
  useEffect(() => {
    if (typeof window !== "undefined" && window.instgrm?.Embeds) {
      window.instgrm.Embeds.process();
    }
  }, []);

  return (
    <section className="bg-brand-paper border-b rule">
      <div className="container mx-auto px-6 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">
        {/* Left column — copy */}
        <div className="max-w-xl">
          <p className="eyebrow mb-4 flex items-center gap-3">
            <span className="inline-block w-6 h-px bg-brand-bark/60" />
            @juicednc_backup
          </p>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-brand-bark leading-[1.02]">
            From the shop floor, <span className="italic text-brand-green">in real time.</span>
          </h2>
          <p className="mt-6 text-brand-bark/80 leading-relaxed">
            New blends, behind-the-counter snapshots, herb walks, and the
            occasional shop dog. Follow along — and tag us when you brew
            something good at home.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="https://www.instagram.com/juicednc_backup/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-brand-bark text-brand-cream hover:bg-brand-green transition-colors px-6 py-3 text-xs font-semibold tracking-[0.18em] uppercase"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.2" cy="6.8" r="0.8" fill="currentColor"/></svg>
              Follow on Instagram
            </a>
            <a
              href="https://www.instagram.com/juicednc_backup/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-bark border-b-2 border-brand-bark/40 hover:border-brand-green hover:text-brand-green pb-1 transition-colors"
            >
              See all posts &rarr;
            </a>
          </div>
        </div>

        {/* Right column — IG embed */}
        <div className="flex justify-center md:justify-end">
          {/* Wrapper caps width and lets the blockquote shrink to its parent
              column so narrow phones don't get pushed past the viewport. */}
          <div className="w-full max-w-[540px] mx-auto md:mx-0 md:ml-auto">
          <blockquote
            className="instagram-media"
            data-instgrm-permalink="https://www.instagram.com/juicednc_backup/?utm_source=ig_embed&utm_campaign=loading"
            data-instgrm-version="14"
            style={{
              background: "#FFF",
              border: 0,
              borderRadius: 3,
              boxShadow: "0 0 1px 0 rgba(0,0,0,0.5), 0 1px 10px 0 rgba(0,0,0,0.15)",
              margin: 0,
              maxWidth: "100%",
              width: "100%",
              padding: 0,
            }}
          >
            <a
              href="https://www.instagram.com/juicednc_backup/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none" }}
            >
              View @juicednc_backup on Instagram
            </a>
          </blockquote>
          </div>
        </div>
      </div>

      <Script
        src="https://www.instagram.com/embed.js"
        strategy="lazyOnload"
        onLoad={() => {
          if (typeof window !== "undefined" && window.instgrm?.Embeds) {
            window.instgrm.Embeds.process();
          }
        }}
      />
    </section>
  );
}
