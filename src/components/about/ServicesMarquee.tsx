"use client";

import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ServiceGlyph } from "@/components/about/ServiceGlyph";
import { aboutServiceCards } from "@/data/about";
import type { Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

const SPEED = 42; // px per second
const COPIES = 3;

export function ServicesMarquee() {
  const t = useTranslations("aboutPage");
  const locale = useLocale() as Locale;
  const rtl = locale === "ar";
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const unit = () => el.scrollWidth / COPIES;
    let pos = unit();
    el.scrollLeft = pos;

    let raf = 0;
    let last: number | null = null;
    let paused = false;
    let inView = true;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ro = new ResizeObserver(() => {
      pos = unit();
      el.scrollLeft = pos;
    });
    ro.observe(el);

    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(el);

    const wrap = () => {
      const u = unit();
      if (u <= 0) return;
      if (pos >= u * 2) pos -= u;
      else if (pos <= 0) pos += u;
    };

    const tick = (now: number) => {
      if (last === null) last = now;
      const dt = Math.min(64, now - last);
      last = now;

      if (Math.abs(el.scrollLeft - pos) > 1.5) pos = el.scrollLeft;

      if (!reduce && !paused && inView) pos += (SPEED * dt) / 1000;

      wrap();
      el.scrollLeft = pos;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const pause = () => { paused = true; };
    const resume = () => { paused = false; };
    const onScroll = () => {
      if (Math.abs(el.scrollLeft - pos) > 1.5) {
        pos = el.scrollLeft;
        wrap();
        el.scrollLeft = pos;
      }
    };

    el.addEventListener("pointerenter", pause);
    el.addEventListener("pointerleave", resume);
    el.addEventListener("pointerdown", pause);
    el.addEventListener("pointerup", resume);
    el.addEventListener("pointercancel", resume);
    el.addEventListener("focusin", pause);
    el.addEventListener("focusout", resume);
    el.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerenter", pause);
      el.removeEventListener("pointerleave", resume);
      el.removeEventListener("pointerdown", pause);
      el.removeEventListener("pointerup", resume);
      el.removeEventListener("pointercancel", resume);
      el.removeEventListener("focusin", pause);
      el.removeEventListener("focusout", resume);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute start-0 top-0 bottom-0 z-10 w-16 bg-gradient-to-r from-cream to-transparent" />
      <div className="pointer-events-none absolute end-0 top-0 bottom-0 z-10 w-16 bg-gradient-to-l from-cream to-transparent" />

      {/* Removed dir="ltr" so masks and text flow naturally in Arabic */}
      <div ref={scrollerRef} className="svc-loop overflow-x-auto py-4">
        <div className="flex w-max">
          {Array.from({ length: COPIES }).flatMap((_, copy) =>
            aboutServiceCards.map((s) => (
              <div
                key={`${copy}-${s.id}`}
                dir={rtl ? "rtl" : "ltr"}
                aria-hidden={copy > 0}
                className="me-4 flex flex-shrink-0 items-center gap-3 rounded-full border border-primary/20 bg-white px-6 py-4 shadow-sm transition-all hover:border-primary hover:shadow-md"
              >
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full",
                    s.accent === "primary" ? "bg-primary/10" : "bg-secondary/15"
                  )}
                >
                  <ServiceGlyph
                    name={s.glyph}
                    className={cn("h-5 w-5", s.accent === "primary" ? "text-primary" : "text-secondary")}
                  />
                </span>
                <span className="whitespace-nowrap text-base font-bold text-dark">{t(s.titleKey)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}