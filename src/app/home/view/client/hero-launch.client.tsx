"use client";

import { Button } from "@/excelsior";
import { useStoryboardNav } from "./storyboard-context";

/** Hero primary CTA — launches the journey (scrolls to slide 1). */
export function HeroCta() {
  const { go } = useStoryboardNav();
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <Button variant="brand" size="lg" pill onClick={() => go(1)}>
        Iniciar el viaje ↓
      </Button>
    </div>
  );
}

/** Bottom-of-hero scroll indicator — also launches the journey. */
export function HeroScrollHint() {
  const { go } = useStoryboardNav();
  return (
    <div
      onClick={() => go(1)}
      style={{ position: "absolute", bottom: 18, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 7, fontFamily: "'Inter',sans-serif", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "rgba(137,212,240,.85)", zIndex: 5, cursor: "pointer" }}
    >
      <span>Scroll para iniciar</span>
      <span style={{ display: "inline-flex", width: 24, height: 36, border: "1.5px solid rgba(137,212,240,.6)", borderRadius: 14, justifyContent: "center", paddingTop: 6 }}>
        <span style={{ width: 3, height: 8, background: "#45D6CE", borderRadius: 2, animation: "bob 1.6s ease-in-out infinite" }} />
      </span>
    </div>
  );
}
