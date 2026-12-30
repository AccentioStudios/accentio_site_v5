"use client";

import { cn } from "@accentiostudios/excelsior/react/cn";
import { useGrainLight, type GrainColors } from "../../vm/use-grain-light.vm";

/** The lights of Accentio printed as grain (use-grain-light.vm.ts), filling the box of its parent. */
export function GrainLight({ colors, className }: { colors: GrainColors; className?: string }) {
  const canvas = useGrainLight(colors);
  return <canvas ref={canvas} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 size-full [image-rendering:pixelated]", className)} />;
}
