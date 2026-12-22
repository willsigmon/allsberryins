import { useTranslations } from "next-intl";

import { getIcon } from "@/components/ui/icon-registry";
import { SectionHeading } from "@/components/ui/section-heading";

type ValuePropKey = "seamless" | "personalized" | "expert" | "topRated";
const valuePropKeys: ValuePropKey[] = ["seamless", "personalized", "expert", "topRated"];
const valuePropIcons: Record<ValuePropKey, Parameters<typeof getIcon>[0]> = {
  seamless: "shieldCheck",
  personalized: "slidersHorizontal",
  expert: "users",
  topRated: "star",
};

export function ValuePropsSection() {
  const tSection = useTranslations("home.valueProps");
  const tItems = useTranslations("valueProps");

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
        <SectionHeading title={tSection("title")} />
        <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2 sm:gap-y-8">
          {valuePropKeys.map((key) => {
            const Icon = getIcon(valuePropIcons[key]);
            return (
              <li key={key} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-light text-blue">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-gray-900">
                    {tItems(`${key}.title`)}
                  </h3>
                  <p className="mt-1 text-base leading-7 text-gray-600">
                    {tItems(`${key}.description`)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
