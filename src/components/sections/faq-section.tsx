"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { SectionHeading } from "@/components/ui/section-heading";
import { press } from "@/lib/haptics";
import { cn } from "@/lib/utils";

const faqKeys = ["q1", "q2", "q3", "q4", "q5"] as const;

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="border-b border-gray-200">
      <h3>
        <button
          type="button"
          onClick={() => {
            press();
            setOpen((prev) => !prev);
          }}
          className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left font-display text-lg font-bold text-gray-900 transition-colors hover:text-blue"
          aria-expanded={open}
          aria-controls={panelId}
        >
          {question}
          <ChevronDown
            className={cn(
              "h-5 w-5 shrink-0 text-blue transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              open && "rotate-180",
            )}
            aria-hidden="true"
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
          <p className="pb-5 pr-9 text-base leading-7 text-gray-600">{answer}</p>
        </div>
      </div>
    </div>
  );
}

export function FaqSection() {
  const tSection = useTranslations("home.faq");
  const tFaqs = useTranslations("homeFaqs");

  return (
    <section className="section-muted-bg py-14 sm:py-20" id="faq">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={tSection("title")} align="center" />
        <div className="mt-8 border-t border-gray-200">
          {faqKeys.map((key) => (
            <FaqItem
              key={key}
              question={tFaqs(`${key}.question`)}
              answer={tFaqs(`${key}.answer`)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
