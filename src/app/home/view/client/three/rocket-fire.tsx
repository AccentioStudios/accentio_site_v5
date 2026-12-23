"use client";

import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AtmosphereGlow } from "@/app/_three/atmosphere-glow";
import { flight } from "../../../vm/flight-progress.store";

/** The rocket's own units: it measures 11 from tail to nose, and the flight scales it. */
const ROCKET_LENGTH = 11;
/** Where the three nozzles of the model end, seen from the tail (x, z), and how low. */
const NOZZLES: [number, number][] = [
  [0.94, -0.49],
  [-0.91, -0.51],
  [0, 1.1],
];
export const NOZZLE_Y = -5.41;
const NOZZLE_RADIUS = 0.84;

/**
 * How long the flames are along each flight, in rocket lengths. The engines never go out.
 * Where the tail is under or behind a title (S4, S6 and S9) they burn low, and a low flame
 * is blue: white text reads over it.
 */
const THRUST = [
  { t: 0, wide: 0.3, phone: 0.3 },
  { t: 0.12, wide: 0.62, phone: 0.62 },
  { t: 1, wide: 0.5, phone: 0.5 },
  { t: 2, wide: 0.45, phone: 0.45 },
  { t: 3, wide: 0.12, phone: 0.34 },
  { t: 3.25, wide: 0.12, phone: 0.37 },
  { t: 4, wide: 0.45, phone: 0.45 },
  { t: 5, wide: 0.17, phone: 0.17 },
  { t: 5.5, wide: 0.17, phone: 0.17 },
  { t: 6, wide: 0.34, phone: 0.34 },
  { t: 7, wide: 0.34, phone: 0.34 },
  { t: 7.7, wide: 0.1, phone: 0.34 },
  { t: 9, wide: 0.1, phone: 0.34 },
  { t: 9.7, wide: 0.3, phone: 0.34 },
  { t: 11, wide: 0.36, phone: 0.36 },
  { t: 11.7, wide: 0.6, phone: 0.6 },
  { t: 12, wide: 0.3, phone: 0.3 },
];

function thrustAt(progress: number, flightInUse: "wide" | "phone"): number {
  const next = THRUST.findIndex((key) => key.t > progress);
  if (next === -1) return THRUST[THRUST.length - 1][flightInUse];
  if (next === 0) return THRUST[0][flightInUse];
  const from = THRUST[next - 1];
  const to = THRUST[next];
  return THREE.MathUtils.mapLinear(progress, from.t, to.t, from[flightInUse], to[flightInUse]);
}

/** One flame, 1 in radius at the nozzle and 1 long, with its tip down. */
const flame = new THREE.LatheGeometry(
  Array.from({ length: 33 }, (_, i) => {
    const s = 1 - i / 32; // from the tip to the nozzle
    return new THREE.Vector2(Math.max((1 + 0.5 * s) * Math.pow(1 - s, 0.72), 0.0001), -s);
  }),
  28,
);

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec3 vNormalView;
  varying vec3 vToEye;
  varying float vDown;

  void main() {
    vDown = -position.y;
    float around = uv.x * 6.2831853;
    // the edge ripples away from the nozzle, more towards the tip
    float ripple = sin(vDown * 17.0 - uTime * 21.0 + uSeed * 9.0 + sin(around) * 1.4)
                 + 0.6 * sin(vDown * 31.0 - uTime * 33.0 + uSeed * 4.0 + around * 2.0);
    vec3 shaped = position;
    shaped.xz *= 1.0 + 0.09 * vDown * ripple;
    vNormalView = normalMatrix * normal;
    vec4 inView = modelViewMatrix * vec4(shaped, 1.0);
    vToEye = -inView.xyz;
    gl_Position = projectionMatrix * inView;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uHeat;
  uniform vec3 uCore;
  uniform vec3 uMid;
  uniform vec3 uEdge;
  varying vec3 vNormalView;
  varying vec3 vToEye;
  varying float vDown;

  // a hard step, softened over one pixel
  float cut(float edge, float value) {
    float w = fwidth(value);
    return smoothstep(edge - w, edge + w, value);
  }

  void main() {
    // 0 on the axis of the flame, 1 on its outline
    float facing = clamp(dot(normalize(vNormalView), normalize(vToEye)), 0.0, 1.0);
    float side = sqrt(1.0 - facing * facing);
    float lick = 0.05 * sin(vDown * 14.0 - uTime * 24.0 + uSeed * 6.0);

    float core = cut(0.0, 0.74 * uHeat - side - vDown * 1.15 + lick);
    float mid = cut(0.0, 0.88 * uHeat - side * 0.98 - vDown * 0.62 + lick);

    gl_FragColor = vec4(mix(mix(uEdge, uMid, mid), uCore, core), 1.0);
    #include <colorspace_fragment>
  }
`;

const colors = {
  uCore: { value: new THREE.Color("#FFFFFF") },
  uMid: { value: new THREE.Color("#89D4F0") },
  uEdge: { value: new THREE.Color("#2E7BFF") },
};

/** The three engines, lit during the whole flight. With reduced motion the flames hold still. */
export function RocketFire() {
  const engines = useRef<THREE.Group>(null);
  const flightInUse = useThree(({ size }) => (size.width <= size.height ? "phone" : "wide"));
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [uniforms] = useState(() => NOZZLES.map((_, i) => ({ ...colors, uTime: { value: 0 }, uHeat: { value: 0 }, uSeed: { value: i } })));

  useFrame(({ clock }, delta) => {
    if (!engines.current) return;
    const ease = 1 - Math.exp(-flight.getDamp() * delta);
    const length = thrustAt(flight.getProgress(), flightInUse);
    (engines.current.children as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[]).forEach((jet, i) => {
      const time = still ? i : clock.elapsedTime;
      const flicker = 1 + 0.05 * Math.sin(time * 19 + i * 2.1) + 0.03 * Math.sin(time * 31 + i * 4.7);
      jet.scale.y += (length * ROCKET_LENGTH * flicker - jet.scale.y) * ease;
      jet.material.uniforms.uTime.value = time;
      jet.material.uniforms.uHeat.value = THREE.MathUtils.smoothstep(jet.scale.y / ROCKET_LENGTH, 0.08, 0.2);
    });
  });

  return (
    <>
      <group ref={engines}>
        {NOZZLES.map(([x, z], i) => (
          <mesh key={i} geometry={flame} position={[x, NOZZLE_Y, z]} scale={[NOZZLE_RADIUS, 3, NOZZLE_RADIUS]}>
            <shaderMaterial
              uniforms={uniforms[i]}
              vertexShader={vertexShader}
              fragmentShader={fragmentShader}
            />
          </mesh>
        ))}
      </group>
      <group position={[0, NOZZLE_Y - 1, 0]}>
        <AtmosphereGlow color="#89D4F0" scale={5} power={2.4} intensity={0.55} halo={0.25} lightIntensity={0} />
      </group>
    </>
  );
}
