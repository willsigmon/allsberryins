"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { getIcon } from "@/components/ui/icon-registry";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { press } from "@/lib/haptics";
import { commercialProducts, personalProducts } from "@/lib/site-data";
import { cn } from "@/lib/utils";

export function ProductGridSection() {
  const t = useTranslations("home.productGrid");

  return (
    <section className="section-muted-bg py-14 sm:py-20" id="products">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t("title")} description={t("description")} align="center" />

        <ProductCategory
          id="personal-insurance"
          title={t("personalTitle")}
          description={t("personalDescription")}
          note={t("bundleNote")}
          products={personalProducts}
          isCommercial={false}
        />
        <ProductCategory
          id="commercial-insurance"
          title={t("commercialTitle")}
          description={t("commercialDescription")}
          products={commercialProducts}
          isCommercial
        />
      </div>
    </section>
  );
}

function ProductCategory({
  id,
  title,
  description,
  note,
  products,
  isCommercial,
}: {
  id: string;
  title: string;
  description: string;
  note?: string;
  products: typeof personalProducts;
  isCommercial: boolean;
}) {
  const tProducts = useTranslations("products");

  return (
    <div
      id={id}
      className={cn(
        "scroll-mt-28",
        isCommercial
          ? "-mx-4 mt-10 bg-[linear-gradient(160deg,var(--navy)_0%,#0a3578_55%,#143e7a_100%)] px-4 py-10 sm:mx-0 sm:mt-14 sm:rounded-[2rem] sm:p-10"
          : "mt-10 sm:mt-12",
      )}
    >
      <h3
        className={cn(
          "font-display text-2xl font-extrabold tracking-tight",
          isCommercial ? "text-white" : "text-gray-900",
        )}
      >
        {title}
      </h3>
      <p
        className={cn(
          "mt-2 max-w-3xl text-base leading-7",
          isCommercial ? "text-white/85" : "text-gray-600",
        )}
      >
        {description}
        {note ? ` ${note}` : null}
      </p>
      <ul className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {products.map((product) => {
          const Icon = getIcon(product.icon);
          return (
            <li key={product.slug}>
              <Link
                href={`/quote?product=${product.slug}`}
                onClick={() => {
                  press();
                }}
                className={cn(
                  "group flex h-full items-start gap-4 rounded-2xl border p-4 transition-[border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:p-5",
                  isCommercial
                    ? "border-white/16 bg-white/8 hover:border-gold/50 hover:bg-white/12 focus-visible:ring-white focus-visible:ring-offset-navy"
                    : "border-gray-200 bg-white hover:border-blue/45 hover:bg-blue-light/40 focus-visible:ring-blue",
                )}
              >
                <span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                    isCommercial ? "bg-gold/14 text-gold" : "bg-blue-light text-blue",
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h4
                    className={cn(
                      "flex items-center justify-between gap-2 font-display text-lg font-bold",
                      isCommercial ? "text-white" : "text-gray-900",
                    )}
                  >
                    {tProducts(`${product.slug}.name` as never)}
                    <ArrowRight
                      className={cn(
                        "h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5",
                        isCommercial ? "text-gold" : "text-blue",
                      )}
                      aria-hidden="true"
                    />
                  </h4>
                  <p
                    className={cn(
                      "mt-1 text-sm leading-6",
                      isCommercial ? "text-white/85" : "text-gray-600",
                    )}
                  >
                    {tProducts(`${product.slug}.description` as never)}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
