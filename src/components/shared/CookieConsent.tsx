"use client";
import { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { settings } from "@/data/settings";
import { cn } from "@/lib/utils";

type Status = "accepted" | "refused" | "pending";

export function CookieConsent() {
  const t = useTranslations("cookieConsent");
  const [consent, setConsent] = useState<Status>("pending");
  const [visible, setVisible] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    const saved = Cookies.get(settings.cookie.key);
    if (saved === "accepted" || saved === "refused") setConsent(saved);
  }, []);

  useEffect(() => {
    const h = (e: Event) => {
      const detail = (e as CustomEvent<{ open: boolean }>).detail;
      setPanelOpen(Boolean(detail?.open));
    };
    window.addEventListener("qafilat:panel", h);
    return () => window.removeEventListener("qafilat:panel", h);
  }, []);

  useEffect(() => {
    if (consent !== "pending" || panelOpen) return;
    const id = window.setTimeout(() => setVisible(true), settings.cookie.bannerDelayMs);
    return () => window.clearTimeout(id);
  }, [consent, panelOpen]);

  const persist = useCallback((s: "accepted" | "refused") => {
    Cookies.set(settings.cookie.key, s, { expires: settings.cookie.expiresDays, sameSite: "Lax" });
    setConsent(s);
    setVisible(false);
  }, []);

  return (
    <>
      <div role="region" aria-label={t("cookie_consent")}
        className={cn("fixed bottom-0 left-0 right-0 z-[60] transition-transform duration-500 ease-out",
          visible ? "translate-y-0" : "translate-y-full")}>
        <div className="border-t border-gray-200/60 bg-white/90 px-4 py-4 shadow-2xl backdrop-blur-lg sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-center text-sm leading-relaxed text-gray-600 sm:text-start">{t("message")}</p>
            <div className="flex flex-shrink-0 gap-3">
              <Button onClick={() => persist("refused")} variant="outline" size="sm" className="rounded-full px-5">
                {t("refuse")}
              </Button>
              <Button onClick={() => persist("accepted")} size="sm" className="rounded-full px-5">
                {t("accept")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className={cn("fixed bottom-24 right-6 z-[55] transition-all duration-300 lg:bottom-6",
        consent === "refused" && !visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0")}>
        <button type="button" onClick={() => setVisible(true)} aria-label={t("cookie_consent")}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-all hover:scale-105 hover:bg-primary/90">
          <Icon name="cookie" className="h-5 w-5" />
        </button>
      </div>
    </>
  );
}






