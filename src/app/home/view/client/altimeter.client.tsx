"use client";

import { useEffect, useRef } from "react";
import { flight } from "../../vm/flight-progress.store";
import { SLIDE_COUNT } from "./three/flight-keyframes";

/** Altitude at the last slide, in km: a low Earth orbit. */
const TOP_KM = 400;

/** The cabin's altimeter: climbs from 0 as the visitor scrolls down. */
export function Altimeter() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    let shown = 0;
    const tick = () => {
      const km = Math.round((flight.getProgress() / (SLIDE_COUNT - 1)) * TOP_KM);
      if (km !== shown && ref.current) {
        ref.current.textContent = `ALT ${km} KM`;
        shown = km;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <span ref={ref} aria-hidden="true" className="sb-altimeter">ALT 0 KM</span>;
}
