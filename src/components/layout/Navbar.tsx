"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icons";
import { useScrollDirection } from "@/lib/hooks/useScrollDirection";
import { localeOptions, mainNav } from "@/data/navigation";
import { brand, type Locale } from "@/data/brand";
import { cn } from "@/lib/utils";
import { CartButton } from "@/components/providers/CartProvider";

export function Navbar() {
  const t = useTranslations("navigation");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const { isVisible } = useScrollDirection();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  const stripped = pathname.replace(/^\/(fr|ar)/, "") || "/";
  const isActive = (href: string) => (href === "/" ? stripped === "/" : stripped.startsWith(href));

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open]);

  const switchLocale = (next: string) => {
    router.replace(`/${next}${stripped === "/" ? "" : stripped}`);
    setLangOpen(false);
    setOpen(false);
  };

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40">
        <div className={cn("transition-transform duration-300", isVisible ? "translate-y-0" : "-translate-y-full")}>
          <nav className="nav-glass" aria-label={t("mainNav")}>
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
              <Link href={`/${locale}`} aria-label={brand.name[locale]} className="flex items-center gap-3 py-2">
<img
              src={brand.logo}
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 rounded-2xl object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />              </Link>

              <div className="hidden items-center gap-7 lg:flex">
                {mainNav.map((i) => (
                  <Link key={i.href} href={`/${locale}${i.href === "/" ? "" : i.href}`}
                    className={cn("text-sm font-medium transition-colors hover:text-primary",
                      isActive(i.href) ? "font-bold text-primary" : "text-gray-600")}>
                    {t(i.labelKey)}
                  </Link>
                ))}
              </div>

              <div className="flex flex-column items-center gap-1">
                <div ref={langRef} className="relative">
                  <button type="button" onClick={() => setLangOpen((v) => !v)} aria-expanded={langOpen}
                    aria-label={t("switchLang")}
                    className="touch-target flex items-center justify-center rounded-full p-2 transition hover:bg-gray-100">
                    <Icon name="globe" className="h-5 w-5 text-dark" />
                  </button>
                  {langOpen && (
                    <div className="absolute end-0 top-full z-50 mt-2 w-40 rounded-2xl border border-gray-200/50 bg-white/900 py-1 shadow-lg backdrop-blur-lg">
                      {localeOptions.map((l) => (
                        <button key={l.code} type="button" onClick={() => switchLocale(l.code)}
                          className={cn("flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium transition hover:bg-gray-100",
                            locale === l.code ? "text-primary" : "text-gray-600")}>
                          {t(l.labelKey)}
                          {locale === l.code && <Icon name="check" className="h-4 w-4 text-primary" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                  <CartButton />


                <button type="button" onClick={() => setOpen(true)} aria-label={t("openMenu")}
                  className="touch-target flex items-center justify-center p-2 lg:hidden">
                  <Icon name="menu" className="h-6 w-6 text-dark" />
                </button>
              </div>
            </div>
          </nav>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[65] lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute end-0 top-0 h-full w-72 overflow-y-auto bg-white p-6 shadow-xl">
            <div className="mb-8 flex items-center justify-between">
              <span className="text-xl font-black text-dark">{t("menu")}</span>
              <button type="button" onClick={() => setOpen(false)} aria-label={t("closeMenu")}
                className="touch-target flex items-center justify-center p-2">
                <Icon name="close" className="h-6 w-6" />
              </button>
            </div>
            <nav className="space-y-3">
              {mainNav.map((i) => (
                <Link key={i.href} href={`/${locale}${i.href === "/" ? "" : i.href}`} onClick={() => setOpen(false)}
                  className={cn("flex items-center gap-3 rounded-xl px-4 py-3 text-lg font-medium transition-colors",
                    isActive(i.href) ? "bg-primary/10 text-primary" : "text-gray-700 hover:bg-gray-100")}>
                  <Icon name={i.icon} className="h-5 w-5" />
                  {t(i.labelKey)}
                </Link>
              ))}
              <button type="button" onClick={() => switchLocale(locale === "fr" ? "ar" : "fr")}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-lg font-medium text-gray-700 transition-colors hover:bg-gray-100">
                <Icon name="globe" className="h-5 w-5" />
                {locale === "fr" ? t("languageAr") : t("languageFr")}
              </button>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}