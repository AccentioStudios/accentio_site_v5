"use client";

import { useEffect } from "react";
import { useMotionAllowed } from "./use-motion-allowed.vm";

/** How long a drawing stays in its last frame before it plays again, in ms. */
const HOLD = 2500;

/** The animations of a drawing that end: the ones that repeat forever look after themselves. */
function ending(cue: Element) {
  return cue.getAnimations({ subtree: true }).filter((animation) => Number.isFinite(Number(animation.effect?.getComputedTiming().endTime)));
}

/**
 * Plays each drawing of the page (`lab-cue`) again and again while it is on screen: when its last
 * animation ends, it holds that frame for a moment and starts over. Off screen it waits, and when the
 * visitor comes back to a drawing that already ended, it starts over right away. With «reduce
 * motion» nothing plays, so nothing repeats.
 */
export function useCueLoop(scope: string) {
  const canMove = useMotionAllowed();

  useEffect(() => {
    if (!canMove) return;
    const cues = [...document.querySelectorAll<HTMLElement>(`${scope} .lab-cue`)];
    const timers = new Map<Element, number>();
    const inView = new Set<Element>();

    const replay = (cue: Element) => {
      if (!inView.has(cue)) return;
      for (const animation of ending(cue)) {
        animation.currentTime = 0;
        animation.play();
      }
      schedule(cue);
    };
    const schedule = (cue: Element) => {
      window.clearTimeout(timers.get(cue));
      const animations = ending(cue);
      if (!animations.length) return;
      const left = Math.max(...animations.map((animation) => Number(animation.effect?.getComputedTiming().endTime) - Number(animation.currentTime ?? 0)));
      timers.set(cue, window.setTimeout(() => replay(cue), left > 0 ? left + HOLD : 300));
    };

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          inView.add(target);
          schedule(target);
        } else {
          inView.delete(target);
          window.clearTimeout(timers.get(target));
        }
      }
    });
    for (const cue of cues) observer.observe(cue);
    return () => {
      observer.disconnect();
      for (const timer of timers.values()) window.clearTimeout(timer);
    };
  }, [canMove, scope]);
}
