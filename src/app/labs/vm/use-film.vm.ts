"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionAllowed } from "./use-motion-allowed.vm";

/**
 * Plays a film of the product in a loop while most of its window is on screen. With «reduce motion» it waits
 * on its first frame until the visitor presses play, and the visitor can pause it at any time.
 *
 * Some browsers refuse to start a video without a tap: an app's web view, an iPhone in Low Power
 * Mode. Then `blocked` turns true and the page shows the same film as an animated image, which every
 * browser plays on its own. A play cut short by a pause (scrolling past) is no refusal and changes
 * nothing.
 */
export function useFilm() {
  const motion = useMotionAllowed();
  const video = useRef<HTMLVideoElement>(null);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const [inView, setInView] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const playing = chosen ?? motion;

  useEffect(() => {
    // The film is wider than its window and runs past the card, so the window is what the visitor
    // sees: on a phone, less than 40 % of the film itself is ever on screen.
    const frame = video.current?.parentElement;
    if (!frame) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [blocked]);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (playing && inView) {
      node.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "NotAllowedError") setBlocked(true);
      });
    } else node.pause();
  }, [playing, inView]);

  return { video, playing, blocked, toggle: () => setChosen(!playing) };
}
