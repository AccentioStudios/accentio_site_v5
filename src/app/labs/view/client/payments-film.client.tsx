"use client";

import type { Lang } from "@/bootstrap/i18n/locale";
import { useFilm } from "../../vm/use-film.vm";
import { PauseToggle } from "./pause-toggle.client";

/**
 * A real screen of Accentio Payments, recorded on sample data, set into the corner of its card. The
 * window starts inside the card and runs past its right and bottom edges. `crop` is the share of the
 * width it hides on the left, to start on the content instead of the menu. `tall` gives the window
 * the height of a wide card. `stage` shows the whole screen, menu included, centered: in a card it runs
 * past the bottom edge, and in a window nothing cuts it. On a phone it stays a corner, so its words stay
 * readable. Each language has its own recording.
 */
export function PaymentsFilm({ id, lang, label, pause, play, crop = 0, tall, stage }: { id: string; lang: Lang; label: string; pause: string; play: string; crop?: number; tall?: boolean; stage?: boolean }) {
  const { video, playing, blocked, toggle } = useFilm();
  const src = `/labs/payments/${id}.${lang}`;
  return (
    <div className={tall ? "pay-shot pay-shot-tall" : stage ? "pay-shot pay-shot-stage" : "pay-shot"} style={{ "--crop": crop } as React.CSSProperties}>
      <div className="pay-shot-window">
        {blocked ? (
          // eslint-disable-next-line @next/next/no-img-element -- an animated image, which next/image would freeze
          <img src={`${src}.${playing ? "webp" : "jpg"}`} alt={label} />
        ) : (
          <video ref={video} muted loop playsInline preload="metadata" poster={`${src}.jpg`} aria-label={label}>
            <source src={`${src}.mp4`} type="video/mp4" />
          </video>
        )}
      </div>
      <PauseToggle playing={playing} pause={pause} play={play} onToggle={toggle} className="pay-shot-toggle absolute top-4 right-4" />
    </div>
  );
}
