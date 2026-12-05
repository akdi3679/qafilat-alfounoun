"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { WorldMap } from "@/components/shared/WorldMap";
import { coverageCities, mapLinkUrl } from "@/data/map";
import { brand, type Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

export function MapSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.map");
  const rtl = locale === "ar";

  const cityLines = useMemo(() => {
    const lines: (typeof coverageCities)[] = [];
    for (let i = 0; i < coverageCities.length; i += 3) {
      lines.push(coverageCities.slice(i, i + 3));
    }
    return lines;
  }, []);

  const cityLabel = (key: string) => t(key.startsWith("cities.") ? key : `cities.${key}`);

  return (
    <section className="relative overflow-hidden bg-cream py-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <ScrollReveal direction="right">
            <div>
              <h2 className="mb-3 text-4xl font-black text-dark md:text-5xl">{t("title")}</h2>
              <p className="mb-8 max-w-md text-gray-500">{t("subtitle")}</p>

              <p className="mb-4 text-xs font-bold uppercase tracking-widest text-primary">
                {t("coverage")}
              </p>

              <div className="mb-8 space-y-3">
                {cityLines.map((line, lineIdx) => (
                  <div
                    key={lineIdx}
                    dir="ltr"
                    className="marquee-container overflow-hidden rounded-2xl py-3 shadow-sm"
                  >
                    <div className={cn("map-city-track", lineIdx % 2 === 1 && "is-reverse")}>
                      {[...line, ...line, ...line].map((city, cityIdx) => (
                        <span
                          key={`${city.id}-${cityIdx}`}
                          dir={rtl ? "rtl" : "ltr"}
                          aria-hidden={cityIdx >= line.length}
                          className="me-3 inline-flex flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-primary/20 bg-white px-4 py-2 text-sm font-semibold text-dark shadow-sm"
                        >
                          <Icon name="pin" className="h-4 w-4 flex-shrink-0 text-primary" />
                          {cityLabel(city.key)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <a
                href={mapLinkUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="group mb-6 flex items-start gap-3 text-sm text-gray-600 transition hover:text-primary"
              >
                <Icon name="pin" className="mt-0.5 h-5 w-5 flex-shrink-0 text-secondary transition group-hover:text-primary" />
                <span className="underline decoration-dashed decoration-gray-400 underline-offset-4 transition group-hover:decoration-primary">
                  {brand.address[locale]}
                </span>
                <Icon name="external" className={cn("mt-0.5 h-3.5 w-3.5 opacity-60 transition group-hover:opacity-100", rtl && "-scale-x-100")} />
              </a>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="left" delay={0.15}>
            <WorldMap />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}