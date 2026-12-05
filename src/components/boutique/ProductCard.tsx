"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCart } from "@/components/providers/CartProvider";
import { productFinalPrice, type Product } from "@/data/products";
import type { Locale } from "@/data/brand";
import { formatTND } from "@/lib/utils";

export function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const t = useTranslations("boutique");
  const { add } = useCart();
  const [failed, setFailed] = useState(false);
  const name = t(product.nameKey);
  const hasDiscount = (product.discountPercentage ?? 0) > 0;
  const final = productFinalPrice(product);

  return (
    <div className="group overflow-hidden rounded-[40px] border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-xl">
      <Link href={`/${locale}/boutique/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          {!failed ? (
            <Image src={product.image} alt={name} fill sizes="(max-width:640px) 90vw, (max-width:1024px) 45vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105" onError={() => setFailed(true)} />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 text-5xl font-black text-gray-400">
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
          {product.stock === 0 && (
            <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-black uppercase tracking-widest text-gray-500">
              {t("soldOut")}
            </span>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/${locale}/boutique/${product.slug}`}>
          <h3 className="truncate font-semibold text-dark transition-colors group-hover:text-primary">{name}</h3>
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-lg font-black text-dark">{formatTND(final)}</span>
          {product.showOriginalPrice && hasDiscount && (
            <span className="text-sm text-gray-400 line-through">{formatTND(product.price)}</span>
          )}
          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() => add({ id: product.id, slug: product.slug, nameKey: product.nameKey, price: final, image: product.image })}
            aria-label={t("addToCart")}
            className="ms-auto flex h-9 w-9 items-center justify-center rounded-full bg-cream text-primary transition hover:bg-primary hover:text-white disabled:opacity-40"
          >
            <Icon name="plus" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

import { Icon } from "@/components/ui/icons";