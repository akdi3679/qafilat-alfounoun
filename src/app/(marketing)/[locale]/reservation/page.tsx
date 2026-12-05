import { getTranslations } from "next-intl/server";
import { ReservationClient } from "@/components/reservation/ReservationClient";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "reservationPage" });
  return { title: t("title"), description: t("subtitle") };
}

export default function ReservationPage() {
  return <ReservationClient />;
}