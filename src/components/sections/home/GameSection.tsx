"use client";

import { lazy, Suspense, useState } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { ScrollReveal } from "@/components/shared/ScrollReveal";

const CrossingQuest = lazy(() => import("@/components/games/crossing-quest/CrossingQuest"));

export function GameSection() {
  const t = useTranslations("home.game");
  const [playing, setPlaying] = useState(false);

  return (
    <section className="relative overflow-hidden bg-white py-20">
      <div className="relative z-10 mx-auto max-w-5xl px-6 sm:px-8">
        <ScrollReveal>
          <div className="mb-8 text-center">
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-secondary/15">
              <Icon name="gamepad" className="h-8 w-8 text-secondary" />
            </span>
            <h2 className="mb-3 text-4xl font-black text-dark md:text-5xl">{t("title")}</h2>
            <p className="mx-auto max-w-lg text-gray-500">{t("subtitle")}</p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          {playing ? (
            <Suspense
              fallback={
                <div className="flex h-[440px] items-center justify-center rounded-[40px] bg-cream text-gray-500">
                  Loading 3D engine…
                </div>
              }
            >
              <CrossingQuest onClose={() => setPlaying(false)} />
            </Suspense>
          ) : (
            <div className="flex h-[440px] flex-col items-center justify-center gap-5 rounded-[40px] border border-gray-100 bg-cream p-8 text-center shadow-lg">
              <span className="text-6xl">🐥</span>
              <h3 className="text-2xl font-black text-dark">Crossing Quest</h3>
              <p className="max-w-sm text-sm text-gray-500">
                Arrow keys, WASD, D-pad or swipe. Nothing loads until you press play.
              </p>
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-9 py-4 text-lg font-bold text-white shadow-lg transition hover:scale-105 hover:bg-primary/90"
              >
                <Icon name="play" className="h-5 w-5" />
                Play Now
              </button>
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}