"use client";

import { useCueLoop } from "../../vm/use-cue-loop.vm";

/** Plays the drawings inside `scope` in a loop while they are on screen. It draws nothing. */
export function LabCueLoop({ scope }: { scope: string }) {
  useCueLoop(scope);
  return null;
}
