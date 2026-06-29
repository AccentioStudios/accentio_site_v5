"use client";

import * as THREE from "three";
import { AtmosphereGlow } from "./atmosphere-glow";

export interface PlanetBlueProps {
  scale?: number;
}

// 3-step toon ramp (same look as the rocket body).
const gradientMap = (() => {
  const t = new THREE.DataTexture(new Uint8Array([0, 128, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const BODY = "#3a5b8c";
const ATMO = "#89D4F0";

/**
 * Blue planet — built procedurally (NO glb): a toon-shaded sphere + a soft
 * additive "atmosphere" shell. Lit by the scene lights. Render inside an R3F
 * scene (e.g. <SpaceCanvas>); position/scale it from the parent.
 */
export function PlanetBlue({ scale = 1 }: PlanetBlueProps) {
  return (
    <group scale={scale}>
      {/* body */}
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshToonMaterial color={BODY} gradientMap={gradientMap} />
      </mesh>
      {/* atmosphere glow (fresnel rim shell) */}
      <AtmosphereGlow color={ATMO} />
    </group>
  );
}
