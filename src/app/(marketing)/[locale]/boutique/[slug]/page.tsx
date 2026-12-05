import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getProduct, products } from "@/data/products";
import { ProductDetailClient } from "@/components/boutique/ProductDetailClient";
import type { Locale } from "@/data/brand";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const t = await getTranslations({ locale, namespace: "boutique" });
  return { title: t(p.nameKey), description: t(p.descriptionKey) };
}

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  return <ProductDetailClient product={product} related={related} locale={locale as Locale} />;
}