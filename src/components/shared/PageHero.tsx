import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { brand, type Locale } from "@/data/brand";

export function PageHero({
  locale,
  title,
  subtitle,
  eyebrow,
}: {
  locale: Locale;
  title: string;
  subtitle?: string;
  eyebrow?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-cream pb-14 pt-30 md:pt-24">
      <div className="watermark-text start-0 top-8">{brand.name[locale]}</div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 text-center sm:px-8">
        <ScrollReveal>
          {eyebrow && (
            <span className="mb-5 inline-block rounded-full bg-primary/10 px-5 py-2 text-xs font-bold uppercase tracking-widest text-primary">
              {eyebrow}
            </span>
          )}
          <h1 className="mb-5 text-5xl font-black leading-tight text-dark md:text-7xl">{title}</h1>
          {subtitle && (
            <p className="mx-auto max-w-2xl text-lg text-gray-500 md:text-xl">{subtitle}</p>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}