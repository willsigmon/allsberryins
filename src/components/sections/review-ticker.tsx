"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef } from "react";

import { reviewQuoteKeys, reviewQuoteSources } from "@/lib/review-sources";

export function ReviewTicker() {
  const t = useTranslations("reviews");
  const tSection = useTranslations("home.reviewsSection");
  const headingId = useId();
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
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.scrollBy({
      left: direction * Math.max(280, Math.round(container.clientWidth * 0.85)),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section aria-labelledby={headingId} className="border-t border-gray-200 bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2
            id={headingId}
            className="font-display text-2xl font-extrabold tracking-tight text-gray-900"
          >
            {tSection("title")}
          </h2>
          <div className="flex shrink-0 gap-2 md:hidden">
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label={tSection("previous")}
              className="editorial-btn inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-900"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label={tSection("next")}
              className="editorial-btn inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-900"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          role="region"
          aria-labelledby={headingId}
          tabIndex={0}
          className="snap-x-mandatory -mx-4 mt-5 flex scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0 md:pb-0"
        >
          {reviews.map((review) => (
            <figure
              key={review.name}
              className="flex w-[84vw] max-w-sm shrink-0 flex-col justify-between rounded-2xl border border-gray-200 p-5 md:w-auto md:max-w-none md:justify-start md:rounded-none md:border-0 md:border-l-2 md:border-blue/40 md:py-1 md:pr-0"
            >
              <blockquote className="text-base leading-7 text-gray-700">
                &ldquo;{review.body}&rdquo;
              </blockquote>
              <figcaption className="mt-4 text-sm text-gray-600">
                <span className="block font-bold text-gray-900">{review.name}</span>
                {tSection("quotedFrom", { source: review.source })}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
