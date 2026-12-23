"use client";

import { useEffect, useRef, useState } from "react";

/** Tells when a sticky bar reaches the top of the screen. `edge` goes on an empty element right before the bar. */
export function useStickyBar() {
  const edge = useRef<HTMLSpanElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    if (!edge.current) return;
    const observer = new IntersectionObserver(
      (entries) => setStuck(!entries[entries.length - 1].isIntersecting),
      // everything under the top of the screen counts as seen: a jump past the bar tells it too
      { rootMargin: "0px 0px 99999px" },
    );
    observer.observe(edge.current);
    return () => observer.disconnect();
  }, []);

  return { edge, stuck };
}
