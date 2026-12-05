"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { useCarousel } from "@/lib/hooks/useCarousel";
import { featuredProducts, productFinalPrice, type Product } from "@/data/products";
import type { Locale } from "@/data/brand";
import { cn, formatTND } from "@/lib/utils";

function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const t = useTranslations("home.boutique");
  const [failed, setFailed] = useState(false);
  const name = t(product.nameKey);
  const hasDiscount = (product.discountPercentage ?? 0) > 0;

  return (
    <Link
      href={`/${locale}/boutique`}
      className="group block overflow-hidden rounded-[40px] border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-xl"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {!failed ? (
          <Image
            src={product.image}
            alt={name}
            fill
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 text-5xl font-black text-gray-400">
            {name.charAt(0)}
          </div>
        )}

        {hasDiscount && (
          <span className="absolute start-3 top-3 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-white shadow-md">
            {t("discount", { value: product.discountPercentage ?? 0 })}
          </span>
        )}
        {product.isLimited && (
          <span className="absolute end-3 top-3 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white shadow-md">
            {t("limited")}
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="truncate font-semibold text-dark transition-colors group-hover:text-primary">
          {name}
        </h3>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-lg font-black text-dark">
            {formatTND(productFinalPrice(product))}
          </span>
          {product.showOriginalPrice && hasDiscount && (
            <span className="text-sm text-gray-400 line-through">{formatTND(product.price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function BoutiqueSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.boutique");
  const tc = useTranslations("common");
  const { ref, index, count, canPrev, canNext, scrollTo, prev, next } = useCarousel();
  const rtl = locale === "ar";

  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflowing(el.scrollWidth - el.clientWidth > 8);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  if (featuredProducts.length === 0) return null;

  const showControls = count > 1 && overflowing;

  return (
    <section className="bg-cream py-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <ScrollReveal>
          <div className="mb-10 flex flex-col items-start gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-4xl font-black text-dark md:text-5xl">{t("title")}</h2>
              <p className="mt-2 text-gray-500">{t("subtitle")}</p>
            </div>
            <Link
              href={`/${locale}/boutique`}
              className="inline-flex items-center ml-auto mr-0 gap-2 font-bold text-primary transition hover:text-primary/80"
            >
              {t("viewAll")}
              <Icon name="arrowRight" className={cn("h-4 w-4", rtl && "rotate-180")} />
            </Link>
          </div>
        </ScrollReveal>
      </div>

      <ScrollReveal delay={0.15}>
        <div className="relative">
          <div
            ref={ref}
            className="carousel-track flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2"
            style={{
              scrollPaddingInlineStart: "1.5rem",
              paddingLeft: "1.5rem",
              paddingRight: "1.5rem",
            }}
          >
            {featuredProducts.map((p) => (
              <div
                key={p.id}
                className="flex-[0_0_100%] snap-start sm:flex-[0_0_calc(50%-12px)] md:flex-[0_0_calc(33.333%-16px)] lg:flex-[0_0_calc(25%-18px)]"
              >
                <ProductCard product={p} locale={locale} />
              </div>
            ))}
          </div>

          {showControls && (
            <>
              <button
                type="button"
                onClick={prev}
                disabled={!canPrev}
                aria-label={tc("prev")}
                className="absolute start-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-dark shadow-lg transition hover:bg-gray-100 disabled:opacity-30"
              >
                <Icon name="chevronLeft" className={cn("h-5 w-5", rtl && "rotate-180")} />
              </button>
              <button
                type="button"
                onClick={next}
                disabled={!canNext}
                aria-label={tc("next")}
                className="absolute end-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-dark shadow-lg transition hover:bg-gray-100 disabled:opacity-30"
              >
                <Icon name="chevronRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
              </button>

              <div className="mt-6 flex justify-center gap-2">
                {featuredProducts.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => scrollTo(i)}
                    aria-label={tc("goTo", { n: i + 1 })}
                    aria-current={i === index}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      i === index ? "w-6 bg-primary/70" : "w-1.5 bg-gray-300 hover:bg-gray-400"
                    )}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </ScrollReveal>
    </section>
  );
}