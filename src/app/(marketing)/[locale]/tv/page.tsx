import { getTranslations } from "next-intl/server";
import { TvGallery } from "@/components/tv/TvGallery";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tvPage" });
  return { title: t("title"), description: t("subtitle") };
}

export default function TvPage() {
  return <TvGallery />;
}