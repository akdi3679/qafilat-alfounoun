"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface CarouselState {
  index: number;
  count: number;
  canPrev: boolean;
  canNext: boolean;
}

export function useCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<CarouselState>({
    index: 0,
    count: 0,
    canPrev: false,
    canNext: false,
  });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    if (kids.length === 0) {
      setState({ index: 0, count: 0, canPrev: false, canNext: false });
      return;
    }
    const origin = kids[0].offsetLeft;
    const pos = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;

    let index = 0;
    let best = Number.POSITIVE_INFINITY;
    kids.forEach((k, i) => {
      const distance = Math.abs(Math.abs(k.offsetLeft - origin) - pos);
      if (distance < best) {
        best = distance;
        index = i;
      }
    });

    setState({
      index,
      count: kids.length,
      canPrev: pos > 4,
      canNext: pos < max - 4,
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        measure();
        frame = 0;
      });
    };

    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);

    const observer = new ResizeObserver(measure);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [measure]);

  const scrollTo = useCallback((i: number) => {
    const el = ref.current;
    if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    if (kids.length === 0) return;
    const clamped = Math.max(0, Math.min(i, kids.length - 1));
    const delta = kids[clamped].offsetLeft - kids[0].offsetLeft;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: delta, behavior: reduced ? "auto" : "smooth" });
  }, []);

  const prev = useCallback(() => scrollTo(state.index - 1), [scrollTo, state.index]);
  const next = useCallback(() => scrollTo(state.index + 1), [scrollTo, state.index]);

  return { ref, ...state, scrollTo, prev, next };
}
