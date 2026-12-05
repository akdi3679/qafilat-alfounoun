"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { reviewsConfig } from "@/data/reviews";
import { settings } from "@/data/settings";

export function ReviewsSection() {
  const t = useTranslations("home.reviews");
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    setConsented(Cookies.get(settings.cookie.key) === "accepted");
    const onChange = () => setConsented(Cookies.get(settings.cookie.key) === "accepted");
    window.addEventListener("focus", onChange);
    return () => window.removeEventListener("focus", onChange);
  }, []);

  const showWidget = reviewsConfig.sociablekitEmbedId.length > 0 && consented;

  return (
    <section className="bg-cream py-16">
      {showWidget && (
        <Script src={reviewsConfig.widgetScript} strategy="lazyOnload" defer />
      )}

      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <ScrollReveal>
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-4xl font-black text-dark md:text-5xl">{t("title")}</h2>
            <p className="text-lg text-gray-500">{t("subtitle")}</p>
          </div>
        </ScrollReveal>

        {showWidget ? (
          <ScrollReveal delay={0.1}>
            <div
              className="reviews-scroll-container overflow-auto rounded-[40px] border border-gray-100 bg-white shadow-sm"
              style={{
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
              }}
            >
              <div
                className="sk-ww-google-reviews"
                data-embed-id={reviewsConfig.sociablekitEmbedId}
                style={{ width: "100%", maxHeight: "400px" }}
              />
            </div>
          </ScrollReveal>
        ) : (
          <ScrollReveal delay={0.1}>
            <div className="rounded-[40px] border border-dashed border-gray-300 bg-white/50 p-12 text-center">
              <p className="text-sm text-gray-500">
                {reviewsConfig.sociablekitEmbedId.length === 0
                  ? "Reviews widget not configured yet."
                  : "Please accept cookies to view reviews."}
              </p>
            </div>
          </ScrollReveal>
        )}

        <p className="mt-6 text-center text-xs uppercase tracking-widest text-gray-400">
          {t("source")}
        </p>
      </div>
    </section>
  );
}