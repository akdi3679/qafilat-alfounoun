"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { isValidPhoneNumber } from "libphonenumber-js";
import { toast } from "sonner";
import { Icon, SocialIcon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { contactMessageMaxLength, contactSubjects } from "@/data/contact";
import { brand, type Locale } from "@/data/brand";
import { mapEmbedUrl } from "@/data/map";
import { settings } from "@/data/settings";
import { cn } from "@/lib/utils";

type SocialPlatform = "facebook" | "instagram" | "tiktok" | "youtube";
const socialIcon: Record<string, SocialPlatform> = {
  Facebook: "facebook",
  Instagram: "instagram",
  TikTok: "tiktok",
  YouTube: "youtube",
};

export function ContactSection({ hideHeader = false }: { hideHeader?: boolean } = {}) {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.contact");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [subject, setSubject] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [subjectTouched, setSubjectTouched] = useState(false);
  const [customTouched, setCustomTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  const other = contactSubjects.find((s) => s.isOther);
  const isOther = subject === other?.id;

  const schema = useMemo(
    () =>
      z
        .object({
          name: z.string().trim().min(2, t("form.errors.nameMin")).max(100),
          email: z
            .string()
            .trim()
            .toLowerCase()
            .max(254)
            .optional()
            .or(z.literal(""))
            .refine(
              (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
              t("form.errors.emailInvalid")
            ),
          phone: z
            .string()
            .trim()
            .max(24)
            .optional()
            .or(z.literal(""))
            .refine(
              (v) => !v || isValidPhoneNumber(v, settings.newsletter.defaultCountry),
              t("form.errors.phoneInvalid")
            ),
          message: z
            .string()
            .trim()
            .min(10, t("form.errors.messageMin"))
            .max(contactMessageMaxLength),
          website: z.string().max(0),
        })
        .refine(
          (d) => Boolean(d.email) || Boolean(d.phone),
          { message: t("form.errors.contactMethod"), path: ["email"] }
        ),
    [t]
  );

  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", message: "", website: "" },
    mode: "onChange",
  });

  const mark = (f: string) => setTouched((p) => ({ ...p, [f]: true }));

  const subjectValid = Boolean(subject) && (!isOther || customSubject.trim().length > 0);

  const onSubmit = async (values: Values) => {
    if (!subject) {
      setSubjectTouched(true);
      return;
    }
    if (isOther && !customSubject.trim()) {
      setCustomTouched(true);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email || undefined,
          phone: values.phone || undefined,
          message: values.message,
          website: values.website,
          subjectId: subject,
          customSubject: isOther ? customSubject.trim() : undefined,
          locale,
        }),
      });
      if (!res.ok) {
        toast.error(t("form.error"));
        return;
      }
      toast.success(t("form.success"));
      reset();
      setSubject("");
      setCustomSubject("");
      setTouched({});
      setSubjectTouched(false);
      setCustomTouched(false);
    } catch {
      toast.error(t("form.error"));
    } finally {
      setBusy(false);
    }
  };

  const field = (invalid: boolean) =>
    cn(
      "w-full rounded-2xl border bg-gray-50 py-4 pe-4 ps-12 outline-none transition-colors focus:bg-white",
      invalid ? "border-red-500" : "border-gray-200 focus:border-primary"
    );

  return (
    <section className="relative overflow-hidden bg-cream py-24">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex select-none justify-center">
        <span className="translate-y-10 text-[16rem] font-black leading-none text-primary/[0.05]">
          {brand.name[locale]}
        </span>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-full bg-gradient-to-t from-secondary/10 via-primary/5 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
               {!hideHeader && (
          <ScrollReveal>
            <div className="mb-14 text-center">
              <h2 className="mb-4 text-4xl font-black text-dark md:text-6xl">{t("title")}</h2>
              <p className="mx-auto max-w-2xl text-xl text-gray-500">{t("subtitle")}</p>
            </div>
          </ScrollReveal>
        )}

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
          {/* ── Form ─────────────────────────────────────────── */}
          <ScrollReveal direction="right">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-6 rounded-[40px] border border-gray-100 bg-white p-8 shadow-lg md:p-10"
            >
              {/* Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                {...register("website")}
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              {/* Name */}
              <div>
                <label htmlFor="c-name" className="mb-2 block text-sm font-medium text-gray-700">
                  {t("form.name")}
                </label>
                <div className="relative">
                  <Icon name="user" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/60" />
                  <input
                    id="c-name"
                    type="text"
                    autoComplete="name"
                    placeholder={t("form.namePlaceholder")}
                    {...register("name")}
                    onBlur={() => mark("name")}
                    className={field(Boolean(touched.name && errors.name))}
                  />
                </div>
                {touched.name && errors.name && (
                  <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="c-email" className="mb-2 block text-sm font-medium text-gray-700">
                  {t("form.email")}
                </label>
                <div className="relative">
                  <Icon name="mail" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/60" />
                  <input
                    id="c-email"
                    type="email"
                    autoComplete="email"
                    placeholder={t("form.emailPlaceholder")}
                    {...register("email")}
                    onBlur={() => mark("email")}
                    className={field(Boolean(touched.email && errors.email))}
                  />
                </div>
                {touched.email && errors.email && (
                  <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="c-phone" className="mb-2 block text-sm font-medium text-gray-700">
                  {t("form.phone")}
                </label>
                <div className="relative">
                  <Icon name="phone" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/60" />
                  <input
                    id="c-phone"
                    type="tel"
                    dir="ltr"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder={t("form.phonePlaceholder")}
                    {...register("phone")}
                    onBlur={() => mark("phone")}
                    className={field(Boolean(touched.phone && errors.phone))}
                  />
                </div>
                {touched.phone && errors.phone && (
                  <p className="mt-1 text-sm text-red-500">{errors.phone.message}</p>
                )}
              </div>

              {/* Subject */}
              <div>
                <label htmlFor="c-subject" className="mb-2 block text-sm font-medium text-gray-700">
                  {t("form.subject")}
                </label>
                <select
                  id="c-subject"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    setSubjectTouched(false);
                    if (!e.target.value) setCustomSubject("");
                  }}
                  onBlur={() => setSubjectTouched(true)}
                  className={cn(
                    "w-full rounded-2xl border bg-gray-50 p-4 outline-none transition-colors focus:bg-white",
                    subjectTouched && !subject ? "border-red-500" : "border-gray-200 focus:border-primary"
                  )}
                >
                  <option value="">{t("form.subjectPlaceholder")}</option>
                  {contactSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {t(s.key)}
                    </option>
                  ))}
                </select>
                {subjectTouched && !subject && (
                  <p className="mt-1 text-sm text-red-500">{t("form.subjectRequired")}</p>
                )}
              </div>

              {/* Custom subject */}
              {isOther && (
                <div>
                  <label htmlFor="c-custom" className="mb-2 block text-sm font-medium text-gray-700">
                    {t("form.customSubject")}
                  </label>
                  <input
                    id="c-custom"
                    type="text"
                    value={customSubject}
                    placeholder={t("form.customSubjectPlaceholder")}
                    onChange={(e) => {
                      setCustomSubject(e.target.value);
                      if (customTouched) setCustomTouched(false);
                    }}
                    onBlur={() => setCustomTouched(true)}
                    className={cn(
                      "w-full rounded-2xl border bg-gray-50 p-4 outline-none transition-colors focus:bg-white",
                      customTouched && !customSubject.trim()
                        ? "border-red-500"
                        : "border-gray-200 focus:border-primary"
                    )}
                  />
                  {customTouched && !customSubject.trim() && (
                    <p className="mt-1 text-sm text-red-500">{t("form.customSubjectRequired")}</p>
                  )}
                </div>
              )}

              {/* Message */}
              <div>
                <label htmlFor="c-message" className="mb-2 block text-sm font-medium text-gray-700">
                  {t("form.message")}
                </label>
                <div className="relative">
                  <Icon name="mail" className="pointer-events-none absolute start-4 top-4 h-5 w-5 text-primary/60" />
                  <textarea
                    id="c-message"
                    rows={5}
                    maxLength={contactMessageMaxLength}
                    placeholder={t("form.messagePlaceholder")}
                    {...register("message")}
                    onBlur={() => mark("message")}
                    className={cn(field(Boolean(touched.message && errors.message)), "resize-none")}
                  />
                </div>
                {touched.message && errors.message && (
                  <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={!isValid || busy || !subjectValid}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-5 text-lg font-bold text-white shadow-lg transition-all hover:bg-primary/90 hover:shadow-xl disabled:pointer-events-none disabled:opacity-50"
              >
                {busy ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    {t("form.sending")}
                  </>
                ) : (
                  <>
                    <Icon name="arrowRight" className={cn("h-5 w-5", locale === "ar" && "rotate-180")} />
                    {t("form.submit")}
                  </>
                )}
              </button>
            </form>
          </ScrollReveal>

          {/* ── Info card + map ─────────────────────────────── */}
          <ScrollReveal direction="left" delay={0.2}>
            <div className="flex h-full flex-col gap-6">
              {/* Contact info */}
              <div className="rounded-[40px] border border-gray-100 bg-white p-8 shadow-lg md:p-10">
                <h3 className="mb-6 text-2xl font-bold text-dark">{t("info.title")}</h3>
                <ul className="space-y-5">
                  <li className="flex items-center gap-4">
                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Icon name="phone" className="h-6 w-6 text-primary" />
                    </span>
                    <span>
                      <span className="block text-xs uppercase tracking-widest text-gray-400">
                        {t("info.phoneLabel")}
                      </span>
                      <a href={"tel:" + brand.phone.replace(/\s/g, "")} dir="ltr" className="font-medium text-gray-700 hover:text-primary">
                        {brand.phone}
                      </a>
                    </span>
                  </li>
                  <li className="flex items-center gap-4">
                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Icon name="mail" className="h-6 w-6 text-primary" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs uppercase tracking-widest text-gray-400">
                        {t("info.emailLabel")}
                      </span>
                      <a href={"mailto:" + brand.email} className="block truncate font-medium text-gray-700 hover:text-primary">
                        {brand.email}
                      </a>
                    </span>
                  </li>
                  <li className="flex items-center gap-4">
                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Icon name="pin" className="h-6 w-6 text-primary" />
                    </span>
                    <span>
                      <span className="block text-xs uppercase tracking-widest text-gray-400">
                        {t("info.addressLabel")}
                      </span>
                      <span className="font-medium text-gray-700">{brand.address[locale]}</span>
                    </span>
                  </li>
                </ul>

                {/* Social icons */}
                <div className="mt-8 flex items-center gap-2 border-t border-gray-100 pt-6">
                  <span className="me-2 text-xs font-bold uppercase tracking-widest text-gray-500">
                    {t("info.followUs")}
                  </span>
                  {brand.social.map((s) => {
                    const icon = socialIcon[s.platform];
                    if (!icon) return null;
                    return (
                      <a
                        key={s.platform}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.platform}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-cream transition-colors hover:bg-primary hover:text-white"
                      >
                        <SocialIcon name={icon} className="h-4 w-4 text-dark" />
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* Google Maps */}
              <div className="overflow-hidden rounded-[40px] border border-gray-100 bg-white shadow-lg">
                {mapLoaded ? (
                  <iframe
                    title={t("info.mapTitle")}
                    src={mapEmbedUrl(locale)}
                    className="h-72 w-full border-0 sm:h-80"
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setMapLoaded(true)}
                    className="map-facade flex h-72 w-full flex-col items-center justify-center gap-4 p-6 text-center transition hover:bg-primary/5 sm:h-80"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-lg">
                      <Icon name="pin" className="h-8 w-8 text-primary" />
                    </span>
                    <p className="max-w-xs text-sm font-semibold text-dark">
                      {t("info.mapFacade")}
                    </p>
                    <span className="rounded-full bg-dark px-6 py-3 text-sm font-bold text-white transition hover:bg-dark/85">
                      {t("info.loadMap")}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}