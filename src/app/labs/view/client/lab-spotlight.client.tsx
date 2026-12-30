"use client";

import { useSpotlight } from "../../vm/use-spotlight.vm";

/** Moves the light of the cells under the pointer. It draws nothing. */
export function LabSpotlight() {
  useSpotlight();
  return null;
}
