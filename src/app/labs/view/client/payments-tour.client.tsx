"use client";

import { Showcase, type ShowcaseScene } from "@accentiostudios/excelsior/react/showcase";
import { fill } from "@/bootstrap/format/template";

export type TourScene = ShowcaseScene;

/**
 * Plays the tour of the first screen. The server renders the cards; here Showcase gets the one thing
 * it cannot get from the server, the name of each bar. `bar` keeps `{phrase}` for the title of its scene.
 */
export function PaymentsTour({ scenes, label, roleDescription, bar, pauseLabel, resumeLabel }: { scenes: TourScene[]; label: string; roleDescription: string; bar: string; pauseLabel: string; resumeLabel: string }) {
  return (
    <Showcase
      scenes={scenes}
      label={label}
      roleDescription={roleDescription}
      barLabel={(scene) => fill(bar, { phrase: scene.phrase })}
      pauseLabel={pauseLabel}
      resumeLabel={resumeLabel}
    />
  );
}
