"use client";

import { Stars } from "@react-three/drei";

/**
 * Canvas starfield — the 3D home for the stars (replaces the per-section CSS
 * `.stars`). Subtle, slow-fading points so the rocket + planets read as the
 * focus. Lives inside the <SpaceCanvas> scene.
 */
export function StarField() {
  return (
    <Stars
      radius={120}
      depth={60}
      count={1800}
      factor={3}
      saturation={0}
      fade
      speed={0.4}
    />
  );
}
