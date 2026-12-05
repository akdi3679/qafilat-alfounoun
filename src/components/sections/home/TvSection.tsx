"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { tvCategories, tvItems, type TvCategoryId, type TvItem } from "@/data/tv";
import { packTvGrid } from "@/lib/tvGrid";
import { brand, type Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

function TvThumb({ item, title }: { item: TvItem; title: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className="absolute inset-0 bg-gradient-to-br from-primary/25 to-secondary/25" />;
  }
  return (
    <Image
      src={item.poster}
      alt={title}
      fill
      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
      className="object-cover transition-transform duration-500 group-hover:scale-105"
      onError={() => setFailed(true)}
    />
  );
}

export function TvSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.tv");
  const tc = useTranslations("common");
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [category, setCategory] = useState<TvCategoryId>("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const items = useMemo(
    () => (category === "all" ? tvItems : tvItems.filter((i) => i.category === category)),
    [category]
  );

  // colsPerView matches the CSS: 4 / 6 / 8 at the three breakpoints
  const colsPerView =
    typeof window !== "undefined"
      ? window.innerWidth < 640
        ? 4
        : window.innerWidth < 1024
        ? 6
        : 8
      : 4;

const { placements } = useMemo(() => packTvGrid(items), [items]);
  const active = openIndex !== null ? items[openIndex] : null;
  const rtl = locale === "ar";

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("tv-visible", entry.isIntersecting);
        }
      },
      { root: scrollRef.current, threshold: 0.25 }
    );
    itemRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight") setOpenIndex((p) => (p === null ? 0 : (p + 1) % items.length));
      if (e.key === "ArrowLeft")
        setOpenIndex((p) => (p === null ? 0 : (p - 1 + items.length) % items.length));
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [openIndex, items.length]);

  const setItemRef = (id: string, el: HTMLButtonElement | null) => {
    if (el) itemRefs.current.set(id, el);
    else itemRefs.current.delete(id);
  };

  return (
    <section className="tv-warm-bg relative overflow-hidden py-20">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex select-none justify-center">
        <span className="translate-y-8 text-[12rem] font-black leading-none text-primary/[0.06] md:text-[16rem]">
          {brand.name[locale]}
        </span>
      </div>

      <div className="relative z-10">
        <div className="px-6 sm:px-10 md:px-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-4xl font-black text-dark md:text-5xl">{t("title")}</h2>
              <p className="mt-2 max-w-md text-gray-500">{t("subtitle")}</p>
            </div>
            <Link
              href={`/${locale}/tv`}
              className="hidden items-center gap-2 font-bold text-primary hover:underline md:inline-flex"
            >
              {t("viewAll")}
              <Icon name="arrowRight" className={cn("h-4 w-4", rtl && "rotate-180")} />
            </Link>
          </div>

          <div className="mb-10 flex flex-wrap gap-3">
            {tvCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCategory(c.id);
                  setOpenIndex(null);
                }}
                aria-pressed={category === c.id}
                className={cn(
                  "rounded-full px-6 py-2.5 text-sm font-bold transition-all",
                  category === c.id
                    ? "bg-primary text-white shadow-lg"
                    : "bg-white/80 text-gray-600 hover:bg-white"
                )}
              >
                {t(c.labelKey)}
              </button>
            ))}
          </div>
        </div>

        <div ref={scrollRef} className="tv-brick-grid px-6 sm:px-10 md:px-16">
          {items.map((item, i) => {
            const p = placements.get(item.id);
            if (!p) return null;
            return (
              <button
                key={item.id}
                ref={(el) => setItemRef(item.id, el)}
                type="button"
                onClick={() => setOpenIndex(i)}
                style={{
                  gridColumn: `${p.col + 1} / span ${p.c}`,
                  gridRow: `${p.row + 1} / span ${p.r}`,
                }}
                className="tv-item group relative overflow-hidden rounded-[16px] bg-white shadow-sm transition-shadow hover:shadow-lg"
              >
                <TvThumb item={item} title={t(item.titleKey)} />
                {item.kind === "video" && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-110">
                      <Icon name="play" className="h-6 w-6 text-primary" />
                    </span>
                  </span>
                )}
                <span className="absolute inset-0 flex items-end bg-black/40 p-3 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="text-start text-xs font-medium leading-tight text-white">
                    {t(item.titleKey)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 text-center md:hidden">
          <Link href={`/${locale}/tv`} className="font-bold text-primary hover:underline">
            {t("viewAll")}
          </Link>
        </div>
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(active.titleKey)}
          onClick={() => setOpenIndex(null)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="gallery-image-animate relative w-full max-w-5xl overflow-hidden rounded-[30px] bg-dark"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(null)}
              aria-label={tc("close")}
              className="absolute end-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setOpenIndex((p) => (p === null ? 0 : (p - 1 + items.length) % items.length))
                  }
                  aria-label={tc("prev")}
                  className="absolute start-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
                >
                  <Icon name="chevronLeft" className={cn("h-5 w-5", rtl && "rotate-180")} />
                </button>
                <button
                  type="button"
                  onClick={() => setOpenIndex((p) => (p === null ? 0 : (p + 1) % items.length))}
                  aria-label={tc("next")}
                  className="absolute end-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
                >
                  <Icon name="chevronRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
                </button>
              </>
            )}

            <div className="flex max-h-[80vh] items-center justify-center">
              {active.kind === "video" ? (
                <video
                  key={active.id}
                  src={active.src}
                  poster={active.poster}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[80vh] w-full object-contain"
                />
              ) : (
                <div className="relative h-[70vh] w-full">
                  <Image
                    src={active.src}
                    alt={t(active.titleKey)}
                    fill
                    sizes="90vw"
                    className="object-contain"
                  />
                </div>
              )}
            </div>

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-6">
              <p className="font-semibold text-white">{t(active.titleKey)}</p>
              <p className="mt-1 text-sm text-white/60">
                {(openIndex ?? 0) + 1} / {items.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}