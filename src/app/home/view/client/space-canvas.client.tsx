"use client";

import { Suspense, useSyncExternalStore } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { StarField } from "./three/star-field";
import { PlanetField } from "./three/planet-field";
import { RocketDriver } from "./three/rocket-driver";
import { flight } from "../../vm/flight-progress.store";

/** Base space background color (matches the brand space-blue). */
export const SPACE_BG = "#0E0B1E";


/**
 * The single persistent 3D scene that lives BEHIND the whole storyboard.
 * Fixed, full-viewport, `pointer-events:none` so it never eats scroll/clicks —
 * the rocket is driven purely from scroll progress (no R3F event layer).
 *
 * Scene: starfield + placeholder planets + the scroll-driven rocket. Light rig
 * + camera baseline copied from the known-good `/debug/rocket`.
 *
 * In dev tune mode the canvas captures pointer events and mounts OrbitControls
 * (camera) so you can orbit while dragging the rocket gizmo.
 */
export function SpaceCanvas() {
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  // Canvas goes on top (orbit-able, eats the mouse) only when tuning AND the
  // scroller toggle is off. Otherwise the scroller stays above as in production.
  const canvasOnTop = tune.active && !tune.scrollerTop;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: canvasOnTop ? 20 : 0, pointerEvents: canvasOnTop ? "auto" : "none" }}>
      <Canvas
        dpr={[1, 1.75]}
        frameloop="always"
        camera={{ position: [0, 0.6, 6], fov: 45 }}
      >
        <color attach="background" args={[SPACE_BG]} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[4, 6, 5]} intensity={0} castShadow />
        <directionalLight position={[-5, 2, -4]} intensity={4} />
        <StarField />
        <Suspense fallback={null}>
          <PlanetField />
          <RocketDriver />
        </Suspense>
        {canvasOnTop && <OrbitControls makeDefault enablePan />}
      </Canvas>
    </div>
  );
}
