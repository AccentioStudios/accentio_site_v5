"use client";

import { useEffect } from "react";

/** The cells that carry a light under the pointer (payments.css). */
const LIT = ".pay-lit";

/**
 * Lets a light follow the pointer across a cell: it writes where the pointer is, in pixels from the
 * corner of the cell, to `--spot-x` and `--spot-y`, and the stylesheet places the light there. Only
 * a mouse or a pen moves it; a touch does not, and with reduced motion the stylesheet draws none.
 */
export function useSpotlight() {
  useEffect(() => {
    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
      const cell = event.target.closest<HTMLElement>(LIT);
      if (!cell) return;
      const box = cell.getBoundingClientRect();
      cell.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
      cell.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
    }
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
}
