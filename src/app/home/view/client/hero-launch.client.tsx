"use client";

import { Button } from "@/excelsior";
import { useStoryboardNav } from "./storyboard-context";

/** Hero primary CTA — launches the journey (scrolls to slide 1). */
export function HeroCta({ label }: { label: string }) {
  const { go } = useStoryboardNav();
  return (
    <Button variant="brand" size="lg" pill onClick={() => go(1)}>
      {label}
    </Button>
  );
}
