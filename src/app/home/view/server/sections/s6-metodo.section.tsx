import type { CSSProperties } from "react";
import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy, MethodStep } from "@/feature/core/home/domain/entity/home.entity";

/** One lap around the rocket: from the left, behind it to the right, and back across the front. One unit is 1dvh. */
const ORBIT = "M -32 0 A 32 11 0 1 1 32 0 A 32 11 0 1 1 -32 0";

/** Where the probe meets each step, and how much of the scroll it takes to get there. */
const STOPS = [
  { x: -32, y: 0, at: "0%" },
  { x: 32, y: 0, at: "34%" },
  { x: 0, y: 11, at: "67%" },
];

/** S6 · Método — the three steps of the lab, on an orbit that a probe flies while the slide stays pinned. */
export function S6Metodo({ steps, copy }: { steps: MethodStep[]; copy: HomeCopy["method"] }) {
  return (
    <section data-slide className="sb-method">
      <div className="sb-method-stage">
        <AccentHeadline headline={copy.headline} />
        <svg className="sb-orbit" viewBox="-50 -25 100 50" aria-hidden="true">
          <g transform="rotate(-10)">
            <path className="sb-route" d={ORBIT} />
            <path className="sb-route-flown" d={ORBIT} pathLength={1} />
            {STOPS.map((stop) => (
              <circle key={stop.at} className="sb-orbit-stop" cx={stop.x} cy={stop.y} r="0.8" style={{ "--at": stop.at } as CSSProperties} />
            ))}
            <circle className="sb-probe" r="1.2" style={{ offsetPath: `path("${ORBIT}")` }} />
          </g>
        </svg>
        <ol className="sb-method-steps">
          {steps.map((step, i) => (
            <li key={step.name} className="sb-method-step" style={{ "--at": STOPS[i].at } as CSSProperties}>
              <h3 className="sb-method-name">{step.name}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
