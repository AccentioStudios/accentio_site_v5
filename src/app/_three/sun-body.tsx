"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AtmosphereGlow, type AtmosphereGlowProps } from "./atmosphere-glow";

/**
 * Procedural sun (NO glb) — a self-contained churning star to drop into the R3F
 * scene. Technique: RIDGED-TURBULENCE + SUNSPOTS.
 *
 * The silhouette is a PERFECTLY smooth sphere — there is NO vertex displacement,
 * so the round edge never breaks. ALL of the surface life is in the FRAGMENT
 * shader:
 *   • domain-warped RIDGED turbulence  (1 - |2n-1|, accumulated) → bright
 *     filament veins / flares woven through a deep red-orange core,
 *   • animated FLOW: the noise coords are advected along uTime so the surface
 *     churns hypnotically instead of merely scrolling,
 *   • SUNSPOTS: a separate slow, large-scale fbm masks darker drifting patches,
 *   • a warm gradient core → mid orange → hot yellow-white flares,
 *   • LIMB DARKENING toward the silhouette + a thin HOT fresnel rim,
 *   • a soft golden corona — a WIDE, soft back-side fresnel shell I build here,
 *     plus the shared AtmosphereGlow halo. Soft, never a hard ring.
 *
 * NOTE: this body is only the visible emitter; the scene's key light is a
 * directionalLight placed at the sun's position by <Sun>. It adds no light.
 */

// --- shared noise -----------------------------------------------------------
// iq value noise (hash) + a plain fbm (slow sunspot field) + ridged turbulence
// (bright veins). Every function is defined before it is used.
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
  // smooth 4-octave fbm — the slow, large-scale field used for sunspots & warp
  float fbm(vec3 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; }
    return s;
  }
  // 5-octave RIDGED turbulence — folded creases accumulate into bright veins
  float ridged(vec3 p) {
    float a = 0.5, s = 0.0, w = 1.0;
    for (int i = 0; i < 5; i++) {
      float n = noise(p);
      n = 1.0 - abs(2.0 * n - 1.0);   // fold → sharp ridge
      n *= n;                          // sharpen the crease
      s += a * n * w;
      w = clamp(n * 1.5, 0.0, 1.0);    // gate higher octaves by lower ones
      p = p * 2.04 + 11.3;
      a *= 0.5;
    }
    return s;
  }
`;

// --- core surface -----------------------------------------------------------
const vertexShader = /* glsl */ `
  varying vec3 vDir;        // object-space surface direction → drives the noise
  varying vec3 vViewNormal; // view-space normal → limb darkening / fresnel
  varying vec3 vViewPos;    // view-space position → view direction
  void main() {
    vDir = normalize(position);                    // smooth sphere; NO displacement
    vViewNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3  uColor;   // deep core (red-orange)
  uniform vec3  uMid;     // mid band (orange)
  uniform vec3  uHot;     // hottest flares / rim (yellow-white)
  uniform vec3  uSpot;    // sunspot colour (dark)
  varying vec3 vDir;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;
  ${noiseGLSL}

  void main() {
    vec3 dir = normalize(vDir);
    float t = uTime * 0.06;
    vec3 flow = vec3(0.0, t, 0.0);          // advection direction (the churn)

    // --- domain warp: swirl the lookup so veins twist, not scroll ----------
    vec3 q = vec3(
      ridged(dir * 1.7 + flow),
      ridged(dir * 1.7 + flow + 5.2),
      ridged(dir * 1.7 + flow + 9.1)
    );
    vec3 wp = dir * 2.7 + 0.55 * (q - 1.0) + flow * 1.4;

    // --- bright filament veins (ridged turbulence) -------------------------
    float veins = ridged(wp);                       // coarse veins
    float fine  = ridged(wp * 2.3 - vec3(t * 1.7)); // finer, faster shimmer
    float activity = veins * 0.80 + fine * 0.28;

    // gentle granular base so the disc is never flat
    float gran = fbm(dir * 5.0 + flow * 2.0);

    // --- slow large-scale sunspots -----------------------------------------
    float spotField = fbm(dir * 1.9 + vec3(0.0, t * 0.4, 3.7));
    float spots = 1.0 - smoothstep(0.30, 0.46, spotField); // dark only in the dips

    // --- warm gradient: deep core -> mid orange -> hot flares --------------
    float heat = activity * 0.62 + gran * 0.30;
    vec3 col = mix(uColor, uMid, smoothstep(0.20, 0.62, heat));
    col = mix(col, uHot, smoothstep(0.66, 1.02, heat));
    // push the very brightest veins past 1.0 so they bloom (toneMapped off)
    col += uHot * smoothstep(0.92, 1.35, activity) * 0.9;

    // carve in the sunspots: darken toward uSpot
    col = mix(col, uSpot, spots * 0.85);

    // overall brightness from surface activity, knocked down inside spots
    float b = 0.62 + 0.62 * gran + 0.55 * activity;
    b *= (1.0 - spots * 0.7);
    col *= b;

    // --- limb darkening + thin hot fresnel rim -----------------------------
    vec3 N = normalize(vViewNormal);
    vec3 V = normalize(-vViewPos);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float limb = 0.45 + 0.55 * pow(ndv, 0.55);      // darker toward the edge
    col *= limb;
    float rim = pow(1.0 - ndv, 3.0);
    col += uHot * rim * 1.15;                        // additive heat, not a line

    gl_FragColor = vec4(col, 1.0);
  }
`;

// --- soft corona shell ------------------------------------------------------
// A slightly larger back-side sphere whose alpha is a WIDE, soft fresnel: faint
// where it faces the camera, swelling outward into a gentle golden bloom past
// the limb. Back-side + additive + no depth write → it haloes behind the body
// with no hard ring. This is the body-hugging inner corona; AtmosphereGlow adds
// the broader outer halo.
const coronaVertex = /* glsl */ `
  varying vec3 vViewNormal;
  varying vec3 vViewPos;
  void main() {
    vViewNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const coronaFragment = /* glsl */ `
  uniform vec3  uGlow;
  uniform float uIntensity;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;
  void main() {
    vec3 N = normalize(vViewNormal);
    vec3 V = normalize(-vViewPos);
    // back faces: abs() so fresnel reads outward regardless of winding
    float f = 1.0 - abs(dot(N, V));
    float a = pow(f, 1.7) * uIntensity;   // low exponent → broad, soft, no ring
    gl_FragColor = vec4(uGlow, a);
  }
`;

export interface SunBodyProps {
  scale?: number;
  /** Deep core colour (red-orange). */
  color?: string;
  /** Hottest flare / rim colour (yellow-white). */
  hot?: string;
  /** Corona / glow colour (defaults to a warm gold). */
  glow?: string;
  /** Live atmosphere-glow overrides (from the dev tuner). */
  atmo?: Partial<AtmosphereGlowProps>;
}

export function SunBody({
  scale = 1,
  color = "#c01e0a",
  hot = "#fff1b0",
  glow = "#ffcf6a",
  atmo,
}: SunBodyProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const core = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      // a molten mid-orange between the deep core and the hot flares, so the
      // gradient reads as churning metal rather than a flat two-colour wash
      uMid: { value: new THREE.Color("#ff6a1a") },
      uHot: { value: new THREE.Color(hot) },
      uSpot: { value: new THREE.Color("#5a0d05") },
    }),
    [color, hot],
  );

  const coronaUniforms = useMemo(
    () => ({
      uGlow: { value: new THREE.Color(glow) },
      uIntensity: { value: 0.55 },
    }),
    [glow],
  );

  useFrame((_, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += delta;
    if (core.current) core.current.rotation.y += delta * 0.025; // slow hypnotic spin
  });

  return (
    <group scale={scale}>
      {/* churning star surface — smooth round sphere, all detail in the fragment shader */}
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

      {/* inner soft corona — wide back-side fresnel bloom, never a hard ring */}
      <mesh scale={1.18}>
        <sphereGeometry args={[1, 48, 48]} />
        <shaderMaterial
          uniforms={coronaUniforms}
          vertexShader={coronaVertex}
          fragmentShader={coronaFragment}
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* outer golden halo — big scale + low power = gentle bloom; no point light */}
      <AtmosphereGlow color={glow} scale={3.4} intensity={1.25} power={2.0} halo={0.85} lightIntensity={0} {...atmo} />
    </group>
  );
}
