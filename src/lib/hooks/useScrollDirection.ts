"use client";
import { useEffect, useState } from "react";
import { settings } from "@/data/settings";

export function useScrollDirection() {
  const [isVisible, setVisible] = useState(true);
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const d = y - last;
        if (Math.abs(d) > settings.scroll.threshold) { setVisible(d < 0 || y < 80); last = y; }
        frame = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);
  return { isVisible };
}