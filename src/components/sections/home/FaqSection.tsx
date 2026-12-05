"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { useCarousel } from "@/lib/hooks/useCarousel";
import { faqItems, faqPerSlide } from "@/data/faq";
import { cn } from "@/lib/utils";

export function FaqSection() {
  const locale = useLocale();
  const t = useTranslations("home.faq");
  const tc = useTranslations("common");
  const { ref, index, count, canPrev, canNext, scrollTo, prev, next } = useCarousel();
  const [openId, setOpenId] = useState<string | null>(null);

  const slides = useMemo(() => {
    const groups: (typeof faqItems)[] = [];
    for (let i = 0; i < faqItems.length; i += faqPerSlide) {
      groups.push(faqItems.slice(i, i + faqPerSlide));
    }
    return groups;
  }, []);

  const rtl = locale === "ar";

  return (
    <section className="relative overflow-hidden bg-cream py-20">
      {/* Background pattern */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 select-none opacity-[0.07] transition-transform duration-700 ease-out",
          openId ? "translate-y-2" : "translate-y-0"
        )}
        aria-hidden="true"
      >
        <div className="grid h-full w-full grid-cols-6 grid-rows-5 gap-8 p-6">
          {Array.from({ length: 30 }, (_, i) => (
            <span key={i} className="flex items-center justify-center text-6xl font-black text-primary">
              ?
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-6 sm:px-8">
        <ScrollReveal>
          <div className="mb-12 text-center">
            <h2 className="mb-3 text-4xl font-black text-dark md:text-5xl">{t("title")}</h2>
            <p className="text-gray-500">{t("subtitle")}</p>
          </div>
        </ScrollReveal>

        <div className="relative">
          <div ref={ref} className="carousel-track flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
            {slides.map((group, gi) => (
              <div key={gi} className="flex-[0_0_100%] snap-start space-y-4">
                {group.map((item) => {
                  const isOpen = openId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : item.id)}
                        aria-expanded={isOpen}
                        aria-controls={"faq-" + item.id}
                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start font-semibold text-dark transition-colors hover:bg-gray-50"
                      >
                        <span className="text-lg md:text-xl">{t(item.questionKey)}</span>
                        <Icon
                          name="chevronRight"
                          className={cn(
                            "h-5 w-5 flex-shrink-0 text-gray-400 transition-transform duration-300",
                            isOpen ? "rotate-90" : rtl ? "rotate-180" : ""
                          )}
                        />
                      </button>
                      <div
                        id={"faq-" + item.id}
                        className={cn(
                          "overflow-hidden transition-all duration-300",
                          isOpen ? "max-h-96 px-6 pb-6" : "max-h-0 px-6"
                        )}
                      >
                        <p className="leading-relaxed text-gray-600">{t(item.answerKey)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Nav buttons + Indicators grouped together */}
          {count > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={prev}
                disabled={!canPrev}
                aria-label={tc("prev")}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-dark shadow-sm transition hover:bg-gray-50 disabled:opacity-30"
              >
                <Icon name="chevronLeft" className={cn("h-5 w-5", rtl && "rotate-180")} />
              </button>

              <div className="flex items-center gap-2">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => scrollTo(i)}
                    aria-label={tc("goTo", { n: i + 1 })}
                    aria-current={i === index}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      i === index ? "w-6 bg-primary/70" : "w-2 bg-gray-300 hover:bg-gray-400"
                    )}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={next}
                disabled={!canNext}
                aria-label={tc("next")}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-dark shadow-sm transition hover:bg-gray-50 disabled:opacity-30"
              >
                <Icon name="chevronRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}