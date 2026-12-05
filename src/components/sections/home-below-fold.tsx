"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

const ReviewTicker = dynamic(() =>
  import("@/components/sections/review-ticker").then((m) => m.ReviewTicker),
);
const TrustBar = dynamic(() =>
  import("@/components/sections/trust-bar").then((m) => m.TrustBar),
);
const ValuePropsSection = dynamic(() =>
  import("@/components/sections/value-props-section").then((m) => m.ValuePropsSection),
);
const FaqSection = dynamic(() =>
  import("@/components/sections/faq-section").then((m) => m.FaqSection),
);
const ProductGridSection = dynamic(() =>
  import("@/components/sections/product-grid-section").then((m) => m.ProductGridSection),
);
const CoverageEvaluationCta = dynamic(() =>
  import("@/components/sections/coverage-evaluation-cta").then((m) => m.CoverageEvaluationCta),
);
const CarrierLogosSection = dynamic(() =>
  import("@/components/sections/carrier-logos-section").then((m) => m.CarrierLogosSection),
);
const TeamSection = dynamic(() =>
  import("@/components/sections/team-section").then((m) => m.TeamSection),
);
const CtaBanner = dynamic(() =>
  import("@/components/sections/cta-banner").then((m) => m.CtaBanner),
);

type HomeBelowFoldProps = {
  expertGuides: ReactNode;
};

export function HomeBelowFold({ expertGuides }: HomeBelowFoldProps) {
  return (
    <>
      <ReviewTicker />
      <TrustBar />
      <ValuePropsSection />
      <FaqSection />
      <ProductGridSection />
      {expertGuides}
      <CoverageEvaluationCta />
      <CarrierLogosSection />
      <TeamSection />
      <CtaBanner />
    </>
  );
}
