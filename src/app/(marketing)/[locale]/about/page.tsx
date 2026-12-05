import { getTranslations } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { ServiceGlyph } from "@/components/about/ServiceGlyph";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { PageHero } from "@/components/shared/PageHero";
import {
  aboutStory,
  aboutValues,
  aboutMilestones,
  aboutQuadrantImages,
  aboutServiceCards,
  aboutValueImages,
} from "@/data/about";
import type { Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "aboutPage" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  const t = await getTranslations({ locale, namespace: "aboutPage" });
  const rtl = loc === "ar";

  return (
    <>
      <PageHero locale={loc} eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />

      {/* Story blocks */}
      <section className="bg-cream pb-20">
        <div className="mx-auto max-w-7xl space-y-16 px-6 sm:px-8">
          {aboutStory.map((block, i) => (
            <ScrollReveal key={block.id} delay={0.05}>
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <div className={cn(i % 2 === 1 && "lg:order-2")}>
                  <span className="mb-5 block h-1.5 w-14 rounded-full bg-secondary" aria-hidden="true" />
                  <h2 className="mb-5 text-3xl font-black leading-tight text-dark md:text-4xl">
                    {t(block.titleKey)}
                  </h2>
                  <p className="text-lg leading-relaxed text-gray-600">{t(block.bodyKey)}</p>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-[40px] shadow-lg">
                  <Image
                    src={block.image}
                    alt={t(block.titleKey)}
                    fill
                    sizes="(max-width: 1024px) 90vw, 45vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <ScrollReveal>
            <div className="mb-12 text-center">
              <h2 className="mb-3 text-4xl font-black text-dark md:text-5xl">{t("servicesTitle")}</h2>
              <p className="mx-auto max-w-2xl text-lg text-gray-500">{t("servicesSubtitle")}</p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {aboutServiceCards.map((s, i) => (
              <ScrollReveal key={s.id} delay={(i % 3) * 0.08}>
                <article className="group relative isolate h-full overflow-hidden rounded-[30px] border border-gray-100 bg-cream shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl">
                  <Image
                    src={s.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-cream/60 via-cream/88 to-cream/96 transition-all duration-500 group-hover:from-cream/48 group-hover:via-cream/82 group-hover:to-cream/93"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute -end-12 -top-12 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100",
                      s.accent === "primary" ? "bg-primary/25" : "bg-secondary/30"
                    )}
                  />

                  <div className="relative z-10 p-7">
                    <span
                      className={cn(
                        "mb-5 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm backdrop-blur-sm transition-colors",
                        s.accent === "primary"
                          ? "bg-primary/15 group-hover:bg-primary"
                          : "bg-secondary/20 group-hover:bg-secondary"
                      )}
                    >
                      <ServiceGlyph
                        name={s.glyph}
                        className={cn(
                          "h-7 w-7 transition-colors group-hover:text-white",
                          s.accent === "primary" ? "text-primary" : "text-secondary"
                        )}
                      />
                    </span>
                    <h3 className="mb-2 text-xl font-bold text-dark">{t(s.titleKey)}</h3>
                    <p className="mb-5 text-sm leading-relaxed text-gray-600">{t(s.textKey)}</p>
                    <ul className="space-y-2 border-t border-dark/10 pt-4">
                      {s.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-sm text-gray-700">
                          <Icon
                            name="star"
                            className={cn(
                              "mt-0.5 h-3.5 w-3.5 flex-shrink-0",
                              s.accent === "primary" ? "text-primary" : "text-secondary"
                            )}
                          />
                          <span>{t(b)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <ScrollReveal>
            <h2 className="mb-12 text-center text-4xl font-black text-dark md:text-5xl">{t("valuesTitle")}</h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {aboutValues.map((v, i) => (
              <ScrollReveal key={v.id} delay={i * 0.08}>
                <div className="group relative isolate h-full overflow-hidden rounded-[30px] border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl">
                  <Image
                    src={aboutValueImages[v.id] ?? aboutValueImages.joy}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 22vw"
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-white/62 via-white/88 to-white/96 transition-all duration-500 group-hover:from-white/50 group-hover:via-white/82 group-hover:to-white/93"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -end-12 -top-12 h-32 w-32 rounded-full bg-primary/25 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                  />

                  <div className="relative z-10 p-7">
                    <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 shadow-sm backdrop-blur-sm transition-colors group-hover:bg-primary">
                      <Icon name={v.icon} className="h-7 w-7 text-primary transition-colors group-hover:text-white" />
                    </span>
                    <h3 className="mb-2 text-xl font-bold text-dark">{t(v.titleKey)}</h3>
                    <p className="text-sm leading-relaxed text-gray-600">{t(v.textKey)}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-6 sm:px-8">
          <ScrollReveal>
            <h2 className="mb-12 text-center text-4xl font-black text-dark md:text-5xl">{t("journeyTitle")}</h2>
          </ScrollReveal>

          <div className="relative">
            <span
              className="pointer-events-none absolute -bottom-4 -top-4 start-[27px] w-px bg-gray-200"
              aria-hidden="true"
            />

            <ol className="space-y-9">
              {aboutMilestones.map((m, i) => (
                <ScrollReveal key={m.id} delay={i * 0.08}>
                  <li className="relative flex gap-6">
                    <span className="relative z-10 flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-sm font-black text-gray-500 shadow-sm">
                      {m.year}
                    </span>
                    <div className="pt-2">
                      <h3 className="mb-1 text-lg font-bold text-dark">{t(m.titleKey)}</h3>
                      <p className="text-sm leading-relaxed text-gray-600">{t(m.textKey)}</p>
                    </div>
                  </li>
                </ScrollReveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Photo strip + CTA */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            {aboutQuadrantImages.map((src, i) => (
              <ScrollReveal key={src} delay={i * 0.06}>
                <div className="relative aspect-square overflow-hidden rounded-[30px] shadow-sm">
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="25vw"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <div className="relative overflow-hidden rounded-[60px] border-2 border-primary/20 bg-white p-10 text-center shadow-sm md:p-14">
              <div className="pointer-events-none absolute -end-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -start-20 h-64 w-64 rounded-full bg-secondary/15 blur-3xl" />
              <div className="relative">
                <h2 className="mb-4 text-3xl font-black text-dark md:text-4xl">{t("ctaTitle")}</h2>
                <p className="mx-auto mb-8 max-w-xl text-lg text-gray-600">{t("ctaText")}</p>
                <Link
                  href={`/${loc}/reservation`}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-10 py-4 text-lg font-bold text-white shadow-lg transition hover:scale-105 hover:bg-primary/90"
                >
                  {t("ctaButton")}
                  <Icon name="arrowRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}