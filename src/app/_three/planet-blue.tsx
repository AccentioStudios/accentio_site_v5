"use client";

import * as THREE from "three";
import { AtmosphereGlow, type AtmosphereGlowProps } from "./atmosphere-glow";

export interface PlanetBlueProps {
  scale?: number;
  /** Live atmosphere-glow overrides (from the dev tuner). */
  atmo?: Partial<AtmosphereGlowProps>;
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
export function PlanetBlue({ scale = 1, atmo }: PlanetBlueProps) {
  return (
    <group scale={scale}>
      {/* body */}
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshToonMaterial color={BODY} gradientMap={gradientMap} />
      </mesh>
      {/* atmosphere glow (two soft radial layers; tuner overrides via `atmo`) */}
      <AtmosphereGlow
        color={ATMO}
        scale={1.22}
        power={2.9}
        intensity={3.25}
        halo={0.2}
        atm2={{ scale: 2.2, power: 4.3, intensity: 0.25, halo: 1.1 }}
        {...atmo}
      />
    </group>
  );
}
