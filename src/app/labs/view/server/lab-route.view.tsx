import { Icon } from "@accentiostudios/excelsior/react/icon";
import type { LabStep } from "@/feature/core/labs/domain/entity/lab-project.entity";

/* The route on a wide screen, in a drawing 1280 wide. It passes by the three stops, at y 60, 150 and
   190 (route.css puts them there), and leaves the screen by both sides. */
const TO_SECOND = "M28 60C230 60 320 96 480 150";
const BEFORE = "M-700 96C-460 96 -230 60 28 60";
const AFTER = "M480 150C600 190 720 225 850 225C1000 225 1090 190 1252 190C1420 190 1600 240 1980 240";

/**
 * The steps to get the product, told as a flight: three stops on a dashed route, and the rocket on
 * its way from the first to the second. On a phone the route goes down, at the left of the words.
 */
export function LabRoute({ steps }: { steps: LabStep[] }) {
  return (
    <div className="lab-fade lab-route">
      <svg viewBox="0 0 1280 240" aria-hidden="true" className="lab-route-wide">
        <path d={BEFORE + TO_SECOND.replace("M28 60", "") + AFTER.replace("M480 150", "")} />
        {/* the rocket flies along its own path, with its middle on the line */}
        <g className="lab-route-rocket" style={{ offsetPath: `path("${TO_SECOND}")` }}>
          <image href="/labs/rocket.svg" x="-63" y="-71" width="135" height="146" />
        </g>
      </svg>
      <ol>
        {steps.map(({ icon, title, text }, i) => (
          <li key={title}>
            <span className="lab-route-stop" aria-hidden="true">
              <span><Icon name={icon} size={20} /></span>
            </span>
            <div>
              <h3 className="font-headline text-[20px] leading-7 font-semibold">{title}</h3>
              <p className="mt-1 text-site-body text-pretty text-muted-foreground">{text}</p>
            </div>
            {i < steps.length - 1 && (
              <svg viewBox="0 0 56 100" preserveAspectRatio="none" aria-hidden="true" className="lab-route-down">
                <path d="M28 0C58 30 -2 70 28 100" />
              </svg>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {i === 0 && <img src="/labs/rocket.svg" alt="" width={188} height={203} className="lab-route-rocket-down" />}
          </li>
        ))}
      </ol>
    </div>
  );
}
