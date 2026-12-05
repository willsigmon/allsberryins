"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import {
  listedCarrierCount,
  publicAgentRoster,
  yearsServingSouthernCalifornia,
} from "@/lib/site-data";

function CountUp({ end, duration = 3.2 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(end);
  const [started, setStarted] = useState(false);
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const node = spanRef.current;
    if (!node || started) return;

    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;

    const startTime = performance.now();
    let frame: number;
    let previous = 0;
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.floor(eased * end);
      if (next !== previous) {
        previous = next;
        setCount(next);
      }
      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [end, duration, started]);

  return <span ref={spanRef}>{count}</span>;
}

export function TrustBar() {
  const t = useTranslations("home.trustBar");
  const stats = [
    {
      end: yearsServingSouthernCalifornia(),
      suffix: "",
      unit: t("yearsUnit"),
      label: t("yearsLabel"),
    },
    {
      end: publicAgentRoster.length,
      suffix: "",
      unit: t("teamUnit"),
      label: t("teamLabel"),
    },
    {
      end: listedCarrierCount,
      suffix: "",
      unit: t("carriersUnit"),
      label: t("carriersLabel"),
    },
  ];

  return (
    <section className="relative overflow-hidden border-y border-black/20 bg-[linear-gradient(90deg,#001033_0%,#001a4d_20%,#00307a_50%,#001a4d_80%,#001033_100%)] py-10">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(0,102,179,0.2),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,rgba(218,41,28,0.06),transparent_50%)]" />
      <div className="relative mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 sm:grid-cols-3 sm:gap-4 sm:px-6 lg:px-8">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.12 }}
            className="flex items-center justify-center gap-5 text-white sm:justify-start"
          >
            <div className="count-reveal font-display text-4xl font-extrabold tabular-nums tracking-tight sm:text-5xl" style={{ textShadow: "0 2px 0 rgba(0,0,0,0.3), 0 4px 12px rgba(0,102,179,0.25), 0 1px 0 rgba(255,255,255,0.08)" }}>
              <CountUp end={stat.end} />
              {stat.suffix}
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-white">{stat.unit}</p>
              <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-white/55">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
