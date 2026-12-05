"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { useCarousel } from "@/lib/hooks/useCarousel";
import { previousEvents, upcomingEvents, type EventItem } from "@/data/events";
import type { Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

const AUTO_MS = 5000;

function EventCard({ event, locale }: { event: EventItem; locale: Locale }) {
  const t = useTranslations("home.events");
  const [failed, setFailed] = useState(false);
  const rtl = locale === "ar";
  const date = new Intl.DateTimeFormat(rtl ? "ar-TN" : "fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(event.date));

  return (
    <article dir={rtl ? "rtl" : "ltr"} className="group relative h-full w-full overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary/30">
        {!failed && (
          <Image
            src={event.image}
            alt=""
            fill
            sizes="100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setFailed(true)}
          />
        )}
        {failed && (
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 30%, rgba(159,63,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(255,178,63,0.3) 0%, transparent 50%)",
            }}
          />
        )}
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

      <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-start sm:p-8 md:p-12">
        <h3 className="mb-2 text-xl font-black text-white drop-shadow-lg sm:mb-3 sm:text-2xl md:text-4xl lg:text-5xl">
          {t(event.titleKey)}
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-xs text-white/90 sm:gap-4 sm:text-sm md:text-base">
          <span className="flex items-center gap-1.5 sm:gap-2">
            <Icon name="calendar" className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" />
            <span dir={rtl ? "rtl" : "ltr"}>{date}</span>
          </span>
          <span className="flex items-center gap-1.5 sm:gap-2">
            <Icon name="pin" className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" />
            <span>{t(event.locationKey)}</span>
          </span>
        </div>
      </div>
    </article>
  );
}

export function EventsSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.events");
  const tc = useTranslations("common");
  const { ref, index, count, canPrev, canNext, scrollTo, prev, next } = useCarousel();

  const events = upcomingEvents.length > 0 ? upcomingEvents : previousEvents;
  const rtl = locale === "ar";

  const wrapRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);
  const liveRef = useRef({ index, scrollTo });
  liveRef.current = { index, scrollTo };

  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    progressRef.current = 0;
    lastRef.current = null;
    if (fillRef.current) fillRef.current.style.transform = "scaleX(0)";
  }, [index]);

  useEffect(() => {
    if (paused || !inView || events.length < 2) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = now - lastRef.current;
      lastRef.current = now;
      progressRef.current = Math.min(1, progressRef.current + dt / AUTO_MS);
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${progressRef.current})`;
      if (progressRef.current >= 1) {
        progressRef.current = 0;
        if (fillRef.current) fillRef.current.style.transform = "scaleX(0)";
        const { index: i, scrollTo: go } = liveRef.current;
        go((i + 1) % events.length);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastRef.current = null;
    };
  }, [paused, inView, events.length]);

  if (events.length === 0) {
    return (
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-6 text-center sm:px-8">
          <ScrollReveal>
            <h2 className="mb-4 text-4xl font-black text-dark md:text-5xl">{t("title")}</h2>
            <p className="mx-auto mb-10 max-w-xl text-gray-500">{t("subtitle")}</p>
            <div className="rounded-[40px] border-2 border-primary/20 bg-white p-12 shadow-sm">
              <Icon name="calendar" className="mx-auto mb-5 h-16 w-16 text-primary/40" />
              <h3 className="mb-2 text-2xl font-bold text-dark">{t("empty.title")}</h3>
              <p className="mx-auto mb-8 max-w-md text-gray-500">{t("empty.desc")}</p>
              <Link
                href={`/${locale}/contact`}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-bold text-white shadow-lg transition hover:bg-primary/90"
              >
                {t("viewAll")}
                <Icon name="arrowRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-cream py-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <ScrollReveal>
          <div className="mb-8">
            <h2 className="text-4xl font-black text-dark md:text-5xl liquid-text md:text-4xl lg:text-5xl">
              {t("title")}
            </h2>
          </div>
        </ScrollReveal>
      </div>

      <ScrollReveal delay={0.15}>
        <div
          ref={wrapRef}
          className="relative"
          style={{
            marginLeft: "calc(-50vw + 50%)",
            marginRight: "calc(-50vw + 50%)",
          }}
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
        >
          <div
            ref={ref}
            dir="ltr"
            className="carousel-track flex h-[25vh] min-h-[220px] snap-x snap-mandatory overflow-x-auto sm:h-[28vh] md:h-[30vh]"
          >
            {events.map((event) => (
              <div key={event.id} className="h-full flex-[0_0_100%] snap-start">
                <EventCard event={event} locale={locale} />
              </div>
            ))}
          </div>

          {count > 1 && (
            <div
              dir="ltr"
              className="absolute bottom-4 right-4 z-20 flex flex-col items-center gap-3 sm:bottom-6 sm:right-6"
            >
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={prev}
                  disabled={!canPrev}
                  aria-label={tc("prev")}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/40 disabled:opacity-30 sm:h-11 sm:w-11"
                >
                  <Icon name="chevronLeft" className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  disabled={!canNext}
                  aria-label={tc("next")}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/40 disabled:opacity-30 sm:h-11 sm:w-11"
                >
                  <Icon name="chevronRight" className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {events.map((e, i) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => scrollTo(i)}
                    aria-label={tc("goTo", { n: i + 1 })}
                    aria-current={i === index}
                    className={cn(
                      "relative h-1.5 overflow-hidden rounded-full transition-all sm:h-2",
                      i === index ? "w-6 bg-white/35 sm:w-8" : "w-1.5 bg-white/50 hover:bg-white/80 sm:w-2"
                    )}
                  >
                    {i === index && (
                      <span ref={fillRef} className="events-dot-fill absolute inset-0 rounded-full bg-white" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScrollReveal>
    </section>
  );
}