"use client";

import dynamic from "next/dynamic";
import { useMotionAllowed } from "../../../vm/use-motion-allowed.vm";
import { usePanelCat } from "../../../vm/use-panel-cat.vm";

const ManekiCat = dynamic(() => import("@/app/home/view/client/maneki-cat.client"), { ssr: false });

/** The cat at the top of the panel. Visitors who ask for reduced motion see it still. */
export function PanelCat() {
  const cat = usePanelCat();
  // the server renders the still cat: the animation needs the browser
  const animated = useMotionAllowed();

  return (
    <div className="maneki-panel-cat" data-ready={(animated && cat.ready) || undefined} onClick={cat.touch}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/labs/maneki.svg" alt="" draggable={false} />
      {animated && (
        <div>
          <ManekiCat state={cat.state} onReady={cat.onReady} />
        </div>
      )}
    </div>
  );
}
