/**
 * WriteReviewButton — opens an inline review form and submits via
 * the WPGraphQL writeReview mutation. Reviews typically require WP
 * moderation, so on success we show a thank-you state (rather than
 * optimistically rendering the review inline).
 */
"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { WRITE_REVIEW } from "@/lib/queries/reviews";

interface WriteReviewButtonProps {
  productId: number;
  productName: string;
}

type Status = "idle" | "open" | "submitting" | "success" | "error";

export default function WriteReviewButton({ productId, productName }: WriteReviewButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [rating, setRating] = useState(5);
  const [author, setAuthor] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [writeReview] = useMutation(WRITE_REVIEW);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage(null);
    writeReview({
      variables: {
        commentOn: productId,
        content,
        author,
        authorEmail: email,
        rating,
      },
      onCompleted: () => setStatus("success"),
      onError: (err: Error) => {
        setErrorMessage(err.message || "Could not submit review.");
        setStatus("error");
      },
    });
  }

  if (status === "idle") {
    return (
      <button
        type="button"
        onClick={() => setStatus("open")}
        className="inline-flex items-center justify-center py-2.5 px-5 rounded-full border border-brand-bark/25 text-sm text-brand-bark hover:bg-brand-cream transition-colors"
      >
        Write a Review
      </button>
    );
  }

  if (status === "success") {
    return (
      <div className="rounded-sm border border-brand-green/40 bg-brand-green/5 p-5 text-sm text-brand-bark">
        Thanks for reviewing <strong>{productName}</strong>. Your review is awaiting
        moderation and will appear once approved.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
      <div className="flex items-center gap-2">
        <span className="eyebrow mr-2">Your rating</span>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            className="p-0.5"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 20 20"
              className={n <= rating ? "text-brand-gold" : "text-brand-bark/25"}
              fill="currentColor"
            >
              <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L10 14.77 4.8 17.5l.99-5.78L1.58 7.62l5.82-.85L10 1.5z" />
            </svg>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="eyebrow">Name</span>
          <input
            type="text"
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="border border-brand-bark/25 rounded-sm px-3 py-2 focus:outline-none focus:border-brand-green"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="eyebrow">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-brand-bark/25 rounded-sm px-3 py-2 focus:outline-none focus:border-brand-green"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        <span className="eyebrow">Review</span>
        <textarea
          required
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="border border-brand-bark/25 rounded-sm px-3 py-2 focus:outline-none focus:border-brand-green resize-y"
        />
      </label>

      {errorMessage && (
        <p role="alert" className="text-xs text-red-600">
          {errorMessage}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="py-2.5 px-6 rounded-full bg-brand-green text-white text-sm uppercase tracking-[0.18em] font-semibold hover:bg-brand-green-light transition-colors disabled:opacity-60"
        >
          {status === "submitting" ? "Submitting…" : "Submit Review"}
        </button>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="text-sm text-brand-bark/70 hover:text-brand-bark"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
