import { setRequestLocale } from "next-intl/server";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { EventsSection } from "@/components/sections/home/EventsSection";
import { AboutSection } from "@/components/sections/home/AboutSection";
import { ReservationSection } from "@/components/sections/home/ReservationSection";
import { TvSection } from "@/components/sections/home/TvSection";
import { BoutiqueSection } from "@/components/sections/home/BoutiqueSection";
import { GameSection } from "@/components/sections/home/GameSection";
import { MapSection } from "@/components/sections/home/MapSection";
import { ReviewsSection } from "@/components/sections/home/ReviewsSection";
import { ContactSection } from "@/components/sections/home/ContactSection";
import { FaqSection } from "@/components/sections/home/FaqSection";
import { CtaSection } from "@/components/sections/home/CtaSection";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <EventsSection />
      <AboutSection />
      <ReservationSection />
      <TvSection />
      <BoutiqueSection />
      <GameSection />
      <MapSection />
      <ReviewsSection />
      <ContactSection />
      <FaqSection />
      <CtaSection />
    </>
  );
}
