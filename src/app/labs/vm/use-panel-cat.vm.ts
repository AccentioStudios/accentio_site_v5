"use client";

import { useEffect, useRef, useState } from "react";
import type { ManekiCatState } from "@/app/home/vm/use-maneki-cat.vm";

/** One full look around (`alert` loops every 4.6 s). */
const LOOK_MS = 4600;
const NAP_MS = 15000;
/** The jump and the two waves of `react-touch`. */
const TOUCH_MS = 3800;
/** `react-touch` runs once: a second touch replays it after some frames of `idle`. */
const REPLAY_MS = 40;

const restMs = () => 5000 + Math.random() * 2000;

/**
 * Mood of the cat in the panel, with the times of the product: it rests with its eyes closed, every
 * now and then opens them or takes a nap, and answers a touch with a jump and a wave.
 */
export function usePanelCat() {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<ManekiCatState>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** Shows a state for a while, and then goes on with `next`. */
  function show(mood: ManekiCatState, ms: number, next: () => void) {
    setState(mood);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(next, ms);
  }

  function rest() {
    show("idle", restMs(), () => {
      const chance = Math.random();
      if (chance < 0.45) rest();
      else if (chance < 0.8) look();
      else show("sleeping", NAP_MS, look);
    });
  }

  function look() {
    show("alert", LOOK_MS, rest);
  }

  return {
    state,
    ready,
    onReady: () => {
      setReady(true);
      rest();
    },
    touch: () => {
      if (ready) show("idle", REPLAY_MS, () => show("react-touch", TOUCH_MS, rest));
    },
  };
}
