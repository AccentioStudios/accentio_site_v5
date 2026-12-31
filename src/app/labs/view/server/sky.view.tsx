import { useId } from "react";
import { cn } from "@accentiostudios/excelsior/react/cn";

/** A wave: its outline in a square of 1000, from its crest to the floor, and which of the two colors it takes. */
type Wave = { d: string; color: "tone" | "plum" };

/**
 * The compositions of the posts of Accentio: long curves in an S, straight planes and a dome. In each
 * one the waves go from the back to the front, and the words of the card sit above the first crest.
 */
const SHAPES = {
  swell: [
    { d: "M0 350C210 310 380 540 640 490S900 340 1000 230V1000H0Z", color: "plum" },
    { d: "M0 480C240 420 420 760 700 700S940 560 1000 520V1000H0Z", color: "tone" },
    { d: "M0 860C260 660 560 700 1000 900V1000H0Z", color: "plum" },
  ],
  planes: [
    { d: "M0 640 1000 300V1000H0Z", color: "plum" },
    { d: "M0 430 1000 850V1000H0Z", color: "tone" },
    { d: "M0 900 1000 640V1000H0Z", color: "plum" },
  ],
  dome: [
    { d: "M-160 1000C-160 560 160 350 520 350S1200 560 1200 1000Z", color: "plum" },
    { d: "M60 1000C60 720 260 540 520 540S980 720 980 1000Z", color: "tone" },
    { d: "M0 940C300 760 700 760 1000 940V1000H0Z", color: "plum" },
  ],
} satisfies Record<string, Wave[]>;

export type SkyShape = keyof typeof SHAPES;

/**
 * The background of Accentio, the one of its posts: waves with a crisp edge that fade to dark, a few
 * stars over them and a fine grid on top of everything (sky.css). It fills its parent, behind its
 * content, in the color of its part (`--tone`).
 */
export function Sky({ shape, className }: { shape: SkyShape; className?: string }) {
  const id = useId();
  return (
    <span aria-hidden="true" className={cn("lab-sky", `lab-sky-${shape}`, className)}>
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <defs>
          {(["tone", "plum"] as const).map((color) => (
            <linearGradient key={color} id={`${id}${color}`} x1="0" y1="0" x2="0" y2="1" className={`lab-sky-${color}`}>
              <stop offset="0" />
              <stop offset="1" stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {SHAPES[shape].map((wave) => (
          <path key={wave.d} d={wave.d} fill={`url(#${id}${wave.color})`} />
        ))}
      </svg>
    </span>
  );
}
