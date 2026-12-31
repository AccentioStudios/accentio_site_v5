"use client";

import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon } from "@accentiostudios/excelsior/react/icon";

/** The round button that stops and starts what moves by itself on the page of Payments (WCAG 2.2.2). */
export function PauseToggle({ playing, pause, play, onToggle, className }: { playing: boolean; pause: string; play: string; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? pause : play}
      className={cn("pay-toggle grid size-9 flex-none place-items-center rounded-full outline-hidden before:absolute before:-inset-[5px] before:content-[''] focus-visible:ring-3 focus-visible:ring-ring", className)}
    >
      {playing ? (
        <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
          <rect x="2.5" y="1.5" width="3" height="11" rx="1" fill="currentColor" />
          <rect x="8.5" y="1.5" width="3" height="11" rx="1" fill="currentColor" />
        </svg>
      ) : (
        <Icon name="play" size={14} />
      )}
    </button>
  );
}
