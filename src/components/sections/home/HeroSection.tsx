"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { useCarousel } from "@/lib/hooks/useCarousel";
import { heroAutoplayMs, heroFallbackImages, heroSlides } from "@/data/hero";
import { brand, type Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

function SlideBackground({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className="hero-slide-fallback absolute inset-0" />;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority
      sizes="100vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function HeroFallback() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.hero");
  const [swimFailed, setSwimFailed] = useState(false);
  const [chessFailed, setChessFailed] = useState(false);

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-between bg-cream">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float absolute -left-20 -top-20 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="animate-float-delayed absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-8 px-6 pb-28 pt-12 sm:px-8">
        <div className="col-span-12 lg:col-span-7">
          <ScrollReveal>
            <h1 className="relative z-10 mb-8 text-5xl font-black leading-none tracking-tighter text-dark md:text-7xl lg:text-[85px]">
              {t("fallback.prefix")} <span className="fun-badge">{brand.name[locale]}</span>{" "}
              {t("fallback.suffix")}
            </h1>
            <p className="mb-8 max-w-sm leading-relaxed text-gray-500">{t("fallback.lead")}</p>
            <div className="mb-10 flex -space-x-3 opacity-60">
              <div className="h-10 w-10 rounded-full border-4 border-secondary" />
              <div className="h-10 w-10 rounded-full border-4 border-primary" />
              <div className="h-10 w-10 rounded-full border-4 border-secondary" />
            </div>
          </ScrollReveal>
        </div>

        <div className="relative col-span-12 mt-10 lg:col-span-5 lg:mt-0">
          <div className="hero-img-swim relative z-0 aspect-[4/5] w-full overflow-hidden shadow-xl">
            {!swimFailed ? (
              <Image
                src={heroFallbackImages.swim}
                alt=""
                fill
                sizes="(max-width: 1024px) 90vw, 40vw"
                className="object-cover"
                onError={() => setSwimFailed(true)}
              />
            ) : (
              <div className="hero-slide-fallback absolute inset-0" />
            )}
          </div>
          <div className="hero-img-chess absolute -bottom-10 -left-10 z-10 h-52 w-52 overflow-hidden shadow-xl sm:-left-20 sm:h-64 sm:w-64">
            {!chessFailed ? (
              <Image
                src={heroFallbackImages.chess}
                alt=""
                fill
                sizes="256px"
                className="object-cover"
                onError={() => setChessFailed(true)}
              />
            ) : (
              <div className="hero-slide-fallback absolute inset-0" />
            )}
          </div>
          <div className="absolute right-0 top-10 text-6xl text-secondary opacity-50">✦</div>
        </div>
      </div>

      <div className="absolute bottom-8 z-20 flex gap-4 px-6 sm:px-8">
        <Link
          href={`/${locale}/reservation`}
          className="rounded-full bg-secondary px-8 py-4 text-lg font-bold text-white shadow-xl transition hover:bg-secondary/90"
        >
          {t("bookNow")}
        </Link>
        <Link
          href={`/${locale}/contact`}
          className="rounded-full bg-white/90 px-8 py-4 text-lg font-bold text-dark shadow-xl backdrop-blur transition hover:bg-white"
        >
          {t("contactUs")}
        </Link>
      </div>
    </section>
  );
}

export function HeroSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.hero");
  const tc = useTranslations("common");
  const { ref, index, count, scrollTo, prev, next } = useCarousel();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      scrollTo(index >= count - 1 ? 0 : index + 1);
    }, heroAutoplayMs);
    return () => window.clearInterval(id);
  }, [paused, index, count, scrollTo]);

  if (heroSlides.length === 0) return <HeroFallback />;

  const rtl = locale === "ar";

  return (
    <section
      className="relative h-[100svh] w-full overflow-hidden bg-dark"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {/* Slides */}
      <div ref={ref} className="carousel-track flex h-full snap-x snap-mandatory overflow-x-auto">
        {heroSlides.map((slide) => (
          <div key={slide.id} className="relative h-full flex-[0_0_100%] snap-start">
            <SlideBackground src={slide.image} alt="" />
            {/* Radial gradient focused on bottom-left */}
            <div 
              className="absolute inset-0"
              style={{
                background: rtl
                  ? "radial-gradient(ellipse at bottom right, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 30%, transparent 70%)"
                  : "radial-gradient(ellipse at bottom left, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 30%, transparent 70%)"
              }}
            />
          </div>
        ))}
      </div>

      {/* Title + CTA — bottom-left (flips to bottom-right in Arabic) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-24 z-20 px-6 sm:px-10 md:px-16">
        <div className="mx-auto flex max-w-7xl justify-start">
          <div className="pointer-events-auto max-w-xl text-start">
            <h1 className="mb-5 text-3xl font-black leading-tight text-white drop-shadow-lg sm:text-4xl md:text-5xl lg:text-6xl">
              {t(heroSlides[index]?.titleKey ?? heroSlides[0].titleKey)}
            </h1>
            <Link
              href={`/${locale}${heroSlides[index]?.href ?? heroSlides[0].href}`}
              className="inline-flex items-center gap-2 rounded-full bg-secondary px-7 py-3.5 text-base font-bold text-white shadow-xl transition-transform hover:scale-105 hover:bg-secondary/90 sm:px-9 sm:py-4 sm:text-lg"
            >
              {t(heroSlides[index]?.ctaKey ?? heroSlides[0].ctaKey)}
              <Icon name="arrowRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
            </Link>
          </div>
        </div>
      </div>

      {/* Controls — prev / dots / next, all on the same row at the very bottom */}
      {count > 1 && (
  <div className="absolute inset-x-0 bottom-6 z-20 flex items-center justify-between mr-4 ml-11 px-6 sm:px-10">
    {/* Dots — left side */}
    <div className="flex items-center gap-2">
      {heroSlides.map((s, i) => (
        <button
          key={s.id}
          type="button"
          onClick={() => scrollTo(i)}
          aria-label={tc("goTo", { n: i + 1 })}
          aria-current={i === index}
          className={cn(
            "h-2.5 rounded-full transition-all",
            i === index ? "w-8 bg-secondary" : "w-2.5 bg-white/50 hover:bg-white/80"
          )}
        />
      ))}
    </div>

    {/* Navigation buttons — right side */}
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={prev}
        aria-label={tc("prev")}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/40"
      >
        <Icon name="chevronLeft" className={cn("h-5 w-5", rtl && "rotate-180")} />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label={tc("next")}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/40"
      >
        <Icon name="chevronRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
      </button>
    </div>
  </div>
)}
    </section>
  );
}