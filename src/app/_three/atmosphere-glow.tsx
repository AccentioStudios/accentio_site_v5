"use client";

import { useMemo } from "react";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";

/**
 * Atmosphere glow — one or two camera-facing radial-gradient layers. Each layer
 * is a billboard whose alpha is brightest in the middle and fades smoothly
 * outward; the opaque body occludes the hot core, leaving a soft halo bleeding
 * past its edge (a real glow, not a hard fresnel rim). Additive + depthWrite off
 * so it blooms over the background.
 *
 * The optional second layer (`atm2`) is a fully independent stacked halo (its
 * own scale/power/intensity/halo; colour defaults to the primary). Pass it to
 * get e.g. a tight bright inner glow + a wide soft outer haze.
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
  uniform float uHalo;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;     // 0 at center .. 1 at sprite edge
    float x = max(0.0, 1.0 - d);
    float core = pow(x, uPower);           // bright, concentrated near the surface
    float tail = pow(x, uPower * 0.4);     // wide, gentle falloff far out
    float a = (core + tail * uHalo) * uIntensity;
    gl_FragColor = vec4(uColor, a);
  }
`;

export interface GlowLayerProps {
  color: string;
  /** Sprite half-extent in body radii (how far the halo reaches out). */
  scale?: number;
  /** Core falloff exponent — higher = brighter/tighter against the surface. */
  power?: number;
  /** Glow opacity multiplier. */
  intensity?: number;
  /** Weight of the wide soft tail (the far, gentle part of the halo). */
  halo?: number;
}

/** A single radial-gradient glow billboard. */
function GlowLayer({ color, scale = 2.2, power = 3.0, intensity = 1.3, halo = 0.35 }: GlowLayerProps) {
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uPower: { value: power },
      uIntensity: { value: intensity },
      uHalo: { value: halo },
    }),
    [color, power, intensity, halo],
  );

  return (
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
  );
}

export interface AtmosphereGlowProps extends GlowLayerProps {
  /** Optional SECOND stacked atmosphere layer. Presence = active; colour
   * defaults to the primary colour when omitted. */
  atm2?: Partial<GlowLayerProps>;
  /** Subtle point light at the body center so passing bodies (the rocket) pick
   * up a little of its colour. Tuned low on purpose; pass 0 to disable. */
  lightColor?: string;
  lightIntensity?: number;
  /** Light reach (local units, scaled by the body's group). 0 = no falloff. */
  lightDistance?: number;
}

export function AtmosphereGlow({
  color,
  scale,
  power,
  intensity,
  halo,
  atm2,
  lightColor,
  lightIntensity = 2.5,
  lightDistance = 8,
}: AtmosphereGlowProps) {
  return (
    <>
      <GlowLayer color={color} scale={scale} power={power} intensity={intensity} halo={halo} />
      {atm2 && (
        <GlowLayer
          color={atm2.color ?? color}
          scale={atm2.scale}
          power={atm2.power}
          intensity={atm2.intensity}
          halo={atm2.halo}
        />
      )}
      {lightIntensity > 0 && (
        <pointLight color={lightColor ?? color} intensity={lightIntensity} distance={lightDistance} decay={2} />
      )}
    </>
  );
}
