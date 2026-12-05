import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/shared/PageHero";
import { BoutiqueClient } from "@/components/boutique/BoutiqueClient";
import type { Locale } from "@/data/brand";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "boutique" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function BoutiquePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  const t = await getTranslations({ locale, namespace: "boutique" });
  return (
    <>
      <PageHero locale={loc} eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      <BoutiqueClient />
    </>
  );
}