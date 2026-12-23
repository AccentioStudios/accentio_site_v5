"use client";

import { useEffect, useState } from "react";
import { useMotionAllowed } from "./use-motion-allowed.vm";

/** Where the piece leads. */
export type Destination = "review" | "page" | "whatsapp";
/** The phone is reading the piece, or it already opened the destination. */
export type Phase = "reading" | "open";
/** How the phone reads the piece. */
export type Channel = "nfc" | "qr";

/** One turn of the loop: the phone taps the piece, then it scans the code. The last step is the wait before the next turn. */
const TURN: { phase: Phase; channel: Channel; ms: number }[] = [
  { phase: "reading", channel: "nfc", ms: 1000 },
  { phase: "open", channel: "nfc", ms: 2200 },
  { phase: "reading", channel: "qr", ms: 1500 },
  { phase: "open", channel: "qr", ms: 3000 },
];
/** The business on the piece until the visitor writes theirs. */
const SAMPLE_BUSINESS = "Café Jabuticaba";
const LAST_STEP = TURN.length - 1;

/** The Maneki demo: one piece with the name and the destination of the visitor, and a phone that opens it in a loop while it is on screen. */
export function useManekiDemo() {
  const [choice, setChoice] = useState<Destination | null>(null);
  const [name, setName] = useState("");
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  // a new object each time: going back to the first step from the first step also starts its time again
  const [turn, setTurn] = useState({ step: 0 });
  const canMove = useMotionAllowed();
  const playing = canMove && inView && !paused;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setTurn({ step: (turn.step + 1) % TURN.length }), TURN[turn.step].ms);
    return () => window.clearTimeout(timer);
  }, [playing, turn]);

  const play = () => {
    setPaused(false);
    setTurn({ step: 0 });
  };

  return {
    name,
    setName,
    /** The name to show on the piece and on the phone. */
    business: name.trim() || SAMPLE_BUSINESS,
    destination: choice ?? "review",
    /** The destination the visitor picked, null until they pick one. */
    choice,
    /** With no loop, the phone shows what the piece opened. */
    ...TURN[playing ? turn.step : LAST_STEP],
    canMove,
    paused,
    /** From the first step. */
    play,
    pause: () => setPaused(true),
    chooseDestination: (next: Destination) => {
      setChoice(next);
      play();
    },
    /** The loop starts from the first step each time the stage comes into view. */
    showStage: (visible: boolean) => {
      setInView(visible);
      if (visible) setTurn({ step: 0 });
    },
  };
}
