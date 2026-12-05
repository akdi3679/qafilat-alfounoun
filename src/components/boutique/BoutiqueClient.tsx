"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { ProductCard } from "@/components/boutique/ProductCard";
import {
  products, productCategories, productSorts, productFinalPrice,
  productsBatchSize, type ProductCategoryId, type ProductSortId,
} from "@/data/products";
import type { Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

export function BoutiqueClient() {
  const locale = useLocale() as Locale;
  const t = useTranslations("boutique");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ProductCategoryId>("all");
  const [sort, setSort] = useState<ProductSortId>("newest");
  const [visible, setVisible] = useState(productsBatchSize);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      const inCat = category === "all" || p.category === category;
      const inSearch = !q || t(p.nameKey).toLowerCase().includes(q);
      return inCat && inSearch;
    });
    list = [...list].sort((a, b) => {
      if (sort === "price_asc") return productFinalPrice(a) - productFinalPrice(b);
      if (sort === "price_desc") return productFinalPrice(b) - productFinalPrice(a);
      if (sort === "name_asc") return t(a.nameKey).localeCompare(t(b.nameKey));
      return b.createdAt.localeCompare(a.createdAt);
    });
    return list;
  }, [search, category, sort, t]);

  const shown = filtered.slice(0, visible);
  const reset = () => setVisible(productsBatchSize);

  return (
    <section className="bg-cream pb-24">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row">
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); reset(); }}
            placeholder={t("searchPlaceholder")}
            className="flex-1 rounded-2xl border border-gray-200 bg-white p-4 outline-none transition focus:border-primary"
          />
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value as ProductSortId); reset(); }}
            className="rounded-2xl border border-gray-200 bg-white p-4 font-semibold outline-none focus:border-primary md:w-56"
          >
            {productSorts.map((s) => <option key={s.id} value={s.id}>{t(s.labelKey)}</option>)}
          </select>
        </div>

        <div className="mb-10 flex flex-wrap gap-3">
          {productCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => { setCategory(c.id); reset(); }}
              aria-pressed={category === c.id}
              className={cn(
                "rounded-full px-6 py-2.5 text-sm font-bold transition-all",
                category === c.id ? "bg-primary text-white shadow-lg" : "border border-gray-200 bg-white text-gray-600 hover:border-primary/40"
              )}
            >
              {t(c.labelKey)}
            </button>
          ))}
        </div>

        {/* Grid */}
        {shown.length === 0 ? (
          <p className="py-20 text-center text-lg text-gray-500">{t("noProducts")}</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {shown.map((p, i) => (
                <ScrollReveal key={p.id} delay={(i % 4) * 0.06}>
                  <ProductCard product={p} locale={locale} />
                </ScrollReveal>
              ))}
            </div>

            {visible < filtered.length && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisible((v) => v + productsBatchSize)}
                  className="rounded-full bg-primary px-9 py-3.5 font-bold text-white shadow-lg transition hover:bg-primary/90"
                >
                  {t("loadMore")}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}