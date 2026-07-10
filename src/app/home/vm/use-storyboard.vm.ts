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
  useEffect(() => {
    idxRef.current = idx;
    countRef.current = count;
  });

  // scroll-end snap bookkeeping (no per-frame cost; all debounced to release)
  const lastYRef = useRef(0);
  const dirRef = useRef(1); // 1 = down, -1 = up
  const snappingRef = useRef(false); // ignore the scroll our own scrollTo causes
  const endTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Fraction of the next slide a release must reveal to commit to it. */
  const SNAP_THRESHOLD = 0.35;
  /** Idle time (ms) after the last scroll event before we treat it as a release.
   * Trackpads send no "fingers-down"/"scroll-end" signal, so a longer idle keeps
   * a brief pause with fingers resting from being read as the end of the gesture. */
  const SNAP_END_MS = 180;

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

  /**
   * Directional viewport-coverage snap, resolved on scroll release.
   *
   * We snap to a slide boundary only when one sits inside the viewport — i.e.
   * the next slide is actually peeking in. Deep inside a tall slide (S7) no
   * boundary is in view, so scrolling stays free. At a boundary, the direction
   * of travel commits once the incoming slide covers >= SNAP_THRESHOLD of the
   * viewport.
   */
  const resolveSnap = useCallback(() => {
    if (!flight.getSnapEnabled()) return; // snap disabled → fully free scroll
    const sc = scrollerRef.current;
    if (!sc) return;
    if (snappingRef.current) {
      // this run was triggered by our own programmatic scroll — clear and stop
      snappingRef.current = false;
      return;
    }
    const tops = flight.getTops();
    if (tops.length < 2) return;
    const y = sc.scrollTop;
    const H = sc.clientHeight;

    // the single boundary peeking inside the viewport (slides are >= 1 screen)
    let k = -1;
    for (let n = 0; n < tops.length; n++) {
      if (tops[n] > y + 0.5 && tops[n] < y + H - 0.5) {
        k = n;
        break;
      }
    }
    if (k < 0) return; // deep inside a slide → free scroll

    const T = tops[k];
    const coverNext = (y + H - T) / H; // fraction of viewport the lower slide fills
    const down = dirRef.current >= 0;
    // down: commit forward once we see >= threshold of the next slide.
    // up:   commit back once we see >= threshold of the upper slide (coverNext <= 1 - threshold).
    const target = down
      ? coverNext >= SNAP_THRESHOLD
        ? T
        : T - H
      : coverNext <= 1 - SNAP_THRESHOLD
        ? T - H
        : T;

    const clamped = Math.max(0, Math.min(target, sc.scrollHeight - H));
    if (Math.abs(clamped - y) < 2) return; // already aligned

    snappingRef.current = true;
    sc.scrollTo({ top: clamped, behavior: "smooth" });
  }, []);

  const onScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const sc = e.currentTarget;
      const y = sc.scrollTop;
      const H = sc.clientHeight;
      const tops = flight.getTops();

      // active slide (45% threshold) from cached tops — no DOM reads
      let i = 0;
      for (let n = 0; n < tops.length; n++) {
        if (tops[n] - y <= H * 0.45) i = n;
      }
      setIdx((prev) => (i !== prev ? i : prev));

      // remember travel direction (deadzone to ignore jitter)
      const dy = y - lastYRef.current;
      if (Math.abs(dy) > 1) dirRef.current = dy > 0 ? 1 : -1;
      lastYRef.current = y;

      // resolve the snap a beat after the scroll stops
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
      endTimerRef.current = setTimeout(resolveSnap, SNAP_END_MS);
    },
    [resolveSnap],
  );

  const go = useCallback((i: number) => {
    const sc = scrollerRef.current;
    if (!sc) return;
    const tops = flight.getTops();
    if (!tops.length) return;
    const n = Math.max(0, Math.min(i, tops.length - 1));
    snappingRef.current = true; // this is a deliberate snap; don't re-resolve it
    sc.scrollTo({ top: tops[n], behavior: "smooth" });
  }, []);

  const goTop = useCallback(() => go(0), [go]);

  // keyboard navigation (arrows / page up-down)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // canvas-on authoring owns the input (dev tune mode) — arrows must not
      // scroll the hidden storyboard behind the editor.
      const t = flight.getTune();
      if (t.active && !t.scrollerTop) return;
      // typing in an input (e.g. a leva number field, which nudges on arrows)
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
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

  // clear the pending snap timer on unmount
  useEffect(() => () => {
    if (endTimerRef.current) clearTimeout(endTimerRef.current);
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
