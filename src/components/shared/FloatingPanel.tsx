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
    // 1 minute cooldown for testing (change to 20 * 60_000 for 20 mins)
    if (last && now - Number.parseInt(last, 10) < 1 * 60_000) return;
    const id = window.setTimeout(() => {
      window.localStorage.setItem(settings.panel.key, String(now));
      setOpen(true);
      broadcast(true);
    }, settings.panel.openDelayMs);
    return () => window.clearTimeout(id);
  }, [stripped]);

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

  // Initialize audio file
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
      audioRef.current.currentTime = 0; // Reset to start
      audioRef.current.play().catch(() => {
        // Ignore autoplay restrictions if user hasn't interacted yet
      });
    }
  }, []);

  const handleCardClick = useCallback((e: React.MouseEvent) => {
    // Don't play sound if clicking on buttons or links
    if ((e.target as HTMLElement).closest('button, a')) return;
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
      <div className="relative flex w-full max-w-lg flex-col items-center">
        
        {/* 
          Overflowing Image: 
          - Takes ~40% of the visual height 
          - Depasses the top edge by ~30% via negative margin
          - Full width, no rounded corners ("free")
        */}
        <div className="relative w-full h-72 sm:h-80 -mb-20 sm:-mb-24 z-10 shadow-2xl">
          {!imgFailed ? (
            <Image
              src="/images/seif.png"
              alt="Seif"
              fill
              sizes="(max-width: 768px) 100vw, 512px"
              className="object-cover w-full h-full"
              onError={() => setImgFailed(true)}
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary to-secondary">
              <Icon name="user" className="h-20 w-20 text-white" />
            </div>
          )}
        </div>

        {/* White Card Content */}
        <div
          onClick={handleCardClick}
          className="relative w-full cursor-pointer bg-white px-8 pb-8 pt-24 sm:pt-28 shadow-2xl transition-transform hover:scale-[1.02] sm:rounded-3xl"
          style={{ borderRadius: "0 0 30px 30px" }} // Top is flat to blend seamlessly with the image
        >
          {/* Close button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            aria-label={t("close")}
            className="absolute end-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white text-dark shadow-md transition hover:bg-gray-100 hover:scale-110"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>

          {/* Text & CTA */}
          <div className="flex flex-col items-center gap-5 text-center">
            <div>
              <h3 className="mb-3 text-2xl font-black text-dark sm:text-3xl">
                {t("seif.title")}
              </h3>
              <p className="text-base leading-relaxed text-gray-600 sm:text-lg">
                {t("seif.desc")}
              </p>
            </div>

            <Link
              href={`/${locale}/reservation`}
              onClick={(e) => {
                e.stopPropagation();
                playClickSound();
                close();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-base font-bold text-white shadow-lg transition-all hover:bg-primary/90 hover:shadow-xl hover:scale-[1.02]"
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