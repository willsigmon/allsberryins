"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { press } from "@/lib/haptics";
import { cn } from "@/lib/utils";

const faqKeys = ["q1", "q2", "q3", "q4", "q5"] as const;

function FaqItem({ faq, index }: { faq: { question: string; answer: string }; index: number }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.3, ease: "easeOut", delay: index * 0.05 }}
      className="card-elevated rounded-[1.5rem] border border-gray-200/80"
    >
      <h3>
        <button
          type="button"
          onClick={() => { press(); setOpen((prev) => !prev); }}
          className="flex w-full items-center justify-between gap-4 p-6 text-left"
          aria-expanded={open}
          aria-controls={panelId}
        >
          <span className="min-w-0 font-display text-xl font-bold text-gray-900">{faq.question}</span>
          <ChevronDown
            className={cn(
              "h-5 w-5 shrink-0 text-blue transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              open && "rotate-180",
            )}
          />
        </button>
      </h3>
      <div
        id={panelId}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <p className="px-6 pb-6 text-sm leading-7 text-gray-600">{faq.answer}</p>
        </div>
      </div>
    </motion.article>
  );
}

export function FaqSection() {
  const tSection = useTranslations("home.faq");
  const tFaqs = useTranslations("homeFaqs");
  const faqs = faqKeys.map((key) => ({
    question: tFaqs(`${key}.question`),
    answer: tFaqs(`${key}.answer`),
  }));

  return (
    <section className="grain-overlay relative overflow-hidden bg-[linear-gradient(180deg,var(--gray-50)_0%,var(--white)_40%,var(--gray-50)_100%)] py-20 sm:py-24" id="faq">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={tSection("eyebrow")}
          title={tSection("title")}
          description={tSection("description")}
          align="center"
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-4">
            {faqs.map((faq, index) => (
              <FaqItem key={faq.question} faq={faq} index={index} />
            ))}
          </div>

          <div className="surface-card-strong rounded-[1.75rem] border border-blue/15 p-8 shadow-card">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue">
              {tSection("fastPathEyebrow")}
            </p>
            <h3 className="mt-4 font-display text-3xl font-extrabold text-gray-900">
              {tSection("fastPathHeading")}
            </h3>
            <p className="mt-4 text-base leading-8 text-gray-600">
              {tSection("fastPathBody")}
            </p>
            <div className="mt-8 grid gap-3">
              <Link
                href="/quote?product=business"
                className="editorial-btn inline-flex items-center justify-between rounded-2xl px-5 py-4 text-sm font-bold text-gray-900"
              >
                {tSection("startQuoteCta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/evidence-of-insurance"
                className="editorial-btn inline-flex items-center justify-between rounded-2xl px-5 py-4 text-sm font-bold text-gray-900"
              >
                {tSection("requestProofCta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
