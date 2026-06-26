"use client";

import * as THREE from "three";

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
      {/* atmosphere glow (back-side shell, additive so edges bloom) */}
      <mesh scale={1.08}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshBasicMaterial
          color={ATMO}
          transparent
          opacity={0.18}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
