/**
 * HerbFields — displays ACF custom field data for a herb detail page.
 * Server component: renders structured sections for each ACF field group.
 * Uses showAll=false (default) to hide cautions and usage notes on card-level previews.
 *
 * Field sections rendered (when data exists):
 *   Latin Name, Origin, Benefits, Preparation Methods, Usage Notes, Cautions
 */
import type { HerbFields as HerbFieldsType } from "@/types/herb";

interface HerbFieldsProps {
  fields: HerbFieldsType;
  /** When false (default), hides cautions and usageNotes. Set to true for detail pages. */
  showAll?: boolean;
}

export default function HerbFields({ fields, showAll = false }: HerbFieldsProps) {
  const hasContent =
    fields.latinName ||
    fields.origin ||
    fields.benefits ||
    fields.preparationMethods?.length ||
    (showAll && (fields.usageNotes || fields.cautions));

  if (!hasContent) return null;

  return (
    <div className="space-y-6">
      {/* Latin Name + Origin — displayed inline */}
      {(fields.latinName || fields.origin) && (
        <div className="flex flex-wrap gap-6 text-sm">
          {fields.latinName && (
            <div>
              <dt className="text-xs uppercase tracking-wider text-gray-400 mb-0.5">
                Latin Name
              </dt>
              <dd className="italic text-gray-700">{fields.latinName}</dd>
            </div>
          )}
          {fields.origin && (
            <div>
              <dt className="text-xs uppercase tracking-wider text-gray-400 mb-0.5">
                Origin
              </dt>
              <dd className="text-gray-700">{fields.origin}</dd>
            </div>
          )}
        </div>
      )}

      {/* Benefits */}
      {fields.benefits && (
        <div>
          <h3 className="text-sm font-semibold text-brand-bark mb-2">
            Benefits
          </h3>
          <div
            className="text-sm text-gray-600 leading-relaxed prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: fields.benefits }}
          />
        </div>
      )}

      {/* Preparation Methods */}
      {fields.preparationMethods && fields.preparationMethods.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-brand-bark mb-2">
            Preparation Methods
          </h3>
          <ul className="list-disc list-inside space-y-1">
            {fields.preparationMethods.map((method, i) => (
              <li key={i} className="text-sm text-gray-600">
                {method}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Usage Notes — shown only on detail pages */}
      {showAll && fields.usageNotes && (
        <div>
          <h3 className="text-sm font-semibold text-brand-bark mb-2">
            Usage Notes
          </h3>
          <div
            className="text-sm text-gray-600 leading-relaxed prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: fields.usageNotes }}
          />
        </div>
      )}

      {/* Cautions — shown only on detail pages with a yellow warning style */}
      {showAll && fields.cautions && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-yellow-800 mb-2">
            Cautions
          </h3>
          <div
            className="text-sm text-yellow-700 leading-relaxed prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: fields.cautions }}
          />
        </div>
      )}
    </div>
  );
}
