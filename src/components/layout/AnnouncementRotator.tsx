"use client";

/**
 * Rotates through the active header announcements with a 7-second cadence and
 * a short fade. Single-item arrays render static (no interval, no fade).
 *
 * Rendered inside the utility strip in Header.tsx. The server resolves the
 * array on each request via `resolveActiveAnnouncements`, so freshness is
 * bounded by the route's revalidate window — any rotation here is purely a
 * display concern.
 */

import { useEffect, useState } from "react";

const ROTATION_MS = 7000;
const FADE_MS = 400;

export interface AnnouncementItem {
  text: string;
  key: string;
}

export default function AnnouncementRotator({
  items,
}: {
  items: AnnouncementItem[];
}) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Reset when the set of items changes (e.g. day rollover on revalidation).
    setIndex(0);
    setVisible(true);
  }, [items]);

  useEffect(() => {
    if (items.length <= 1) return;

    const tick = setInterval(() => {
      setVisible(false);
      const swap = setTimeout(() => {
        setIndex((i) => (i + 1) % items.length);
        setVisible(true);
      }, FADE_MS);
      return () => clearTimeout(swap);
    }, ROTATION_MS);

    return () => clearInterval(tick);
  }, [items.length]);

  if (items.length === 0) return null;
  const current = items[Math.min(index, items.length - 1)];

  return (
    <p
      key={current.key}
      className="flex-1 min-w-0 truncate text-center uppercase font-semibold tracking-[0.16em] sm:tracking-[0.2em] text-[0.6rem] sm:text-[0.66rem] px-3 transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
    >
      {current.text}
    </p>
  );
}
