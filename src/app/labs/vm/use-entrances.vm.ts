"use client";

import { useEffect } from "react";
import { useMotionAllowed } from "./use-motion-allowed.vm";

/** What comes in on its own. Its look is in `entrances.css`. */
const TARGETS = ".lab-fade, .lab-cue";
/** An entrance starts with this part of the element on screen, and some room under it. */
const IN_VIEW = 0.25;
const ROOM_BELOW = "0px 0px -80px 0px";
/** Time between one entrance and the next, and the longest wait after coming into view, in ms. */
const STEP = 110;
const LONGEST_WAIT = 440;

/**
 * Plays the entrance of each part of the page once, when it comes into view. Only what is still
 * under the window waits for it: without JavaScript the page is complete, and nothing in view blinks.
 */
export function useEntrances() {
  const canMove = useMotionAllowed();

  useEffect(() => {
    if (!canMove) return;
    const waiting = new Set(
      [...document.querySelectorAll<HTMLElement | SVGElement>(TARGETS)].filter((el) => el.getBoundingClientRect().top >= window.innerHeight),
    );
    let last = { top: NaN, start: -Infinity };
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.intersectionRatio >= IN_VIEW)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
          .forEach(({ target, time, boundingClientRect: { top } }) => {
            const el = target as HTMLElement | SVGElement;
            // One after another, and never before what is above. What shares a row comes in together.
            const turn = top === last.top ? last.start : last.start + STEP;
            const start = Math.min(Math.max(time, turn), time + LONGEST_WAIT);
            last = { top, start };
            el.style.setProperty("--delay", `${start - time}ms`);
            el.dataset.enter = "in";
            waiting.delete(el);
            observer.unobserve(el);
          });
        // a link of the index jumps over some parts: they are ready when the visitor goes back
        for (const el of waiting) {
          if (el.getBoundingClientRect().bottom > 0) continue;
          delete el.dataset.enter;
          waiting.delete(el);
          observer.unobserve(el);
        }
      },
      { threshold: IN_VIEW, rootMargin: ROOM_BELOW },
    );
    for (const el of waiting) {
      el.dataset.enter = "wait";
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      for (const el of waiting) delete el.dataset.enter;
    };
  }, [canMove]);
}
