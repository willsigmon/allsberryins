"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { reviewQuoteKeys, reviewQuoteSources } from "@/lib/review-sources";

export function ReviewTicker() {
  const t = useTranslations("reviews");
  const tSection = useTranslations("home.reviewsSection");
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const reviews = reviewQuoteKeys.slice(0, 3).map((key) => ({
    name: t(`${key}.name`),
    body: t(`${key}.body`),
    source: reviewQuoteSources[key],
  }));

  if (!reviews.length) {
    return null;
  }

  const scrollStrip = (direction: -1 | 1) => {
    const container = scrollerRef.current;
    if (!container) return;
    container.scrollBy({
      left: direction * Math.max(280, Math.round(container.clientWidth * 0.85)),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section
      className="scene-band-seam border-b border-gray-200/80 bg-white py-6"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={scrollerRef}
          role="region"
          aria-label={tSection("title")}
          tabIndex={0}
          className="snap-x-mandatory flex gap-4 overflow-x-auto pb-1 md:grid md:grid-cols-3 md:overflow-visible md:pb-0"
        >
          {reviews.map((review) => (
            <article
              key={review.name}
              className="surface-card flex w-[84vw] max-w-sm shrink-0 flex-col justify-between rounded-2xl border border-gray-200/80 px-5 py-4 md:w-auto md:max-w-none"
            >
              <p className="line-clamp-3 text-sm leading-6 text-gray-700">
                &ldquo;{review.body}&rdquo;
              </p>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-gray-100 pt-2.5">
                <span className="text-xs font-bold text-gray-900">— {review.name}</span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-600">
                  {tSection("quotedFrom", { source: review.source })}
                </span>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-3 flex justify-end gap-2 md:hidden">
          <button
            type="button"
            onClick={() => scrollStrip(-1)}
            aria-label={tSection("previous")}
            className="editorial-btn inline-flex h-11 w-11 items-center justify-center rounded-full text-navy"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip(1)}
            aria-label={tSection("next")}
            className="editorial-btn inline-flex h-11 w-11 items-center justify-center rounded-full text-navy"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
