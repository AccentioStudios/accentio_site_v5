"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AtmosphereGlow, type AtmosphereGlowProps } from "./atmosphere-glow";

/**
 * Sun variant C — DOMAIN-WARP PLASMA (beauty 0.66). Kept alongside the default
 * ridged sun so the dev tuner can A/B/C them live. Samples fbm of (p + fbm(p+t))
 * for swirling plasma veins; sunspots, limb darkening, hot fresnel rim, soft
 * corona. Silhouette is a smooth sphere (no vertex displacement).
 */

const noiseGLSL = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z);
  }
  // 5-octave turbulence fbm — ridges instead of blurring (hot veins, not fog).
  float fbm(vec3 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 5; i++) {
      s += a * abs(noise(p) * 2.0 - 1.0);
      p = p * 2.03 + 19.19;
      a *= 0.5;
    }
    return s;
  }
`;

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  varying vec3 vNormalW;
  varying vec3 vViewW;
  void main() {
    vDir = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewW = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3  uColor; // bright orange body
  uniform vec3  uMid;   // amber mid
  uniform vec3  uHot;   // white-yellow granule cores
  uniform vec3  uEdge;  // deep red-orange limb + rim
  varying vec3 vDir;
  varying vec3 vNormalW;
  varying vec3 vViewW;
  ${noiseGLSL}

  void main() {
    vec3 p = vDir * 3.0;
    float t = uTime * 0.12;

    vec3 q = vec3(
      fbm(p + vec3(0.0, 0.0, t)),
      fbm(p + vec3(5.2, 1.3, t * 0.8)),
      fbm(p + vec3(1.7, 9.2, -t))
    );
    vec3 r = vec3(
      fbm(p + 3.0 * q + vec3(1.7, 9.2, t * 0.6)),
      fbm(p + 3.0 * q + vec3(8.3, 2.8, -t * 0.5)),
      fbm(p + 3.0 * q + vec3(2.4, 6.1, t * 0.4))
    );
    float warp = fbm(p + 2.4 * r);

    // 3-stop warm gradient: orange body -> amber -> white-yellow hot cores.
    // Thresholds pushed LOW so most of the disc is bright amber/yellow with lots
    // of white-hot granules (like the reference), not a dark orange wash.
    float w = clamp(warp, 0.0, 1.3);
    vec3 col = mix(uColor, uMid, smoothstep(0.15, 0.60, w));
    col = mix(col, uHot, smoothstep(0.58, 1.00, w));
    col += uHot * smoothstep(0.92, 1.22, w) * 0.7;     // incandescent white cores

    // subtle darker mottling (toward a darker orange, never black)
    float spotField = fbm(vDir * 1.6 + vec3(t * 0.3, 0.0, -t * 0.2));
    float spot = smoothstep(0.60, 0.40, spotField) * 0.40;
    col = mix(col, uColor * 0.6, spot);

    // overall brightness — bright disc, lifted by activity
    float bright = 1.15 + 0.5 * w;
    col *= bright;

    // limb: gently darken + redden only in a THIN band at the silhouette
    float ndv = clamp(dot(normalize(vNormalW), normalize(vViewW)), 0.0, 1.0);
    float limb = 0.6 + 0.4 * pow(ndv, 0.5);
    col *= limb;
    col = mix(uEdge, col, smoothstep(0.0, 0.42, ndv));

    // thin hot red-orange fresnel rim
    float fres = pow(1.0 - ndv, 2.8);
    col += uEdge * fres * 1.2;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export interface SunBodyProps {
  scale?: number;
  color?: string;
  hot?: string;
  glow?: string;
  /** Live atmosphere-glow overrides (from the dev tuner). */
  atmo?: Partial<AtmosphereGlowProps>;
}

export function SunBodyPlasma({
  scale = 1,
  color = "#ff8a1e", // bright orange body
  hot = "#fff2c2", // white-yellow granule cores
  glow = "#ff4a1a", // red-orange atmosphere glow
  atmo,
}: SunBodyProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const core = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uMid: { value: new THREE.Color("#ffb43c") }, // amber between body and cores
      uHot: { value: new THREE.Color(hot) },
      uEdge: { value: new THREE.Color("#d8330a") }, // deep red-orange limb/rim
    }),
    [color, hot],
  );

  useFrame((_, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += delta;
    if (core.current) core.current.rotation.y += delta * 0.025;
  });

  return (
    <group scale={scale}>
      <mesh ref={core}>
        <sphereGeometry args={[1, 64, 64]} />
        <shaderMaterial
          ref={matRef}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          toneMapped={false}
        />
      </mesh>

      {/* same planet AtmosphereGlow, sun-coloured — no point light (sun = key light) */}
      <AtmosphereGlow color={glow} lightIntensity={0} {...atmo} />
    </group>
  );
}
