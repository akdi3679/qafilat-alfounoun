"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icons";
import { bottomNav } from "@/data/navigation";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const t = useTranslations("navigation");
  const locale = useLocale();
  const pathname = usePathname();
  const [pulse, setPulse] = useState<string | null>(null);

  const stripped = pathname.replace(/^\/(fr|ar)/, "") || "/";
  const isActive = (href: string) => (href === "/" ? stripped === "/" : stripped.startsWith(href));

  useEffect(() => {
    if (!pulse) return;
    const id = window.setTimeout(() => setPulse(null), 460);
    return () => window.clearTimeout(id);
  }, [pulse]);

  const mid = Math.floor(bottomNav.length / 2);

  return (
    <nav className="fixed inset-x-3 bottom-3 z-40 lg:hidden" aria-label={t("bottomNav")}>
      <div className="mx-auto flex max-w-md items-center justify-around rounded-full border border-gray-200/60 bg-white/85 px-2 py-2 shadow-lg backdrop-blur-lg">
        {bottomNav.map((i, idx) => {
          const active = isActive(i.href);
          return (
            <Link key={i.href} href={`/${locale}${i.href === "/" ? "" : i.href}`}
              onClick={() => setPulse(i.href)} aria-current={active ? "page" : undefined}
              className={cn("touch-target flex flex-col items-center justify-center gap-0.5 rounded-full px-3 py-1 transition-colors",
                active ? "text-primary" : "text-gray-500",
                pulse === i.href && (idx === mid ? "animate-stretch-center" : "animate-stretch"))}>
              <Icon name={i.icon} className={cn("h-5 w-5", active && "stroke-[2.5]")} />
              <span className="text-[10px] font-medium leading-none">{t(i.labelKey)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}