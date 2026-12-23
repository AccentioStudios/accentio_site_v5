"use client";

import dynamic from "next/dynamic";
import { useManekiCat } from "@/app/home/vm/use-maneki-cat.vm";
import { useMotionAllowed } from "../../../vm/use-motion-allowed.vm";

const ManekiCat = dynamic(() => import("@/app/home/view/client/maneki-cat.client"), { ssr: false });

/**
 * The cat behind the counter. It greets when the page opens, waves under the
 * mouse and celebrates a click. Visitors who ask for reduced motion see it still.
 */
export function ManekiHero() {
  const cat = useManekiCat();
  // the server renders the still cat: the animation needs the browser
  const animated = useMotionAllowed();

  return (
    <div
      aria-hidden="true"
      className="maneki-hero"
      data-ready={cat.ready || undefined}
      onMouseEnter={() => cat.setHovered(true)}
      onMouseLeave={() => cat.setHovered(false)}
      onClick={() => cat.celebrate(() => {})}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/labs/maneki.svg" alt="" draggable={false} />
      {animated && (
        <div className="maneki-hero-live">
          <ManekiCat
            state={cat.state}
            onReady={() => {
              cat.onReady();
              cat.greet();
            }}
          />
        </div>
      )}
    </div>
  );
}
