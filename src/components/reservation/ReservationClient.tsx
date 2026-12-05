"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { isValidPhoneNumber } from "libphonenumber-js";
import { toast } from "sonner";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { serviceOptions } from "@/data/catalog";
import { panelMedia } from "@/data/panel";
import { brand, type Locale } from "@/data/brand";
import { bookingTypes, preferredTimes, childrenRange, type BookingType } from "@/data/reservation";
import { cn } from "@/lib/utils";

export function ReservationClient() {
  const locale = useLocale() as Locale;
  const t = useTranslations("reservationPage");
  const rtl = locale === "ar";

  const [type, setType] = useState<BookingType>("private");
  const [bannerFailed, setBannerFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const schema = useMemo(
    () =>
      z.object({
        service: z.string().min(1, t("errors.service")),
        customService: z.string().max(120).optional(),
        children: z
          .number()
          .int()
          .min(childrenRange.min, t("errors.children"))
          .max(childrenRange.max, t("errors.children")),
        eventName: z.string().max(120).optional(),
        name: z.string().trim().min(2, t("errors.name")).max(100),
        phone: z
          .string()
          .trim()
          .min(6, t("errors.phoneRequired"))
          .max(24)
          .refine((v) => isValidPhoneNumber(v, "TN"), t("errors.phone")),
        email: z
          .string()
          .trim()
          .max(254)
          .optional()
          .or(z.literal(""))
          .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), t("errors.email")),
        location: z.string().trim().min(2, t("errors.location")).max(160),
        preferredDate: z.string().optional(),
        preferredTime: z.enum(preferredTimes),
        notes: z.string().max(600).optional(),
      }),
    [t]
  );

  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      service: "",
      children: 8,
      name: "",
      phone: "",
      email: "",
      location: "",
      eventName: "",
      preferredDate: "",
      preferredTime: "flexible",
      notes: "",
    },
  });

  const values = watch();
  const otherOption = serviceOptions.find((s) => s.slug === "other");
  const isOther = Boolean(otherOption) && values.service === otherOption?.slug;

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = q.get("service");
    const n = q.get("name");
    const l = q.get("location");
    if (s) setValue("service", s, { shouldValidate: true });
    if (n) setValue("name", n, { shouldValidate: true });
    if (l) setValue("location", l, { shouldValidate: true });
  }, [setValue]);

  const today = new Date().toISOString().slice(0, 10);

  const onSubmit = async (data: Values) => {
    setBusy(true);
    try {
      const res = await fetch("/api/reservation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type, locale }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(t("error"));
        return;
      }
      setReference(json.reference ?? "—");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error(t("error"));
    } finally {
      setBusy(false);
    }
  };

  const field = (bad?: boolean) =>
    cn(
      "w-full rounded-2xl border bg-white p-4 outline-none transition focus:border-primary",
      bad ? "border-red-500" : "border-gray-200"
    );
  const label = "mb-2 block text-sm font-medium text-gray-700";
  const err = "mt-1 text-sm text-red-500";

  return (
    <>
      {/* ── Banner: media is clipped, title overflows past the bottom edge ── */}
      <div className="relative z-30 w-full">
       <div className="relative h-[52vh] md:h-[72vh] min-h-[300px]  w-full overflow-hidden bg-cream">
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
          className="object-cover pt-12 md:object-contain"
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
        {/* title layer — sits outside the clipped media, crosses the edge, stays on top */}
        <div className="pointer-events-none absolute inset-x-0 -bottom-14 z-30 px-6 text-center sm:-bottom-16 sm:px-8">
          <div className="relative mx-auto max-w-3xl">
            <span
              aria-hidden="true"
              className="absolute inset-x-4 -top-8 -bottom-8 -z-10 rounded-[80px] bg-cream/75 blur-2xl"
            />
            <span className="mb-3 inline-block rounded-full bg-white/90 px-5 py-2 text-xs font-bold uppercase tracking-widest text-primary shadow-md ring-1 ring-primary/10 backdrop-blur">
              {t("eyebrow")}
            </span>
            <h1 className="text-4xl font-black leading-tight text-dark [text-shadow:0_2px_22px_rgba(254,250,241,0.95)] md:text-6xl">
              {t("title")}
            </h1>
          </div>
        </div>
      </div>

      <section className="relative z-0 bg-cream pb-24 pt-24 sm:pt-28">
        <div className="mx-auto max-w-3xl px-6 sm:px-8">
          <p className="mx-auto mb-6 max-w-xl text-center text-lg text-gray-600">{t("subtitle")}</p>

         

          {reference ? (
            <ScrollReveal>
              <div className="relative overflow-hidden rounded-[60px] border-2 border-primary/20 bg-white p-10 text-center shadow-xl md:p-14">
                <div className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-16 -start-16 h-56 w-56 rounded-full bg-secondary/15 blur-3xl" />
                <div className="relative">
                  <span className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-secondary/15 text-4xl">🎉</span>
                  <h2 className="mb-3 text-3xl font-black text-dark md:text-4xl">{t("success.title")}</h2>
                  <p className="mx-auto mb-6 max-w-md text-gray-600">{t("success.text")}</p>
                  <p className="mb-8 inline-block rounded-full bg-cream px-6 py-2.5 font-mono font-bold text-primary">{reference}</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a
                      href={`tel:${brand.phone.replace(/\s/g, "")}`}
                      className="inline-flex items-center gap-2 rounded-full bg-secondary px-7 py-3.5 font-bold text-white shadow-lg transition hover:bg-secondary/90"
                    >
                      <Icon name="phone" className="h-4 w-4" />
                      {t("success.call")}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setReference(null);
                        reset();
                        setType("private");
                      }}
                      className="rounded-full border border-gray-200 bg-white px-7 py-3.5 font-bold text-dark transition hover:border-primary"
                    >
                      {t("success.again")}
                    </button>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ) : (
            <ScrollReveal>
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-7 rounded-[40px] border border-gray-100 bg-white p-7 shadow-lg md:p-10"
              >
                {/* Type */}
                <div>
                  <span className={label}>{t("form.type")}</span>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {bookingTypes.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setType(b.id)}
                        aria-pressed={type === b.id}
                        className={cn(
                          "rounded-[30px] border-2 p-5 text-start transition",
                          type === b.id
                            ? "border-primary bg-primary/5 shadow-md"
                            : "border-gray-200 bg-cream hover:border-primary/40"
                        )}
                      >
                        <span className="mb-2 block text-3xl">{b.emoji}</span>
                        <span className="block font-bold text-dark">{t(b.labelKey)}</span>
                        <span className="mt-1 block text-sm text-gray-500">{t(b.descKey)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Service */}
                <div>
                  <label htmlFor="r-service" className={label}>{t("form.service")}</label>
                  <select id="r-service" {...register("service")} className={field(Boolean(errors.service))}>
                    <option value="">{t("form.servicePlaceholder")}</option>
                    {serviceOptions.map((s) => (
                      <option key={s.slug} value={s.slug}>{s.name[locale]}</option>
                    ))}
                  </select>
                  {errors.service && <p className={err}>{errors.service.message}</p>}
                </div>

                {isOther && (
                  <div>
                    <label htmlFor="r-custom" className={label}>{t("form.customService")}</label>
                    <input id="r-custom" {...register("customService")} className={field()} placeholder={t("form.customServicePlaceholder")} />
                  </div>
                )}

                {/* Children + event */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="r-children" className={label}>{t("form.children")}</label>
                    <input
                      id="r-children"
                      type="number"
                      min={childrenRange.min}
                      max={childrenRange.max}
                      {...register("children", { valueAsNumber: true })}
                      className={field(Boolean(errors.children))}
                    />
                    {errors.children && <p className={err}>{errors.children.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="r-event" className={label}>{t("form.eventName")}</label>
                    <input id="r-event" {...register("eventName")} className={field()} placeholder={t("form.eventNamePlaceholder")} />
                  </div>
                </div>

                {/* Identity */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="r-name" className={label}>{t("form.name")}</label>
                    <div className="relative">
                      <Icon name="user" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/50" />
                      <input id="r-name" autoComplete="name" {...register("name")} className={cn(field(Boolean(errors.name)), "ps-12")} placeholder={t("form.namePlaceholder")} />
                    </div>
                    {errors.name && <p className={err}>{errors.name.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="r-phone" className={label}>{t("form.phone")}</label>
                    <div className="relative">
                      <Icon name="phone" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/50" />
                      <input id="r-phone" type="tel" dir="ltr" inputMode="tel" autoComplete="tel" {...register("phone")} className={cn(field(Boolean(errors.phone)), "ps-12")} placeholder={t("form.phonePlaceholder")} />
                    </div>
                    {errors.phone && <p className={err}>{errors.phone.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="r-email" className={label}>{t("form.email")}</label>
                    <div className="relative">
                      <Icon name="mail" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/50" />
                      <input id="r-email" type="email" autoComplete="email" {...register("email")} className={cn(field(Boolean(errors.email)), "ps-12")} placeholder={t("form.emailPlaceholder")} />
                    </div>
                    {errors.email && <p className={err}>{errors.email.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="r-location" className={label}>{t("form.location")}</label>
                    <div className="relative">
                      <Icon name="pin" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/50" />
                      <input id="r-location" {...register("location")} className={cn(field(Boolean(errors.location)), "ps-12")} placeholder={t("form.locationPlaceholder")} />
                    </div>
                    {errors.location && <p className={err}>{errors.location.message}</p>}
                  </div>
                </div>

                {/* Preferred date + time */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="r-date" className={label}>{t("form.preferredDate")}</label>
                    <input id="r-date" type="date" min={today} {...register("preferredDate")} className={field()} />
                  </div>
                  <div>
                    <label htmlFor="r-time" className={label}>{t("form.preferredTime")}</label>
                    <select id="r-time" {...register("preferredTime")} className={field()}>
                      {preferredTimes.map((s) => (
                        <option key={s} value={s}>
                          {s === "flexible" ? t("form.flexible") : s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="-mt-3 text-xs text-gray-400">{t("prefer.text")}</p>

                {/* Notes */}
                <div>
                  <label htmlFor="r-notes" className={label}>{t("form.notes")}</label>
                  <textarea id="r-notes" rows={4} {...register("notes")} className={cn(field(), "resize-none")} placeholder={t("form.notesPlaceholder")} />
                </div>

                <button
                  type="submit"
                  disabled={!isValid || busy}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-5 text-lg font-bold text-white shadow-lg transition hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
                >
                  {busy ? (
                    <>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      {t("sending")}
                    </>
                  ) : (
                    <>
                      <Icon name="calendar" className="h-5 w-5" />
                      {t("submit")}
                      <Icon name="arrowRight" className={cn("h-5 w-5", rtl && "rotate-180")} />
                    </>
                  )}
                </button>
                <p className="text-center text-xs text-gray-500">{t("note")}</p>
              </form>
               <ol className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-gray-400">
            {["s1", "s2", "s3"].map((k, i) => (
              <li key={k} className="flex items-center gap-2">
                <span className="text-[10px] font-black text-gray-300">{i + 1}</span>
                <span>{t(`steps.${k}`)}</span>
              </li>
            ))}
          </ol>
            </ScrollReveal>
          )}
        </div>
      </section>
    </>
  );
}