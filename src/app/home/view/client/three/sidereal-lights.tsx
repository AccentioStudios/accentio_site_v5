"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** How many lights share the whole sky. About 5 % of it fits on a desktop screen. */
const COUNT = 110;
/** Behind the planets, among the stars. */
const RADIUS = 170;
const TINTS = ["#FBFBFE", "#8AD6F2", "#FBFBFE", "#B9C6FF"].map((hex) => new THREE.Color(hex));

/** Share of its cycle a light stays lit. */
const LIT = 0.3;

const fract = (n: number) => n - Math.floor(n);

/** Spread over the sphere in a golden-angle spiral, so no stretch of the flight is left empty. */
const positions = new Float32Array(COUNT * 3);
const colors = new Float32Array(COUNT * 3);
/** x: diameter in CSS px · y: seconds between two appearances · z: where its cycle starts (0–1) */
const lights = new Float32Array(COUNT * 3);

for (let i = 0; i < COUNT; i++) {
  const y = 1 - (2 * (i + 0.5)) / COUNT;
  const ring = Math.sqrt(1 - y * y);
  const angle = i * Math.PI * (3 - Math.sqrt(5));
  positions.set([RADIUS * ring * Math.cos(angle), RADIUS * y, RADIUS * ring * Math.sin(angle)], i * 3);
  TINTS[i % TINTS.length].toArray(colors, i * 3);
  lights.set([22 + 26 * fract(i * 0.7549), 24 + 20 * fract(i * 0.5698), fract(i * 0.8192)], i * 3);
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uDpr;
  attribute vec3 light;
  varying vec3 vColor;
  varying float vGlow;

  void main() {
    // it swells and fades within its lit share, and stays dark the rest
    float cycle = fract(uTime / light.y + light.z) / ${LIT};
    vGlow = cycle < 1.0 ? pow(sin(cycle * 3.14159265), 2.0) : 0.0;
    vColor = color;
    gl_PointSize = light.x * uDpr * (0.7 + 0.3 * vGlow);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vGlow;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float halo = pow(max(1.0 - d, 0.0), 3.0) * 0.45;
    float core = 1.0 - smoothstep(0.04, 0.14, d);
    gl_FragColor = vec4(vColor, (halo + core) * vGlow);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const uniforms = { uTime: { value: 0 }, uDpr: { value: 1 } };

/**
 * Small glints that show up now and then between the stars. Each one swells, fades and
 * stays dark most of the time, so one or two are in view at once.
 * With reduced motion they hold still: the ones that are on stay on.
 */
export function SiderealLights() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useFrame(({ clock, viewport }) => {
    if (!material.current) return;
    const { uTime, uDpr } = material.current.uniforms;
    uDpr.value = viewport.dpr;
    if (!still) uTime.value = clock.elapsedTime;
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-light" args={[lights, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        transparent
        vertexColors
      />
    </points>
  );
}
