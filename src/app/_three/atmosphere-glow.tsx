"use client";

import { useMemo } from "react";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";

/**
 * Atmosphere glow — a camera-facing radial-gradient sprite sitting at the
 * planet's center. It's brightest in the middle and fades smoothly to nothing
 * outward; the opaque planet body occludes the hot core, leaving a soft halo
 * bleeding past its edge (a real glow, not a hard fresnel rim). Additive +
 * depthWrite off so it blooms over the background; depthTest on so the planet
 * (and anything in front) hides the core. Render as a sibling of the planet
 * body, inside the same (scaled) group.
 */
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uPower;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;        // 0 at center .. 1 at sprite edge
    float a = pow(max(0.0, 1.0 - d), uPower);  // smooth radial falloff, 0 at edge
    gl_FragColor = vec4(uColor, a * uIntensity);
  }
`;

export interface AtmosphereGlowProps {
  color: string;
  /** Sprite half-extent in planet radii (how far the halo reaches out). */
  scale?: number;
  /** Radial falloff exponent — higher = tighter to the planet, softer bleed. */
  power?: number;
  /** Glow opacity multiplier. */
  intensity?: number;
  /** Subtle point light at the planet center so passing bodies (the rocket) pick
   * up a little of its colour. Tuned low on purpose. */
  lightColor?: string;
  lightIntensity?: number;
  /** Light reach (local units, scaled by the planet's group). 0 = no falloff. */
  lightDistance?: number;
}

export function AtmosphereGlow({
  color,
  scale = 2.2,
  power = 2.0,
  intensity = 1.1,
  lightColor,
  lightIntensity = 2.5,
  lightDistance = 8,
}: AtmosphereGlowProps) {
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uPower: { value: power },
      uIntensity: { value: intensity },
    }),
    [color, power, intensity],
  );

  return (
    <>
      <Billboard>
        <mesh scale={scale}>
          <planeGeometry args={[2, 2]} />
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </Billboard>
      <pointLight color={lightColor ?? color} intensity={lightIntensity} distance={lightDistance} decay={2} />
    </>
  );
}
