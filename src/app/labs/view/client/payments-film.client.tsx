"use client";

import { Icon } from "@accentiostudios/excelsior/react/icon";
import { useFilm } from "../../vm/use-film.vm";

/**
 * A real screen of Accentio Payments, recorded on sample data, set into the corner of its card. The
 * window starts inside the card and runs past its right and bottom edges. `crop` is the share of the
 * width it hides on the left, to start on the content instead of the menu. `tall` gives the window
 * the height of a wide card. `stage` shows the whole screen, menu included, centered in its card and
 * running past its bottom edge, from a tablet up; on a phone it stays a corner.
 */
export function PaymentsFilm({ id, label, pause, play, crop = 0, tall, stage }: { id: string; label: string; pause: string; play: string; crop?: number; tall?: boolean; stage?: boolean }) {
  const { video, playing, blocked, toggle } = useFilm();
  return (
    <div className={tall ? "pay-shot pay-shot-tall" : stage ? "pay-shot pay-shot-stage" : "pay-shot"} style={{ "--crop": crop } as React.CSSProperties}>
      <div className="pay-shot-window">
        {blocked ? (
          // eslint-disable-next-line @next/next/no-img-element -- an animated image, which next/image would freeze
          <img src={`/labs/payments/${id}.${playing ? "webp" : "jpg"}`} alt={label} />
        ) : (
          <video ref={video} muted loop playsInline preload="metadata" poster={`/labs/payments/${id}.jpg`} aria-label={label}>
            <source src={`/labs/payments/${id}.mp4`} type="video/mp4" />
          </video>
        )}
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? pause : play}
        className="pay-shot-toggle absolute top-4 right-4 grid size-9 place-items-center rounded-full outline-hidden before:absolute before:-inset-1 before:content-[''] focus-visible:ring-3 focus-visible:ring-ring"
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
    </div>
  );
}
