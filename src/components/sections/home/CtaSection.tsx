"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import type { Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

export function CtaSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.cta");
  const rtl = locale === "ar";

  return (
    <section className="relative z-0 bg-white pb-10 pt-24">
      <div className="mx-auto max-w-5xl px-6 text-center sm:px-8">
        <ScrollReveal>
          <h2 className="mb-6 text-4xl font-black text-dark md:text-6xl">{t("title")}</h2>
        </ScrollReveal>
        <ScrollReveal delay={0.15}>
          <p className="mx-auto mb-3 max-w-2xl text-xl text-gray-600">{t("subtitle")}</p>
        </ScrollReveal>

        <div className="relative w-full md:mx-auto md:max-w-sm lg:max-w-md">
          <div className="relative w-full">
            <Image
              src="/images/cta.png"
              alt="CTA Visual"
              width={1200}
              height={800}
              className="h-auto w-full"
              priority
            />
          </div>

          <div className="absolute inset-x-0 bottom-[-40px] flex flex-col w-auto items-center justify-center gap-4 px-4 sm:bottom-[50px] sm:flex-row">
            <Link
              href={`/${locale}/reservation`}
              className="z-10 inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-2xl bg-primary px-8 py-4 font-bold text-white shadow-xl transition-all hover:scale-105 hover:bg-primary/90 "
            >
              {t("bookNow")}
              <Icon name="arrowRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
            </Link>
            <Link
              href={`/${locale}/contact`}
              className="z-10 inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-2xl border-2 border-white bg-white/90 px-8 py-4 font-bold text-dark shadow-xl backdrop-blur transition-all hover:scale-105 hover:bg-white "
            >
              {t("contactUs")}
            </Link>
          </div>
        </div>
      </div>

      <div className="h-32 sm:h-40 md:h-24" />
    </section>
  );
}