"use client";

import { useState, type ReactNode } from "react";
import { PauseToggle } from "./pause-toggle.client";

/**
 * A row of logos on one line. Where they all fit it stands still, centered. Where they do not, it
 * runs sideways without end, with a button to stop it (payments.css, `pay-works-*`). `children` are
 * the items of the list; the second copy only closes the loop, so a screen reader skips it.
 */
export function LogoRibbon({ labelledBy, pause, play, children }: { labelledBy: string; pause: string; play: string; children: ReactNode }) {
  const [playing, setPlaying] = useState(true);
  return (
    <div className="pay-works-row" data-paused={!playing || undefined}>
      <div className="pay-works-window">
        <div className="pay-works-track">
          <ul aria-labelledby={labelledBy}>{children}</ul>
          <ul aria-hidden="true">{children}</ul>
        </div>
      </div>
      <PauseToggle playing={playing} pause={pause} play={play} onToggle={() => setPlaying(!playing)} className="pay-works-toggle relative" />
    </div>
  );
}
