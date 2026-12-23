"use client";

import { useEffect, useRef, useState } from "react";

/** The animation states of Maneki Cat this site uses, named as in the `.riv`. */
export type ManekiCatState = "idle" | "alert" | "waving" | "celebration" | "react-touch" | "sleeping";

/** One full look around (`alert` loops every 4.6 s). */
const LOOK_MS = 4600;
/** The rest between two looks is random, between these two. */
const REST_MIN_MS = 4000;
const REST_MAX_MS = 10000;
/** The two jumps of `celebration`, 800 ms each, and the landing. */
const CELEBRATION_MS = 1700;
/** The paw comes out in 550 ms and waves twice, 1100 ms each. */
const GREETING_MS = 2750;

/**
 * Mood of the Maneki cat: it rests, looks around every now and then, waves while
 * the mouse is over its card and celebrates a click.
 */
export function useManekiCat() {
  const [ready, setReady] = useState(false);
  const [looking, setLooking] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [greeting, setGreeting] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const greetingEnd = useRef<number | undefined>(undefined);
  const celebrationEnd = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!ready) return;
    const wait = looking ? LOOK_MS : REST_MIN_MS + Math.random() * (REST_MAX_MS - REST_MIN_MS);
    const timer = window.setTimeout(() => setLooking(!looking), wait);
    return () => window.clearTimeout(timer);
  }, [ready, looking]);

  useEffect(
    () => () => {
      window.clearTimeout(greetingEnd.current);
      window.clearTimeout(celebrationEnd.current);
    },
    [],
  );

  let state: ManekiCatState = "idle";
  if (celebrating) state = "celebration";
  else if (hovered || greeting) state = "waving";
  else if (looking) state = "alert";

  return {
    state,
    ready,
    onReady: () => setReady(true),
    setHovered,
    /** Waves twice, as to someone who just walked in. */
    greet: () => {
      setGreeting(true);
      greetingEnd.current = window.setTimeout(() => setGreeting(false), GREETING_MS);
    },
    /** Runs `then` after the celebration, or at once when there is no animation on screen. */
    celebrate: (then: () => void) => {
      if (!ready) return then();
      if (celebrating) return;
      setCelebrating(true);
      celebrationEnd.current = window.setTimeout(() => {
        setCelebrating(false);
        then();
      }, CELEBRATION_MS);
    },
  };
}
