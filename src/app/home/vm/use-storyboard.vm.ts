"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flight } from "./flight-progress.store";

/**
 * Storyboard viewmodel — owns the scroll/snap interaction for the home page.
 * Mirrors the original DCLogic: tracks the active slide, scrolls to a given
 * slide, reveals service steps on intersection, and wires keyboard navigation.
 */
export function useStoryboard() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [idx, setIdx] = useState(0);
  const [count, setCount] = useState(0);
  // keep latest idx/count for the keyboard handler without re-binding listeners
  const idxRef = useRef(0);
  const countRef = useRef(0);
  idxRef.current = idx;
  countRef.current = count;

  const slideEls = useCallback((): HTMLElement[] => {
    const sc = scrollerRef.current;
    return sc ? Array.from(sc.querySelectorAll<HTMLElement>("[data-slide]")) : [];
  }, []);

  /** Callback ref — store the scroller and seed the slide count. */
  const setScroller = useCallback((el: HTMLDivElement | null) => {
    scrollerRef.current = el;
    // Register the scroller with the flight-progress store (read by the canvas).
    flight.register(el);
    if (el) {
      const n = el.querySelectorAll("[data-slide]").length;
      if (n) setCount(n);
    }
  }, []);

  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const sc = e.currentTarget;
    const scTop = sc.getBoundingClientRect().top;
    const slides = Array.from(sc.querySelectorAll<HTMLElement>("[data-slide]"));
    let i = 0;
    slides.forEach((s, n) => {
      if (s.getBoundingClientRect().top - scTop <= sc.clientHeight * 0.45) i = n;
    });
    setIdx((prev) => (i !== prev ? i : prev));
  }, []);

  const go = useCallback(
    (i: number) => {
      const sc = scrollerRef.current;
      if (!sc) return;
      const el = slideEls()[i];
      if (!el) return;
      const top = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
      sc.scrollTo({ top, behavior: "smooth" });
    },
    [slideEls],
  );

  const goTop = useCallback(() => go(0), [go]);

  // keyboard navigation (arrows / page up-down)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        go(Math.min(idxRef.current + 1, countRef.current - 1));
      }
      if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        go(Math.max(idxRef.current - 1, 0));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // re-measure flight slide tops on resize (heights change → progress mapping)
  useEffect(() => {
    const onResize = () => flight.measure();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // reveal [data-svc] elements as they scroll into view
  useEffect(() => {
    const sc = scrollerRef.current;
    if (!sc) return;
    const items = sc.querySelectorAll("[data-svc]");
    if (!items.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) en.target.classList.add("svc-in");
        });
      },
      { root: sc, threshold: 0.35 },
    );
    items.forEach((it) => io.observe(it));
    return () => io.disconnect();
  }, []);

  return { setScroller, onScroll, go, goTop, idx, count };
}
