"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { serviceOptions } from "@/data/catalog";
import { panelMedia } from "@/data/panel";
import type { Locale } from "@/data/brand";
import { cn } from "@/lib/utils";

export function ReservationSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.reservation");
  const router = useRouter();

  const [service, setService] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [failed, setFailed] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (service) q.set("service", service);
    if (name) q.set("name", name);
    if (location) q.set("location", location);
    router.push(`/${locale}/reservation?${q.toString()}`);
  };

  const rtl = locale === "ar";

  return (
    <section className="bg-white">
      {/* Full-width image banner */}
      <div className="relative h-[40vh] min-h-[300px] w-full overflow-hidden bg-cream">
        {/* Desktop only: soft blurred fill so the whole artwork stays visible */}
        {!failed && (
          <Image
            src="/images/reservation-banner.png"
            alt=""
            fill
            aria-hidden="true"
            sizes="100vw"
            className="hidden scale-110 object-cover opacity-70 blur-2xl md:block"
          />
        )}

        <Image
          src="/images/reservation-banner.png"
          alt={t("title")}
          fill
          sizes="100vw"
          className="object-cover md:object-contain"
          onError={() => setFailed(true)}
          priority
        />

        {failed && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
            <Image
              src={panelMedia.image}
              alt={panelMedia.alt[locale]}
              width={200}
              height={200}
              className="object-contain opacity-80"
            />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
      </div>

      {/* Content container */}
      <div className="mx-auto max-w-4xl px-6 py-16 sm:px-8">
        <ScrollReveal>
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-4xl font-black text-dark md:text-5xl">{t("title")}</h2>
            <p className="mx-auto max-w-2xl text-xl text-gray-600">{t("aspiration")}</p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <form onSubmit={submit} className="space-y-6">
            <div>
              <label htmlFor="res-service" className="mb-2 block text-sm font-medium text-gray-700">
                {t("service")}
              </label>
              <select
                id="res-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                required
                className="w-full rounded-2xl border border-gray-200 bg-white p-4 outline-none transition-colors focus:border-primary"
              >
                <option value="">{t("selectService")}</option>
                {serviceOptions.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name[locale]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-4 md:flex-row">
              <div className="flex-1">
                <label htmlFor="res-name" className="mb-2 block text-sm font-medium text-gray-700">
                  {t("name")}
                </label>
                <div className="relative">
                  <Icon name="user" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    id="res-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("namePlaceholder")}
                    required
                    className="w-full rounded-2xl border border-gray-200 bg-white py-4 pe-4 ps-12 outline-none transition-colors focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex-1">
                <label htmlFor="res-location" className="mb-2 block text-sm font-medium text-gray-700">
                  {t("location")}
                </label>
                <div className="relative">
                  <Icon name="pin" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    id="res-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={t("locationPlaceholder")}
                    required
                    className="w-full rounded-2xl border border-gray-200 bg-white py-4 pe-4 ps-12 outline-none transition-colors focus:border-primary"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-secondary px-10 py-5 text-lg font-bold text-white shadow-lg transition hover:bg-secondary/90 md:w-auto"
              >
                <Icon name="calendar" className="h-5 w-5" />
                {t("button")}
                <Icon name="chevronRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
              </button>
            </div>
          </form>
        </ScrollReveal>
      </div>
    </section>
  );
}