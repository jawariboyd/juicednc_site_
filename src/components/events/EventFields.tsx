/**
 * EventFields — displays ACF custom field data for an event detail page.
 * Server component: renders day/time/location/cost as a definition list
 * plus an optional "Sign up" CTA button.
 */
import type { EventFields as EventFieldsType } from "@/types/event";
import { formatTime, formatDateOnly } from "@/lib/utils/format";
import { formatCadence, normalizeDaysOfWeek } from "@/lib/utils/event-dates";

interface EventFieldsProps {
  fields: EventFieldsType;
}

export default function EventFields({ fields }: EventFieldsProps) {
  const start = formatTime(fields.startTime);
  const end = formatTime(fields.endTime);
  const timeRange = start && end ? `${start} – ${end}` : start;

  const days = normalizeDaysOfWeek(fields.dayOfWeek);
  const hasContent =
    days.length > 0 ||
    fields.eventDate ||
    fields.startTime ||
    fields.location ||
    fields.cost ||
    fields.signUpUrl;

  // One-off events (eventDate set) show the specific date or a range for
  // multi-day runs; otherwise a cadence label like "Every Mon, Wed & Fri".
  const whenLabel = fields.eventDate
    ? fields.endDate && fields.endDate !== fields.eventDate
      ? `${formatDateOnly(fields.eventDate)} – ${formatDateOnly(fields.endDate)}`
      : formatDateOnly(fields.eventDate)
    : days.length > 0
    ? formatCadence(days)
    : null;

  if (!hasContent) return null;

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-6 text-sm">
        {whenLabel && (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-brand-green mb-1">
              When
            </dt>
            <dd className="text-brand-bark font-medium">{whenLabel}</dd>
          </div>
        )}
        {timeRange && (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-brand-green mb-1">
              Time
            </dt>
            <dd className="text-brand-bark font-medium">{timeRange}</dd>
          </div>
        )}
        {fields.location && (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-brand-green mb-1">
              Location
            </dt>
            <dd className="text-brand-bark font-medium">{fields.location}</dd>
          </div>
        )}
        {fields.cost && (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-brand-green mb-1">
              Cost
            </dt>
            <dd className="text-brand-bark font-medium">{fields.cost}</dd>
          </div>
        )}
      </dl>

      {fields.signUpUrl && (
        <a
          href={fields.signUpUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-5 py-2.5 bg-brand-green text-white text-sm font-semibold rounded hover:bg-brand-green-light transition-colors"
        >
          Sign up
        </a>
      )}
    </div>
  );
}
