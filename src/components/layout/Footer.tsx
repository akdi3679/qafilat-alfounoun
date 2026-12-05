"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { isValidPhoneNumber } from "libphonenumber-js";
import { toast } from "sonner";
import { Icon, SocialIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { brand, type Locale } from "@/data/brand";
import { footerColumns, legalLinks } from "@/data/navigation";
import { settings } from "@/data/settings";

type SocialPlatform = "facebook" | "instagram" | "tiktok" | "youtube";
const socialIcon: Record<string, SocialPlatform> = {
  Facebook: "facebook",
  Instagram: "instagram",
  TikTok: "tiktok",
  YouTube: "youtube",
};

export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale() as Locale;
  const year = new Date().getFullYear();
  const [showPhone, setShowPhone] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);

  const schema = useMemo(
    () =>
      z
        .object({
          email: z
            .string()
            .trim()
            .toLowerCase()
            .email(t("newsletter.invalidEmail"))
            .max(254)
            .optional()
            .or(z.literal("")),
          phone: z
            .string()
            .trim()
            .max(24)
            .optional()
            .or(z.literal(""))
            .refine(
              (v) => !v || isValidPhoneNumber(v, settings.newsletter.defaultCountry),
              t("newsletter.invalidPhone")
            ),
        })
        .refine((d) => Boolean(d.email || d.phone), {
          message: t("newsletter.contactRequired"),
          path: ["email"],
        }),
    [t]
  );

  type Values = z.infer<typeof schema>;

  const {
    control,
    register,
    handleSubmit,
    reset,
    trigger,
    formState: { errors, isValid },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", phone: "" },
    mode: "onChange",
  });

  const mark = (f: string) => setTouched((p) => ({ ...p, [f]: true }));

  const onSubmit = async (values: Values) => {
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (res.status === 429) {
        toast.error(t("newsletter.rateLimit"));
        return;
      }
      if (!res.ok) {
        toast.error(t("newsletter.error"));
        return;
      }
      toast.success(t("newsletter.success"));
      reset();
      setShowPhone(false);
      setTouched({});
    } catch {
      toast.error(t("newsletter.error"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="footer-hill relative z-10 overflow-hidden pb-20 text-white lg:pb-10">
      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
        {/* ── Top row: big logo + slogan ─────────────────────── */}
        <div className="flex flex-col items-start gap-3">
          <Link
            href={`/${locale}`}
            aria-label={brand.name[locale]}
            className="inline-flex items-center gap-4"
          >
            <img
              src={brand.logo}
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 rounded-2xl object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
                     <p className="max-w-md text-sm italic text-gray-400">{brand.slogan[locale]}</p>

          </Link>
        </div>

        {/* ── Newsletter (compact) ─────────────────────────── */}
        <div className="mt-4 border-y border-white/10 py-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-lg font-bold">{t("newsletter.title")}</h3>
              <p className="mt-1 text-sm text-gray-400">{t("newsletter.subtitle")}</p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center"
            >
              <div className="relative flex-1 sm:min-w-[260px]">
                <Icon
                  name="mail"
                  className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
                />
                <Input
                  type="email"
                  autoComplete="email"
                  {...register("email")}
                  onBlur={() => mark("email")}
                  placeholder={t("newsletter.emailPlaceholder")}
                  className="h-11 rounded-full border-0 bg-white/10 ps-10 text-sm text-white placeholder:text-gray-500"
                />
              </div>

              {showPhone && (
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <div className="flex-1 sm:min-w-[200px]">
                      <input
                        type="tel"
                        dir="ltr"
                        inputMode="tel"
                        autoComplete="tel"
                        value={field.value ?? ""}
                        placeholder={t("newsletter.phonePlaceholder")}
                        onChange={(e) => {
                          field.onChange(e.target.value);
                          void trigger("phone");
                        }}
                        onBlur={() => {
                          field.onBlur();
                          mark("phone");
                        }}
                        className="h-11 w-full rounded-full border border-white/20 bg-white/10 px-4 text-sm text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                    </div>
                  )}
                />
              )}

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPhone((v) => !v)}
                  className="h-11 rounded-full border-white/20 px-4 text-sm text-white hover:bg-white/10"
                >
                  <Icon name={showPhone ? "minus" : "plus"} className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {showPhone ? t("newsletter.removePhone") : t("newsletter.addPhone")}
                  </span>
                </Button>
                <Button
                  type="submit"
                  disabled={busy || !isValid}
                  className="h-11 rounded-full bg-secondary px-6 text-sm font-bold text-white hover:bg-secondary/90"
                >
                  {busy ? t("newsletter.subscribing") : t("newsletter.subscribe")}
                </Button>
              </div>
            </form>
          </div>

          {(touched.email && errors.email) || (touched.phone && errors.phone) ? (
            <p className="mt-2 text-xs text-red-400">
              {errors.email?.message ?? errors.phone?.message}
            </p>
          ) : null}
        </div>

        {/* ── Columns ──────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-6 py-8 sm:grid-cols-4">
          {footerColumns.map((col) => (
            <div key={col.titleKey} className="space-y-2">
              <h4 className="mb-2 text-sm font-bold text-white">{t(col.titleKey)}</h4>
              {col.links.map((l) => (
                <Link
                  key={l.href}
                  href={`/${locale}${l.href === "/" ? "" : l.href}`}
                  className="block text-sm text-gray-400 transition hover:text-white"
                >
                  {t(l.labelKey)}
                </Link>
              ))}
            </div>
          ))}
        </div>

        {/* ── Contact + socials (bottom) ───────────────────── */}
        <div className="border-t border-white/10 py-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-gray-400">
              <a
                href={`mailto:${brand.email}`}
                className="inline-flex items-center gap-2 transition hover:text-white"
              >
                <Icon name="mail" className="h-4 w-4 text-primary" />
                {brand.email}
              </a>
              <a
                href={`tel:${brand.phone.replace(/\s/g, "")}`}
                dir="ltr"
                className="inline-flex items-center gap-2 transition hover:text-white"
              >
                <Icon name="phone" className="h-4 w-4 text-primary" />
                {brand.phone}
              </a>
              <span className="inline-flex items-center gap-2">
                <Icon name="pin" className="h-4 w-4 text-primary" />
                {brand.address[locale]}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="me-2 text-xs font-bold uppercase tracking-widest text-gray-500">
                {t("followUs")}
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
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-primary"
                  >
                    <SocialIcon name={icon} className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Bottom bar ───────────────────────────────────── */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-gray-500 sm:flex-row">
          <p>{t("copyright", { year })}</p>
          <div className="flex flex-wrap justify-center gap-5">
            {legalLinks.map((l) => (
              <Link
                key={l.href}
                href={`/${locale}${l.href}`}
                className="transition hover:text-white"
              >
                {t(l.labelKey)}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}