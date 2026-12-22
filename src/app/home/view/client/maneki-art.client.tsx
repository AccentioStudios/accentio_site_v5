"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { useManekiCat } from "../../vm/use-maneki-cat.vm";

const ManekiCat = dynamic(() => import("./maneki-cat.client"), { ssr: false });

/**
 * The Maneki isotype, still until its animation loads. The animation is only
 * downloaded when the card is about a screen away, and never for visitors who
 * ask for reduced motion.
 */
export function ManekiArt({ still, cat }: { still: string; cat: ReturnType<typeof useManekiCat> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { root: el.closest(".scroller"), rootMargin: "100%" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="sb-lab-cat" data-ready={cat.ready || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={still} alt="" draggable={false} />
      {near && (
        <div className="sb-lab-cat-live">
          <ManekiCat state={cat.state} onReady={cat.onReady} />
        </div>
      )}
    </div>
  );
}
