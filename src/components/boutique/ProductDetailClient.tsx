"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { ProductCard } from "@/components/boutique/ProductCard";
import { useCart } from "@/components/providers/CartProvider";
import { productFinalPrice, type Product } from "@/data/products";
import type { Locale } from "@/data/brand";
import { cn, formatTND } from "@/lib/utils";

export function ProductDetailClient({ product, related, locale }: { product: Product; related: Product[]; locale: Locale }) {
  const t = useTranslations("boutique");
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [index, setIndex] = useState(0);
  const rtl = locale === "ar";

  const images = product.gallery?.length ? product.gallery : [product.image];
  const name = t(product.nameKey);
  const final = productFinalPrice(product);
  const hasDiscount = (product.discountPercentage ?? 0) > 0;

  return (
    <div className="bg-cream pb-24 pt-12">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <Link href={`/${locale}/boutique`} className="mb-8 inline-flex items-center gap-2 font-bold text-primary hover:underline">
          <Icon name="chevronLeft" className={cn("h-4 w-4", rtl && "rotate-180")} />
          {t("backToStore")}
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Gallery */}
          <ScrollReveal direction="right">
            <div className="relative aspect-square overflow-hidden rounded-[40px] bg-white shadow-lg">
              <Image src={images[index]} alt={name} fill sizes="(max-width:1024px) 90vw, 45vw" className="object-cover" />
              {images.length > 1 && (
                <>
                  <button type="button" onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)} aria-label={t("prevImage")}
                    className="absolute start-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-md">
                    <Icon name="chevronLeft" className={cn("h-5 w-5", rtl && "rotate-180")} />
                  </button>
                  <button type="button" onClick={() => setIndex((i) => (i + 1) % images.length)} aria-label={t("nextImage")}
                    className="absolute end-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-md">
                    <Icon name="chevronRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto">
                {images.map((src, i) => (
                  <button key={src} type="button" onClick={() => setIndex(i)}
                    className={cn("relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl border-2", i === index ? "border-primary" : "border-transparent")}>
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </ScrollReveal>

          {/* Info */}
          <ScrollReveal direction="left" delay={0.1}>
            <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary">
              {t(`categories.${product.category}`)}
            </span>
            <h1 className="mb-5 text-4xl font-black leading-tight text-dark md:text-5xl">{name}</h1>

            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-black text-dark">{formatTND(final)}</span>
              {product.showOriginalPrice && hasDiscount && (
                <span className="text-lg text-gray-400 line-through">{formatTND(product.price)}</span>
              )}
              {hasDiscount && (
                <span className="rounded-full bg-secondary/20 px-3 py-1 text-sm font-bold text-secondary">
                  {t("discount", { value: product.discountPercentage ?? 0 })}
                </span>
              )}
              {product.isLimited && (
                <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-600">{t("limited")}</span>
              )}
            </div>

            <p className="mb-8 text-lg leading-relaxed text-gray-600">{t(product.descriptionKey)}</p>

            <div className="mb-6 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-2xl border border-gray-200 bg-white">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-4"><Icon name="minus" className="h-4 w-4" /></button>
                <span className="w-12 text-center font-bold">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))} className="p-4"><Icon name="plus" className="h-4 w-4" /></button>
              </div>
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={() => add({ id: product.id, slug: product.slug, nameKey: product.nameKey, price: final, image: product.image }, qty)}
                className="flex-1 rounded-2xl bg-primary px-8 py-4 text-lg font-bold text-white shadow-lg transition hover:bg-primary/90 disabled:opacity-50"
              >
                {product.stock === 0 ? t("soldOut") : t("addToCart")}
              </button>
            </div>

            <p className="text-sm text-gray-500">{t("stock", { count: product.stock })}</p>
          </ScrollReveal>
        </div>

        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="mb-8 text-3xl font-black text-dark">{t("related")}</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}