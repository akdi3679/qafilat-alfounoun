import { getTranslations } from "next-intl/server";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { PageHero } from "@/components/shared/PageHero";
import { ContactSection } from "@/components/sections/home/ContactSection";
import { openingHours } from "@/data/contact";
import type { Locale } from "@/data/brand";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contactPage" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  const t = await getTranslations({ locale, namespace: "contactPage" });

  return (
    <>
      <PageHero locale={loc} eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />

      <ContactSection hideHeader />

      {/* Opening hours */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-4xl px-6 sm:px-8">
          <ScrollReveal>
            <div className="mb-10 flex items-center justify-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Icon name="calendar" className="h-6 w-6 text-primary" />
              </span>
              <h2 className="text-3xl font-black text-dark md:text-4xl">{t("hoursTitle")}</h2>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="overflow-hidden rounded-[40px] border border-gray-100 bg-cream shadow-sm">
              {openingHours.map((day, i) => {
                const closed = day.parts.length === 0;
                return (
                  <div
                    key={day.id}
                    className={`flex flex-wrap items-center justify-between gap-3 px-7 py-5 ${
                      i > 0 ? "border-t border-gray-100" : ""
                    }`}
                  >
                    <span className="font-bold text-dark">{t(day.dayKey)}</span>
                    {closed ? (
                      <span className="rounded-full bg-gray-200 px-4 py-1 text-xs font-bold uppercase tracking-widest text-gray-500">
                        {t("closed")}
                      </span>
                    ) : (
                      <span className="flex flex-wrap gap-2">
                        {day.parts.map((p) => (
                          <span
                            key={p}
                            dir="ltr"
                            className="rounded-full border border-primary/20 bg-white px-4 py-1.5 text-sm font-semibold text-gray-700"
                          >
                            {p}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollReveal>

          <p className="mt-6 text-center text-sm text-gray-500">{t("hoursNote")}</p>
        </div>
      </section>
    </>
  );
}