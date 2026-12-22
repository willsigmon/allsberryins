import { useTranslations } from "next-intl";

import {
  listedCarrierCount,
  publicAgentRoster,
  yearsServingSouthernCalifornia,
} from "@/lib/site-data";

export function TrustBar() {
  const t = useTranslations("home.trustBar");
  const stats = [
    { value: yearsServingSouthernCalifornia(), unit: t("yearsUnit"), label: t("yearsLabel") },
    { value: publicAgentRoster.length, unit: t("teamUnit"), label: t("teamLabel") },
    { value: listedCarrierCount, unit: t("carriersUnit"), label: t("carriersLabel") },
  ];

  return (
    <section className="border-y border-black/20 bg-[linear-gradient(90deg,#001033_0%,#001a4d_20%,#00307a_50%,#001a4d_80%,#001033_100%)] py-7 sm:py-9">
      <ul className="mx-auto grid max-w-5xl grid-cols-3 gap-3 px-4 text-white sm:gap-6 sm:px-6 lg:px-8">
        {stats.map((stat) => (
          <li
            key={stat.label}
            className="flex flex-col items-center gap-1 text-center sm:flex-row sm:justify-center sm:gap-4 sm:text-left"
          >
            <span className="font-display text-3xl font-extrabold tabular-nums tracking-tight sm:text-5xl">
              {stat.value}
            </span>
            <span>
              <span className="block text-sm font-bold text-white">{stat.unit}</span>
              <span className="block text-xs leading-4 text-white/80 sm:text-sm">{stat.label}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
