/**
 * EventFields — displays ACF custom field data for an event detail page.
 * Server component: renders day/time/location/cost as a definition list
 * plus an optional "Sign up" CTA button.
 */
import type { EventFields as EventFieldsType } from "@/types/event";
import { formatTime, formatDateOnly } from "@/lib/utils/format";

interface EventFieldsProps {
  fields: EventFieldsType;
}

export default function EventFields({ fields }: EventFieldsProps) {
  const start = formatTime(fields.startTime);
  const end = formatTime(fields.endTime);
  const timeRange = start && end ? `${start} – ${end}` : start;

  const hasContent =
    fields.dayOfWeek ||
    fields.eventDate ||
    fields.startTime ||
    fields.location ||
    fields.cost ||
    fields.signUpUrl;

  // One-off events (eventDate set) show the specific date; otherwise "Every <day>".
  const whenLabel = fields.eventDate
    ? formatDateOnly(fields.eventDate)
    : fields.dayOfWeek
    ? `Every ${fields.dayOfWeek}`
    : null;

  if (!hasContent) return null;

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-6 text-sm">
        {whenLabel && (
          <div>
            <dt className="text-xs uppercase tracking-wider text-gray-400 mb-0.5">
              When
            </dt>
            <dd className="text-gray-700">{whenLabel}</dd>
          </div>
        )}
        {timeRange && (
          <div>
            <dt className="text-xs uppercase tracking-wider text-gray-400 mb-0.5">
              Time
            </dt>
            <dd className="text-gray-700">{timeRange}</dd>
          </div>
        )}
        {fields.location && (
          <div>
            <dt className="text-xs uppercase tracking-wider text-gray-400 mb-0.5">
              Location
            </dt>
            <dd className="text-gray-700">{fields.location}</dd>
          </div>
        )}
        {fields.cost && (
          <div>
            <dt className="text-xs uppercase tracking-wider text-gray-400 mb-0.5">
              Cost
            </dt>
            <dd className="text-gray-700">{fields.cost}</dd>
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
