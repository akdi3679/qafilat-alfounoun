"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { tvCategories, tvItems, type TvCategoryId, type TvItem } from "@/data/tv";
import { packTvGrid } from "@/lib/tvGrid";
import type { Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

const SLIDE_MS = 6000;

/* Public sample reels used only when a local clip is missing, so the hero always plays. */
const REEL_FALLBACKS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
];

function PauseGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="7" y="5" width="3.6" height="14" rx="1.2" />
      <rect x="13.4" y="5" width="3.6" height="14" rx="1.2" />
    </svg>
  );
}

function Still({ item, alt, sizes, className }: { item: TvItem; alt: string; sizes: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={cn("absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/25 to-secondary/25", className)}>
        <span className="px-4 text-center text-sm font-bold text-dark/60">{alt}</span>
      </div>
    );
  }
  return <Image src={item.poster} alt={alt} fill sizes={sizes} className={cn("object-cover", className)} onError={() => setFailed(true)} />;
}

function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildSlides(random: boolean): TvItem[] {
  const videos = tvItems.filter((i) => i.kind === "video");
  const images = tvItems.filter((i) => i.kind === "image");
  const v = random ? shuffle(videos) : videos;
  const p = random ? shuffle(images) : images;
  const picked = [...v.slice(0, 2), ...p.slice(0, 2)];
  for (const item of tvItems) {
    if (picked.length >= 4) break;
    if (!picked.some((x) => x.id === item.id)) picked.push(item);
  }
  let out = (random ? shuffle(picked) : picked).slice(0, 4);
  const firstVideo = out.findIndex((i) => i.kind === "video");
  if (firstVideo > 0) out = [out[firstVideo], ...out.filter((_, i) => i !== firstVideo)];
  return out;
}

/* video with graceful source fallback */
function Reel({
  item,
  index,
  className,
  controls,
  playing,
  suspended,
}: {
  item: TvItem;
  index: number;
  className?: string;
  controls?: boolean;
  playing?: boolean;
  suspended?: boolean;
}) {
  const sources = useMemo(() => [item.src, REEL_FALLBACKS[index % REEL_FALLBACKS.length]], [item.src, index]);
  const [stage, setStage] = useState(0);
  const [dead, setDead] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setStage(0);
    setDead(false);
  }, [item.id]);

  useEffect(() => {
    const el = ref.current;
    if (!el || controls) return;
    if (playing && !suspended) void el.play().catch(() => undefined);
    else el.pause();
  }, [playing, suspended, stage, controls]);

  if (dead) return null;

  return (
    <video
      key={`${item.id}-${stage}`}
      ref={ref}
      src={sources[stage]}
      poster={item.poster}
      controls={controls}
      autoPlay
      muted={!controls}
      loop={!controls}
      playsInline
      preload="auto"
      onError={() => (stage < sources.length - 1 ? setStage((s) => s + 1) : setDead(true))}
      className={className}
    />
  );
}

/* ── horizontal brick strip (all categories) ── */
function CategoryStrip({
  title,
  items,
  onOpen,
}: {
  title: string;
  items: TvItem[];
  onOpen: (items: TvItem[], index: number) => void;
}) {
  const t = useTranslations("tvPage");
  const locale = useLocale() as Locale;
  const rtl = locale === "ar";
  const wallRef = useRef<HTMLDivElement>(null);
  const brickRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [edges, setEdges] = useState({ start: false, end: true });

  const shaped = useMemo(
    () => items.map((it, i) => ({ ...it, span: (i === 0 ? "1x1" : "2x1") as TvItem["span"] })),
    [items]
  );
  const { placements } = useMemo(() => packTvGrid(shaped), [shaped]);

  const measure = useCallback(() => {
    const el = wallRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const x = Math.abs(el.scrollLeft);
    setEdges({ start: x > 8, end: x < max - 8 });
  }, []);

  useEffect(() => {
    measure();
    const el = wallRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, items.length]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.classList.toggle("is-in", e.isIntersecting);
      },
      { root: wallRef.current, threshold: 0.2 }
    );
    brickRefs.current.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [shaped]);

  const nudge = (dir: -1 | 1) => {
    const el = wallRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: "smooth" });
  };

  if (items.length === 0) return null;

  return (
    <section className="mb-16">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-black text-dark md:text-3xl">{title}</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gray-400">{t("titleCount", { count: items.length })}</span>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => nudge(rtl ? 1 : -1)}
              disabled={!edges.start}
              aria-label={t("slidePrev")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-dark shadow-sm transition hover:bg-primary hover:text-white disabled:pointer-events-none disabled:opacity-30"
            >
              <Icon name="chevronLeft" className={cn("h-4 w-4", rtl && "rotate-180")} />
            </button>
            <button
              type="button"
              onClick={() => nudge(rtl ? -1 : 1)}
              disabled={!edges.end}
              aria-label={t("slideNext")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-dark shadow-sm transition hover:bg-primary hover:text-white disabled:pointer-events-none disabled:opacity-30"
            >
              <Icon name="chevronRight" className={cn("h-4 w-4", rtl && "rotate-180")} />
            </button>
          </div>
        </div>
      </div>

      <div ref={wallRef} onScroll={measure} className="tvk-wall">
        {shaped.map((item, i) => {
          const p = placements.get(item.id);
          if (!p) return null;
          return (
            <button
              key={item.id}
              ref={(el) => {
                if (el) brickRefs.current.set(item.id, el);
                else brickRefs.current.delete(item.id);
              }}
              type="button"
              onClick={() => onOpen(items, i)}
              aria-label={t(item.titleKey)}
              style={{ gridColumn: `${p.col + 1} / span ${p.c}`, gridRow: `${p.row + 1} / span ${p.r}` }}
              className="tvk-brick group relative overflow-hidden rounded-[22px] bg-white shadow-sm outline-none hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Still item={item} alt={t(item.titleKey)} sizes="(max-width: 640px) 90vw, 45vw" className="transition-transform duration-500 group-hover:scale-105" />

              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark/85 via-dark/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />

              {item.kind === "video" && (
                <span className="pointer-events-none absolute bottom-3 start-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 shadow-md">
                  <Icon name="play" className="h-3.5 w-3.5 text-primary" />
                </span>
              )}

              <span
                className={cn(
                  "pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 py-3 pe-3 text-start text-sm font-bold leading-tight text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100",
                  item.kind === "video" ? "ps-12" : "ps-3"
                )}
              >
                {t(item.titleKey)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ── vertical brick grid (single category) ── */
function CategoryGrid({
  items,
  onOpen,
}: {
  items: TvItem[];
  onOpen: (items: TvItem[], index: number) => void;
}) {
  const t = useTranslations("tvPage");
  const n = items.length;

  const spanClass = (i: number) => {
    if (n === 1) return "col-span-2 lg:col-span-4";
    if (n === 2) return "col-span-1 lg:col-span-2";
    if (i < 2) return "col-span-1";
    if (i === n - 1 && n % 2 === 0) return "col-span-2 lg:col-span-4";
    return "col-span-2";
  };

  return (
    <div className="grid auto-rows-[140px] grid-cols-2 gap-3 sm:auto-rows-[170px] sm:gap-4 lg:auto-rows-[190px] lg:grid-cols-4">
      {items.map((item, i) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onOpen(items, i)}
          aria-label={t(item.titleKey)}
          className={cn(
            "tvk-card group relative overflow-hidden rounded-[24px] bg-white shadow-sm outline-none hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary",
            spanClass(i)
          )}
        >
          <Still item={item} alt={t(item.titleKey)} sizes="(max-width: 1024px) 50vw, 40vw" className="transition-transform duration-500 group-hover:scale-105" />

          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark/85 via-dark/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />

          {item.kind === "video" && (
            <span className="pointer-events-none absolute bottom-3 start-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 shadow-md">
              <Icon name="play" className="h-3.5 w-3.5 text-primary" />
            </span>
          )}

          <span
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 py-3 pe-3 text-start text-sm font-bold leading-tight text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100",
              item.kind === "video" ? "ps-12" : "ps-3"
            )}
          >
            {t(item.titleKey)}
          </span>
        </button>
      ))}
    </div>
  );
}

/* ── page ── */
export function TvGallery() {
  const locale = useLocale() as Locale;
  const t = useTranslations("tvPage");
  const rtl = locale === "ar";

  const [slides, setSlides] = useState<TvItem[]>(() => buildSlides(false));
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);

  const fillRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);

  const [category, setCategory] = useState<TvCategoryId>("all");
  const [lightbox, setLightbox] = useState<{ items: TvItem[]; index: number } | null>(null);

  const groups = useMemo(
    () =>
      tvCategories
        .filter((c) => c.id !== "all")
        .map((c) => ({ id: c.id, labelKey: c.labelKey, items: tvItems.filter((i) => i.category === c.id) })),
    []
  );

  const current = slides[slide] ?? slides[0];
  const selected = category === "all" ? null : groups.find((g) => g.id === category) ?? null;
  const active = lightbox ? lightbox.items[lightbox.index] : null;
  const reelIndex = current ? Math.max(0, tvItems.filter((i) => i.kind === "video").findIndex((i) => i.id === current.id)) : 0;

  useEffect(() => {
    setSlides(buildSlides(true));
    setSlide(0);
  }, []);

  /* reset the indicator fill whenever the slide changes */
  useEffect(() => {
    progressRef.current = 0;
    lastRef.current = null;
    if (fillRef.current) fillRef.current.style.transform = "scaleX(0)";
  }, [slide, slides]);

  /* single rAF clock — freezes on pause and resumes from the same position */
  useEffect(() => {
    const halted = !playing || Boolean(lightbox) || slides.length < 2;
    if (halted) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = now - lastRef.current;
      lastRef.current = now;
      progressRef.current = Math.min(1, progressRef.current + dt / SLIDE_MS);
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${progressRef.current})`;
      if (progressRef.current >= 1) {
        progressRef.current = 0;
        if (fillRef.current) fillRef.current.style.transform = "scaleX(0)";
        setSlide((s) => (s + 1) % slides.length);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastRef.current = null;
    };
  }, [playing, lightbox, slides.length]);

  const open = useCallback((items: TvItem[], index: number) => setLightbox({ items, index }), []);
  const close = useCallback(() => setLightbox(null), []);
  const step = useCallback((dir: -1 | 1) => {
    setLightbox((m) => (m ? { ...m, index: (m.index + dir + m.items.length) % m.items.length } : m));
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [lightbox, close, step, rtl]);

  if (!current) return null;

  return (
    <div className="bg-cream pb-24">
      {/* ── Full-bleed media hero ── */}
      <section className="relative h-[68vh] min-h-[360px] w-full overflow-hidden bg-dark" aria-label={t("title")}>
        <div key={current.id} className="tvk-slide absolute inset-0">
          <Still item={current} alt={t(current.titleKey)} sizes="100vw" />
        </div>

        {current.kind === "video" && (
          <Reel
            item={current}
            index={reelIndex}
            playing={playing}
            suspended={Boolean(lightbox)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-cream/40 to-transparent" />
      </section>

      {/* ── Controls + indicator-as-progress ── */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-4 px-6 py-7 sm:px-8">
        <div className="flex items-center gap-1 rounded-full border border-gray-100 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setSlide((s) => (s - 1 + slides.length) % slides.length)}
            aria-label={t("slidePrev")}
            className="flex h-10 w-10 items-center justify-center rounded-full text-dark transition hover:bg-primary hover:text-white"
          >
            <Icon name="chevronLeft" className={cn("h-5 w-5", rtl && "rotate-180")} />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? t("pauseSlideshow") : t("playSlideshow")}
            aria-pressed={playing}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-md transition hover:bg-primary/90"
          >
            {playing ? <PauseGlyph className="h-5 w-5" /> : <Icon name="play" className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => setSlide((s) => (s + 1) % slides.length)}
            aria-label={t("slideNext")}
            className="flex h-10 w-10 items-center justify-center rounded-full text-dark transition hover:bg-primary hover:text-white"
          >
            <Icon name="chevronRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlide(i)}
              aria-label={t("goToSlide", { n: i + 1 })}
              aria-current={i === slide}
              className={cn(
                "relative h-2.5 overflow-hidden rounded-full transition-[width,background-color] duration-300",
                i === slide ? "w-12 bg-primary/20" : "w-2.5 bg-dark/20 hover:bg-secondary"
              )}
            >
              {i === slide && (
                <span
                  ref={fillRef}
                  className="tvk-dot-fill absolute inset-0 rounded-full bg-gradient-to-r from-primary to-secondary"
                />
              )}
            </button>
          ))}
        </div>
<span className="text-sm font-bold tabular-nums text-gray-400">
          {slide + 1} / {slides.length}
        </span>
        
      </div>

      {/* ── Title, categories, content ── */}
      <section className="mx-auto max-w-7xl px-6 pt-10 sm:px-8">
        <ScrollReveal>
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-4xl font-black text-dark md:text-5xl">{t("title")}</h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-500">{t("subtitle")}</p>
          </div>
        </ScrollReveal>

        <div className="mb-12 flex flex-wrap justify-center gap-3">
          {tvCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              aria-pressed={category === c.id}
              className={cn(
                "rounded-full px-6 py-2.5 text-sm font-bold transition-all",
                category === c.id
                  ? "bg-primary text-white shadow-lg"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-primary/40 hover:text-primary"
              )}
            >
              {t(c.labelKey)}
            </button>
          ))}
        </div>

        {selected ? (
          selected.items.length === 0 ? (
            <p className="py-16 text-center text-gray-500">{t("empty")}</p>
          ) : (
            <div className="mb-8">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <h3 className="text-2xl font-black text-dark md:text-3xl">{t(selected.labelKey)}</h3>
                <span className="text-sm font-semibold text-gray-400">
                  {t("titleCount", { count: selected.items.length })}
                </span>
              </div>
              <CategoryGrid items={selected.items} onOpen={open} />
            </div>
          )
        ) : groups.every((g) => g.items.length === 0) ? (
          <p className="py-16 text-center text-gray-500">{t("empty")}</p>
        ) : (
          groups.map((g) => <CategoryStrip key={g.id} title={t(g.labelKey)} items={g.items} onOpen={open} />)
        )}
      </section>

      {/* ── Lightbox ── */}
      {active && lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(active.titleKey)}
          onClick={close}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-dark/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tvk-pop relative w-full max-w-5xl overflow-hidden rounded-[30px] bg-dark shadow-2xl"
          >
            <button
              type="button"
              onClick={close}
              aria-label={t("close")}
              className="absolute end-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>

            {lightbox.items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={t("prev")}
                  className="absolute start-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
                >
                  <Icon name="chevronLeft" className={cn("h-5 w-5", rtl && "rotate-180")} />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={t("next")}
                  className="absolute end-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
                >
                  <Icon name="chevronRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
                </button>
              </>
            )}

            <div className="flex max-h-[78vh] items-center justify-center bg-black">
              {active.kind === "video" ? (
                <Reel
                  item={active}
                  index={Math.max(0, tvItems.filter((i) => i.kind === "video").findIndex((i) => i.id === active.id))}
                  controls
                  className="max-h-[78vh] w-full object-contain"
                />
              ) : (
                <div className="relative h-[68vh] w-full">
                  <Image src={active.src} alt={t(active.titleKey)} fill sizes="90vw" className="object-contain" />
                </div>
              )}
            </div>

            <div className="bg-gradient-to-t from-black/90 to-transparent p-6">
              <p className="text-lg font-bold text-white">{t(active.titleKey)}</p>
              <p className="mt-1 text-sm text-white/60">
                {lightbox.index + 1} / {lightbox.items.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}