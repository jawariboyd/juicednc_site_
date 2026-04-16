/**
 * EventsViews — client-side wrapper for the events page with three display
 * modes: calendar (month grid), grid (cards), and list (compact rows).
 *
 * Receives pre-expanded occurrences from the server (one-offs + weekly recurring
 * events expanded across a 6-month window). Each occurrence carries an ISO
 * datetime string, so the component can sort, group, and render without
 * re-running the expansion on the client.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Event } from "@/types/event";
import { formatTime } from "@/lib/utils/format";
import EventCard from "./EventCard";

type View = "calendar" | "grid" | "list";

interface SerializedOccurrence {
  iso: string;
  eventId: string;
}

interface EventsViewsProps {
  events: Event[];
  occurrences: SerializedOccurrence[];
}

interface Occ {
  iso: string;
  date: Date;
  event: Event;
}

export default function EventsViews({ events, occurrences }: EventsViewsProps) {
  const [view, setView] = useState<View>("calendar");

  // Calendar view is desktop-only — kick mobile viewers to list.
  useEffect(() => {
    const mql = window.matchMedia("(max-width: 639px)");
    const apply = () => {
      if (mql.matches) {
        setView((v) => (v === "calendar" ? "list" : v));
      }
    };
    apply();
    mql.addEventListener("change", apply);
    return () => mql.removeEventListener("change", apply);
  }, []);

  const eventMap = useMemo(() => {
    const m = new Map<string, Event>();
    for (const e of events) m.set(e.id, e);
    return m;
  }, [events]);

  const occs: Occ[] = useMemo(
    () =>
      occurrences
        .map((o) => {
          const event = eventMap.get(o.eventId);
          if (!event) return null;
          return { iso: o.iso, date: new Date(o.iso), event };
        })
        .filter((x): x is Occ => x !== null),
    [occurrences, eventMap],
  );

  if (events.length === 0) {
    return <div className="text-center py-16 text-gray-500">No events found.</div>;
  }

  return (
    <div>
      <ViewToggle view={view} onChange={setView} />
      {view === "calendar" && <CalendarView occs={occs} />}
      {view === "grid" && <GridView occs={occs} />}
      {view === "list" && <ListView occs={occs} />}
    </div>
  );
}

function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const btn = (v: View, label: string, extraClass = "") => (
    <button
      key={v}
      type="button"
      onClick={() => onChange(v)}
      className={`px-4 py-2 text-sm font-medium uppercase tracking-wide transition-colors border rule ${
        view === v
          ? "bg-brand-green text-white border-brand-green"
          : "bg-white text-brand-bark border-gray-300 hover:border-brand-green hover:text-brand-green"
      } ${extraClass}`}
      aria-pressed={view === v}
    >
      {label}
    </button>
  );

  return (
    <div className="flex gap-2 mb-6" role="group" aria-label="Select view">
      {btn("calendar", "Calendar", "hidden sm:inline-block")}
      {btn("grid", "Grid")}
      {btn("list", "List")}
    </div>
  );
}

// ── Grid view ────────────────────────────────────────────────────────────

/** Sunday 00:00 local of the week containing `d`. */
function startOfWeek(d: Date): Date {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - s.getDay());
  return s;
}

function GridView({ occs }: { occs: Occ[] }) {
  const [weekStart, setWeekStart] = useState<Date>(() => startOfWeek(new Date()));

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const weekOccs = occs.filter((o) => o.date >= weekStart && o.date < weekEnd);
  const prevWeekStart = new Date(weekStart);
  prevWeekStart.setDate(prevWeekStart.getDate() - 7);
  const hasPrev = occs.some((o) => o.date >= prevWeekStart && o.date < weekStart);
  const hasNext = occs.some((o) => o.date >= weekEnd);

  const label = `${weekStart.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })} – ${new Date(weekEnd.getTime() - 1).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;

  const prev = () => {
    const p = new Date(weekStart);
    p.setDate(p.getDate() - 7);
    setWeekStart(p);
  };
  const next = () => {
    const n = new Date(weekStart);
    n.setDate(n.getDate() + 7);
    setWeekStart(n);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={prev}
          disabled={!hasPrev}
          className="px-3 py-1 text-sm border rule border-gray-300 hover:border-brand-green hover:text-brand-green disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-300 disabled:hover:text-inherit"
        >
          ← Prev week
        </button>
        <h3 className="text-lg font-display text-brand-bark">{label}</h3>
        <button
          type="button"
          onClick={next}
          disabled={!hasNext}
          className="px-3 py-1 text-sm border rule border-gray-300 hover:border-brand-green hover:text-brand-green disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-300 disabled:hover:text-inherit"
        >
          Next week →
        </button>
      </div>

      {weekOccs.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No events scheduled this week.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {weekOccs.map((o, i) => (
            <EventCard
              key={`${o.event.id}-${o.iso}`}
              event={o.event}
              priority={i < 4}
              occurrenceIso={o.iso}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── List view ────────────────────────────────────────────────────────────

function ListView({ occs }: { occs: Occ[] }) {
  if (occs.length === 0) {
    return <div className="text-center py-10 text-gray-500">No upcoming events.</div>;
  }

  // Group by month header.
  const groups = new Map<string, Occ[]>();
  for (const o of occs) {
    const key = o.date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(o);
  }

  return (
    <div className="space-y-8">
      {Array.from(groups.entries()).map(([month, rows]) => (
        <section key={month}>
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-green mb-3">
            {month}
          </h3>
          <ul className="divide-y divide-gray-200 border-t border-b border-gray-200">
            {rows.map((o) => {
              const fields = o.event.eventFields;
              const dayNum = o.date.getDate();
              const dayName = o.date.toLocaleDateString("en-US", { weekday: "short" });
              const time = formatTime(fields?.startTime);
              return (
                <li key={`${o.event.id}-${o.iso}`}>
                  <Link
                    href={`/events/${o.event.slug}`}
                    className="flex items-center gap-4 py-3 px-2 hover:bg-brand-cream/60 transition-colors"
                  >
                    <div className="flex flex-col items-center w-14 shrink-0 text-brand-green">
                      <span className="text-xs uppercase tracking-wide">{dayName}</span>
                      <span className="text-2xl font-display leading-none">{dayNum}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-brand-bark truncate">
                        {o.event.title}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {time}
                        {fields?.location && <> · {fields.location}</>}
                      </p>
                    </div>
                    <span aria-hidden="true" className="text-brand-bark/40">→</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

// ── Calendar view ────────────────────────────────────────────────────────

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function CalendarView({ occs }: { occs: Occ[] }) {
  const [cursor, setCursor] = useState<Date>(() => startOfMonth(new Date()));

  // Bucket occurrences by YYYY-MM-DD for O(1) day lookup.
  const byDay = useMemo(() => {
    const m = new Map<string, Occ[]>();
    for (const o of occs) {
      const key = `${o.date.getFullYear()}-${String(o.date.getMonth() + 1).padStart(
        2,
        "0",
      )}-${String(o.date.getDate()).padStart(2, "0")}`;
      if (!m.has(key)) m.set(key, []);
      m.get(key)!.push(o);
    }
    return m;
  }, [occs]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthLabel = cursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(today.getDate()).padStart(2, "0")}`;

  const cells: Array<{ day: number | null; key: string | null }> = [];
  for (let i = 0; i < firstDow; i++) cells.push({ day: null, key: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ day: d, key });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null, key: null });

  const prev = () => setCursor(new Date(year, month - 1, 1));
  const next = () => setCursor(new Date(year, month + 1, 1));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={prev}
          className="px-3 py-1 text-sm border rule border-gray-300 hover:border-brand-green hover:text-brand-green"
        >
          ← Prev
        </button>
        <h3 className="text-lg font-display text-brand-bark">{monthLabel}</h3>
        <button
          type="button"
          onClick={next}
          className="px-3 py-1 text-sm border rule border-gray-300 hover:border-brand-green hover:text-brand-green"
        >
          Next →
        </button>
      </div>

      <div className="grid grid-cols-7 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="py-2 text-center">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 border-l border-t border-gray-200">
        {cells.map((cell, i) => {
          const dayOccs = cell.key ? byDay.get(cell.key) ?? [] : [];
          const isToday = cell.key === todayKey;
          return (
            <div
              key={i}
              className={`min-h-[110px] border-r border-b border-gray-200 p-1.5 text-xs ${
                cell.day === null ? "bg-gray-50" : "bg-white"
              } ${isToday ? "ring-2 ring-inset ring-brand-green/60" : ""}`}
            >
              {cell.day !== null && (
                <>
                  <div
                    className={`text-right mb-1 ${
                      isToday
                        ? "font-semibold text-brand-green"
                        : "text-brand-bark/80"
                    }`}
                  >
                    {cell.day}
                  </div>
                  <ul className="space-y-1">
                    {dayOccs.slice(0, 3).map((o) => {
                      const cat = o.event.eventCategories.nodes[0];
                      const color = cat?.categoryAppearance?.color;
                      const icon = cat?.categoryAppearance?.icon;
                      return (
                        <li key={`${o.event.id}-${o.iso}`}>
                          <Link
                            href={`/events/${o.event.slug}`}
                            className="flex items-center gap-1 truncate rounded px-1 py-0.5 transition-colors hover:brightness-95"
                            style={
                              color
                                ? { backgroundColor: `${color}26`, color }
                                : undefined
                            }
                            title={`${o.event.title}${
                              o.event.eventFields?.startTime
                                ? ` · ${formatTime(o.event.eventFields.startTime)}`
                                : ""
                            }`}
                          >
                            {icon && (
                              <span aria-hidden="true" className="shrink-0">
                                {icon}
                              </span>
                            )}
                            <span
                              className={`truncate ${
                                color ? "" : "bg-brand-green/10 text-brand-green"
                              }`}
                            >
                              {o.event.title}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                    {dayOccs.length > 3 && (
                      <li className="text-[10px] text-gray-500">
                        +{dayOccs.length - 3} more
                      </li>
                    )}
                  </ul>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
