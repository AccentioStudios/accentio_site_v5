"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionAllowed } from "./use-motion-allowed.vm";

/**
 * Plays a film of the product in a loop while most of it is on screen. With «reduce motion» it waits
 * on its first frame until the visitor presses play, and the visitor can pause it at any time.
 */
export function useFilm() {
  const motion = useMotionAllowed();
  const video = useRef<HTMLVideoElement>(null);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const [inView, setInView] = useState(false);
  const playing = chosen ?? motion;

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (playing && inView) node.play().catch(() => setChosen(false));
    else node.pause();
  }, [playing, inView]);

  return { video, playing, toggle: () => setChosen(!playing) };
}
