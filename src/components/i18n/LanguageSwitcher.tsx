"use client";
import { useLocale } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import { Globe } from "lucide-react";
export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const switchLocale = (newLocale) => {
    const segments = pathname.split("/");
    segments[1] = newLocale;
    router.push(segments.join("/"));
  };
  return (
    <div className="flex items-center gap-2">
      <Globe className="w-4 h-4" />
      <button onClick={() => switchLocale("fr")} className={`px-2 py-1 text-sm rounded ${locale === "fr" ? "bg-black text-white" : "hover:bg-gray-100"}`}>FR</button>
      <button onClick={() => switchLocale("ar")} className={`px-2 py-1 text-sm rounded ${locale === "ar" ? "bg-black text-white" : "hover:bg-gray-100"}`}>AR</button>
    </div>
  );
}