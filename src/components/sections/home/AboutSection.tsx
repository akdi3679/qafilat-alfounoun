"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { aboutHighlights, aboutQuadrantImages } from "@/data/about";
import { brand, type Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

function QuadrantCell({ src, index }: { src: string; index: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20">
      {!failed ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="240px"
          className="object-cover transition-transform duration-700 hover:scale-110"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary/30" />
      )}
    </div>
  );
}

const centerEmojis = ["✨", "⭐", "❤️", "🎨", "🎮"];

export function AboutSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.about");
  const rtl = locale === "ar";
  const [currentEmoji, setCurrentEmoji] = useState(0);
  const [isCardTapped, setIsCardTapped] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentEmoji((prev) => (prev + 1) % centerEmojis.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* ── Section 1: Présentation + Images ─────────────────── */}
      <section className="relative overflow-hidden bg-cream py-24 md:py-32">
        <div className="watermark-text start-0 top-8">{brand.name[locale]}</div>

        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <ScrollReveal>
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <div>
                <h2 className="mb-8 text-4xl font-black leading-tight text-dark md:text-6xl">
                  {t("title")}
                </h2>
                <p className="mb-10 max-w-md text-lg leading-relaxed text-gray-600">
                  {t("description")}
                </p>
                <Link
                  href={`/${locale}/about`}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-bold text-white shadow-lg transition-all hover:bg-primary/90 hover:shadow-xl"
                >
                  {t("learnMore")}
                  <Icon name="arrowRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
                </Link>
              </div>

              <div className="flex justify-center">
                <div className="quadrant-circle">
                  {aboutQuadrantImages.map((src, i) => (
                    <QuadrantCell key={src} src={src} index={i} />
                  ))}
                  <div className="center-x-btn flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-lg">
                    <span key={currentEmoji} className="animate-fade-in text-3xl">
                      {centerEmojis[currentEmoji]}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

     {/* ── Section 2: Notre Mission ─ */}
<section className="bg-cream py-16">
  <div className="mx-auto max-w-7xl px-6 sm:px-8">
    <ScrollReveal>
      <div
        className="group relative overflow-hidden rounded-[60px] border-2 border-gray-100 bg-white p-8 text-center shadow-lg transition-shadow hover:shadow-xl md:p-12 cursor-pointer"
        onClick={() => setIsCardTapped((prev) => !prev)}
        onTouchStart={() => setIsCardTapped((prev) => !prev)}
      >
        {/* Watermark "Qafila" uniquement */}
<div
  className={cn(
    "pointer-events-none absolute bottom-[-4] end-6 select-none text-4xl font-black leading-none text-gray-300 opacity-60 transition-all duration-500 md:text-4xl",
    isCardTapped
      ? "blur-none text-gray-300 opacity-50"
      : "blur-md group-hover:blur-none group-hover:text-gray-300 group-hover:opacity-50"
  )}
  aria-hidden="true"
>
  {brand.name[locale].split(" ")[0]}
</div>

        <div className="relative z-10 mx-auto max-w-3xl">
        
          <h2 className="mb-6 text-4xl font-black text-dark md:text-5xl">
            {t("goalTitle")}
          </h2>
          <p className="mx-auto mb-8 text-lg leading-relaxed text-gray-600">
            {t("summary")}
          </p>
          <Link
            href={`/${locale}/about`}
            className="inline-flex items-center gap-2 rounded-full bg-secondary px-10 py-4 text-lg font-bold text-white shadow-lg transition-transform hover:scale-105 hover:bg-secondary/90"
          >
            {t("learnMore")}
            <Icon name="arrowRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
          </Link>
        </div>
      </div>
    </ScrollReveal>
  </div>
</section>

      {/* ── Section 3: Services (Auto-scroll + manual scroll marquee) ── */}
      <section className="bg-cream pb-20 pt-8">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <ScrollReveal>
            <div className="mb-8 text-center">
              {/* Combined title and count */}
              <h3 className="text-4xl font-black text-dark md:text-5xl">
                {t("servicesTitle", { count: aboutHighlights.length })}
              </h3>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="relative">
              {/* Fade edges */}
              <div className="pointer-events-none absolute start-0 top-0 bottom-0 z-10 w-16 bg-gradient-to-r from-cream to-transparent" />
              <div className="pointer-events-none absolute end-0 top-0 bottom-0 z-10 w-16 bg-gradient-to-l from-cream to-transparent" />
              
              {/* Scrollable container that pauses animation on touch/hover */}
              <div className="services-scroll overflow-x-auto snap-x snap-mandatory py-4">
                <div className="marquee-track flex gap-4">
                  {/* Triple the items for seamless infinite loop */}
                  {[...aboutHighlights, ...aboutHighlights, ...aboutHighlights].map((h, i) => (
                    <div
                      key={`${h.id}-${i}`}
                      className="snap-center flex-shrink-0 rounded-full border border-primary/20 bg-white px-6 py-4 shadow-sm transition-all hover:border-primary hover:shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                          <Icon name={h.icon} className="h-5 w-5 text-primary" />
                        </div>
                        <span className="whitespace-nowrap text-base font-bold text-dark">
                          {t(h.key)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}