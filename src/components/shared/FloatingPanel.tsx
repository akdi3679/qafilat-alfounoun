"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icons";
import { settings } from "@/data/settings";
import type { Locale } from "@/data/brand";

function broadcast(open: boolean) {
  window.dispatchEvent(new CustomEvent("qafilat:panel", { detail: { open } }));
}

export function FloatingPanel() {
  const t = useTranslations("panel");
  const locale = useLocale() as Locale;
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stripped = useMemo(() => pathname.replace(/^\/(fr|ar)/, "") || "/", [pathname]);

  useEffect(() => {
    if (stripped.startsWith("/reservation")) return;
    const last = window.localStorage.getItem(settings.panel.key);
    const now = Date.now();
    
    // 20-minute site-wide cooldown
    if (last && now - Number.parseInt(last, 10) < 20 * 60_000) return;
    
    const id = window.setTimeout(() => {
      window.localStorage.setItem(settings.panel.key, String(now));
      setOpen(true);
      broadcast(true);
    }, settings.panel.openDelayMs);
    
    return () => window.clearTimeout(id);
  }, []); // Empty array ensures it only runs once on mount, respecting the localStorage cooldown site-wide

  const close = useCallback(() => {
    setOpen(false);
    broadcast(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", h);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", h); document.body.style.overflow = prev; };
  }, [open, close]);

  useEffect(() => {
    audioRef.current = new Audio("/sounds/seif.mp3");
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const playClickSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  }, []);

  const handleCardClick = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    playClickSound();
  }, [playClickSound]);

  if (!open) return null;

  const rtl = locale === "ar";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("title")}
      onClick={close}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
    >
      <div className="relative flex w-full max-w-md flex-col items-center">
        {/* Added bg-white and object-contain to prevent cropping of portrait images */}
        <div className="relative z-10 -mb-16 h-56 w-full bg-white shadow-2xl sm:-mb-20 sm:h-64">
          {!imgFailed ? (
            <Image
              src="/images/seif.png"
              alt="Seif"
              fill
              sizes="(max-width: 768px) 100vw, 448px"
              className="h-full w-full object-contain p-4"
              onError={() => setImgFailed(true)}
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary to-secondary">
              <Icon name="user" className="h-16 w-16 text-white" />
            </div>
          )}
        </div>

        <div
          onClick={handleCardClick}
          className="relative w-full cursor-pointer bg-white px-6 pb-6 pt-20 shadow-2xl transition-transform hover:scale-[1.02] sm:pt-24"
          style={{ borderRadius: "0 0 26px 26px" }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            aria-label={t("close")}
            className="absolute end-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white text-dark shadow-md transition hover:scale-110 hover:bg-gray-100"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>

          <div className="flex flex-col items-center gap-4 text-center">
            <div>
              <h3 className="mb-2 text-xl font-black text-dark sm:text-2xl">{t("seif.title")}</h3>
              <p className="text-sm leading-relaxed text-gray-600 sm:text-base">{t("seif.desc")}</p>
            </div>

            <Link
              href={`/${locale}/reservation`}
              onClick={(e) => {
                e.stopPropagation();
                playClickSound();
                close();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:bg-primary/90 hover:shadow-xl sm:text-base"
            >
              {t("seif.cta")}
              <Icon name="arrowRight" className={rtl ? "h-5 w-5 rotate-180" : "h-5 w-5"} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}