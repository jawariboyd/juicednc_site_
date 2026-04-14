/**
 * QuantityStepper — controlled numeric stepper with min/max clamping.
 * Client component. Parent owns the state; we call onChange with the clamped value.
 */
"use client";

interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  /** Upper bound (inclusive). If null/undefined, no upper limit is enforced. */
  max?: number | null;
  disabled?: boolean;
  label?: string;
}

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  disabled = false,
  label = "Quantity",
}: QuantityStepperProps) {
  const clamp = (n: number) => {
    if (Number.isNaN(n)) return min;
    if (n < min) return min;
    if (typeof max === "number" && n > max) return max;
    return n;
  };

  const dec = () => onChange(clamp(value - 1));
  const inc = () => onChange(clamp(value + 1));

  const decDisabled = disabled || value <= min;
  const incDisabled = disabled || (typeof max === "number" && value >= max);

  return (
    <div className="inline-flex items-center rounded-full border border-brand-bark/25 overflow-hidden">
      <button
        type="button"
        onClick={dec}
        disabled={decDisabled}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className="w-10 h-10 flex items-center justify-center text-brand-bark hover:bg-brand-cream disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(clamp(parseInt(e.target.value, 10)))}
        min={min}
        max={max ?? undefined}
        disabled={disabled}
        aria-label={label}
        className="w-12 h-10 text-center text-sm text-brand-bark bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={inc}
        disabled={incDisabled}
        aria-label={`Increase ${label.toLowerCase()}`}
        className="w-10 h-10 flex items-center justify-center text-brand-bark hover:bg-brand-cream disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
