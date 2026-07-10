"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AtmosphereGlow, type AtmosphereGlowProps } from "./atmosphere-glow";

/**
 * Sun variant B — FLOW-GRANULATION-BLOOM (beauty 0.78). Kept alongside the
 * default ridged sun so the dev tuner can A/B them live. Robust + smooth:
 * 3-octave fbm granulation through a gamma-boosted warm ramp, limb darkening,
 * hot fresnel rim, soft corona billboard. Silhouette is a smooth sphere (no
 * vertex displacement).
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
      mix(mix(hash(i + vec3(0.0, 0.0, 0.0)), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
      mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
      f.z);
  }
  // 3-octave fbm (<= 5 octave budget; kept lean for an always-on loop).
  float fbm(vec3 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 3; i++) { s += a * noise(p); p = p * 2.03 + 11.1; a *= 0.5; }
    return s; // ~[0..0.875], centred near ~0.4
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
  uniform vec3  uColor; // deep core (red-orange)
  uniform vec3  uHot;   // hottest highlight (yellow-white)
  varying vec3 vDir;
  varying vec3 vNormalW;
  varying vec3 vViewW;
  ${noiseGLSL}

  vec3 ramp(float t) {
    t = clamp(t, 0.0, 1.0);
    vec3 cDark = uColor * 0.35;
    vec3 cMid  = uColor;
    vec3 cWarm = mix(uColor, uHot, 0.6);
    vec3 cHot  = mix(uHot, vec3(1.0, 0.97, 0.88), 0.35);
    vec3 c = mix(cDark, cMid, smoothstep(0.0, 0.32, t));
    c = mix(c, cWarm, smoothstep(0.30, 0.66, t));
    c = mix(c, cHot,  smoothstep(0.66, 1.0, t));
    return c;
  }

  void main() {
    vec3 p = vDir * 2.8;
    float t = uTime;

    float gran =
        fbm(p + vec3(0.0, t * 0.06, t * 0.02)) * 0.65
      + fbm(p * 2.1 - vec3(t * 0.05, 0.0, t * 0.03)) * 0.35;

    float heat = smoothstep(0.20, 0.95, gran);
    heat = pow(heat, 1.6);

    float cells = fbm(vDir * 1.6 + vec3(t * 0.05, t * 0.035, 0.0));
    float flare = smoothstep(0.62, 0.92, cells);
    heat = clamp(heat + flare * 0.35, 0.0, 1.0);

    vec3 col = ramp(heat);
    col += uHot * smoothstep(0.85, 1.0, heat) * 0.5;

    float spotField = fbm(vDir * 2.0 + vec3(7.0, t * 0.02, -4.0));
    float spot = smoothstep(0.55, 0.34, spotField) * 0.8;
    col = mix(col, col * vec3(0.16, 0.07, 0.05), spot);

    float ndv = clamp(dot(normalize(vNormalW), normalize(vViewW)), 0.0, 1.0);
    col *= 0.30 + 0.95 * pow(ndv, 0.6);

    float fres = pow(1.0 - ndv, 3.0);
    col += mix(uHot, vec3(1.0, 0.96, 0.84), 0.55) * fres * 1.25;

    col *= 1.25;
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

export function SunBodyFlow({
  scale = 1,
  color = "#d83410",
  hot = "#ffe27a",
  glow = "#ffcf6a",
  atmo,
}: SunBodyProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const core = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uHot: { value: new THREE.Color(hot) },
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
      <AtmosphereGlow color={glow} scale={3.4} intensity={1.2} power={1.8} halo={0.85} lightIntensity={0} {...atmo} />
    </group>
  );
}
