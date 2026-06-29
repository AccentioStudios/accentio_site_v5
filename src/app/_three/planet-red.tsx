"use client";

import * as THREE from "three";
import { AtmosphereGlow } from "./atmosphere-glow";

export interface PlanetRedProps {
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

const BODY = "#e11d2a";
const ATMO = "#ff5a4d";

/**
 * Red planet — built procedurally (NO glb): a toon-shaded sphere + a soft
 * additive "atmosphere" shell. Lit by the scene lights. Render inside an R3F
 * scene (e.g. <SpaceCanvas>); position/scale it from the parent.
 */
export function PlanetRed({ scale = 1 }: PlanetRedProps) {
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
