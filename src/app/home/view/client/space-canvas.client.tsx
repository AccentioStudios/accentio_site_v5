"use client";

import { Suspense, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import { GroundSmoke } from "./three/ground-smoke";
import { Sky } from "./three/sky";
import { PlanetField } from "./three/planet-field";
import { RocketDriver } from "./three/rocket-driver";
import { Sun } from "./three/sun";
import { flight } from "../../vm/flight-progress.store";

/** Base space background color (matches the brand space-blue). */
export const SPACE_BG = "#0E0B1E";

/**
 * Dev-only authoring layer (custom orbit controller + gizmos + pivot + null
 * markers). The `NODE_ENV` guard makes the `import()` dead code in a production
 * build, so the chunk — and its heavy drei gizmo — is never emitted into prod.
 */
const DevAuthoring =
  process.env.NODE_ENV !== "production"
    ? dynamic(() => import("./three/flight-authoring").then((m) => m.FlightAuthoring), { ssr: false })
    : null;

/**
 * The single persistent 3D scene that lives BEHIND the whole storyboard.
 * Fixed, full-viewport, `pointer-events:none` so it never eats scroll/clicks —
 * the rocket is driven purely from scroll progress (no R3F event layer).
 *
 * Scene: the sky + placeholder planets + the scroll-driven rocket. Light rig
 * + camera baseline copied from the known-good `/debug/rocket`.
 *
 * In dev tune mode the canvas captures pointer events and mounts the authoring
 * layer (custom orbit controller + gizmos) so you can orbit + author while dragging.
 */
export function SpaceCanvas() {
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  // Canvas goes on top (orbit-able, eats the mouse) only when tuning AND the
  // scroller toggle is off. Otherwise the scroller stays above as in production.
  const canvasOnTop = tune.active && !tune.scrollerTop;

  return (
    <div
      onContextMenu={(e) => {
        if (!canvasOnTop) return;
        e.preventDefault();
        flight.openCtxMenu(e.clientX, e.clientY);
      }}
      style={{
        position: "fixed",
        inset: 0,
        // z0: painted first inside the shell's `isolation:isolate` backdrop root,
        // so cards in the scroller (also inside that root, higher in paint order)
        // can `backdrop-filter` (frost) it. z20 in tune mode = eats the mouse.
        zIndex: canvasOnTop ? 20 : 0,
        pointerEvents: canvasOnTop ? "auto" : "none",
      }}
    >
      <Canvas dpr={[1, 1.75]} frameloop="always" camera={{ position: [0, 0.6, 6], fov: 45 }}>
        <color attach="background" args={[SPACE_BG]} />
        {/* low cool fill so shadowed sides aren't pure black; the SUN is the key
            light (a directional emitted from the sun's position by <Sun/>). */}
        <ambientLight intensity={0.3} />
        <Sun />
        <Sky />
        <GroundSmoke />
        <Suspense fallback={null}>
          <PlanetField />
          <RocketDriver />
        </Suspense>
        {DevAuthoring && <DevAuthoring />}
      </Canvas>
    </div>
  );
}
