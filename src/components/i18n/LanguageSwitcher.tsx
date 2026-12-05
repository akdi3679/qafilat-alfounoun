"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import { locales, type Locale } from "@/data/brand";

export function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (newLocale: Locale) => {
    router.push(pathname.replace(`/${locale}`, `/${newLocale}`));
  };

  return (
    <div className="flex items-center gap-2">
      {locales.map((l) => (
        <button
          key={l}
          onClick={() => switchLocale(l)}
          aria-label={l === "fr" ? "Français" : "العربية"}
          className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
            locale === l
              ? "bg-primary text-white shadow-md"
              : "bg-cream text-dark hover:bg-gray-200"
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}