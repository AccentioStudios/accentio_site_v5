"use client";

import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { flight } from "../../../vm/flight-progress.store";
import { ROCKET_CH, samplePos, sampleRot } from "./flight-keyframes";
import { NOZZLE_Y } from "./rocket-fire";

interface Pad {
  /** When the rocket stands there, in the flight. */
  at: number;
  /** Its planet, as numbered in `BODIES`. */
  planet: number;
  /** How much smoke there is while the rocket stands, from 0 to 1. */
  calm: number;
  /** How far the smoke spreads from the rocket and how big its puffs are, at its most. */
  reach: number;
  size: number;
  /** The smoke in shadow, half lit and lit. White text has to read over all three. */
  colors: [string, string, string];
}

/** The two places where the rocket touches the ground. */
const PADS: Pad[] = [
  { at: 0, planet: 0, calm: 0.3, reach: 0.6, size: 0.085, colors: ["#234E80", "#2F629A", "#3A73AE"] },
  { at: 12, planet: 1, calm: 0.45, reach: 0.45, size: 0.11, colors: ["#8A3F4E", "#A0505A", "#B25E62"] },
];

const PUFFS = 60;
/** Seconds that a puff lasts. */
const LIFE = 2.8;
const GOLDEN_ANGLE = 2.39996;

/** How much smoke there is by the distance from the engines to the pad: none from `limit` on. */
function smokeAt(distance: number, calm: number, limit: number): number {
  const lifted = THREE.MathUtils.smoothstep(distance, 0.03, 0.1);
  const gone = THREE.MathUtils.smoothstep(distance, limit * 0.4, limit);
  return THREE.MathUtils.lerp(calm, 1, lifted) * (1 - gone);
}

/** A number between 0 and 1 that is always the same for the same puff. */
const chance = (n: number) => THREE.MathUtils.euclideanModulo(Math.sin(n * 12.9898) * 43758.5453, 1);

/** One puff: several balls stuck together, 1 in radius. Each ball keeps its own shading. */
const puff = (() => {
  const balls = Array.from({ length: 7 }, (_, i) => {
    const y = 1 - (2 * i + 1) / 7;
    const around = i * GOLDEN_ANGLE;
    const flat = Math.sqrt(1 - y * y);
    const center = new THREE.Vector3(Math.cos(around) * flat, y, Math.sin(around) * flat).multiplyScalar(0.4);
    return { center, radius: 0.54 + 0.12 * chance(i + 1) };
  });
  const geometry = new THREE.IcosahedronGeometry(1, 7);
  const { position, normal } = geometry.attributes;
  const out = new THREE.Vector3();
  const point = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    out.fromBufferAttribute(position, i).normalize();
    // the ball that reaches farthest in this direction is the one in sight
    let far = 0;
    for (const ball of balls) {
      const along = out.dot(ball.center);
      const reach = along + Math.sqrt(along * along - ball.center.lengthSq() + ball.radius * ball.radius);
      if (reach <= far) continue;
      far = reach;
      point.copy(out).multiplyScalar(reach);
      position.setXYZ(i, point.x, point.y, point.z);
      point.sub(ball.center).normalize();
      normal.setXYZ(i, point.x, point.y, point.z);
    }
  }
  return geometry;
})();

const vertexShader = /* glsl */ `
  varying vec3 vPoint;
  varying vec3 vOut;

  void main() {
    vec4 point = instanceMatrix * vec4(position, 1.0);
    vPoint = point.xyz;
    vOut = mat3(instanceMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * point;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uShadow;
  uniform vec3 uHalf;
  uniform vec3 uLit;
  uniform vec3 uFire;
  uniform vec3 uSun;
  uniform vec3 uUp;
  uniform vec3 uEngines;
  uniform float uFireReach;
  varying vec3 vPoint;
  varying vec3 vOut;

  // a hard step, softened over one pixel
  float cut(float edge, float value) {
    float w = fwidth(value);
    return smoothstep(edge - w, edge + w, value);
  }

  void main() {
    vec3 face = normalize(vOut);
    float light = dot(face, normalize(uSun + uUp + normalize(cameraPosition - vPoint)));
    vec3 color = mix(uShadow, uHalf, cut(0.15, light));
    color = mix(color, uLit, cut(0.6, light));

    // the flames light the side that looks at them
    vec3 toFire = uEngines - vPoint;
    float fire = max(dot(face, normalize(toFire)), 0.0) * max(1.0 - length(toFire) / uFireReach, 0.0);
    color += uFire * 0.4 * cut(0.18, fire);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** The smoke that the engines raise from the ground, at takeoff and at landing. */
export function GroundSmoke() {
  return PADS.map((pad) => <PadSmoke key={pad.at} pad={pad} />);
}

// Reused in every frame.
const engines = new THREE.Vector3();
const up = new THREE.Vector3();
const side = new THREE.Vector3();
const front = new THREE.Vector3();
const spot = new THREE.Vector3();
const turn = new THREE.Euler();
const body = new THREE.Object3D();

function PadSmoke({ pad }: { pad: Pad }) {
  const cloud = useRef<THREE.InstancedMesh>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  // the flight of the phones leaves and reaches the ground in fewer strokes of scroll
  const limit = useThree(({ size }) => (size.width <= size.height ? 1 : 0.5));
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [uniforms] = useState(() => ({
    uShadow: { value: new THREE.Color(pad.colors[0]) },
    uHalf: { value: new THREE.Color(pad.colors[1]) },
    uLit: { value: new THREE.Color(pad.colors[2]) },
    uFire: { value: new THREE.Color("#89D4F0") },
    uSun: { value: new THREE.Vector3() },
    uUp: { value: new THREE.Vector3() },
    uEngines: { value: new THREE.Vector3() },
    uFireReach: { value: 0 },
  }));
  // of each puff: how strong the engines push it, and how old it was in the last frame
  const push = useRef(new Float32Array(PUFFS));
  const lastAge = useRef(new Float32Array(PUFFS));

  useFrame(({ clock }, delta) => {
    const rocket = flight.getBody(-1);
    const planet = flight.getBody(pad.planet);
    const sun = flight.getBody(-2);
    if (!cloud.current || !material.current || !rocket || !planet || !sun) return;

    // where the rocket stands, on the flight in use
    const { pos, scale } = samplePos(ROCKET_CH, pad.at);
    turn.fromArray(sampleRot(ROCKET_CH, pad.at));
    up.set(0, NOZZLE_Y * scale, 0).applyEuler(turn).add(spot.fromArray(pos)).sub(planet.position).normalize();
    side.set(1, 0, 0).cross(up).normalize();
    front.crossVectors(up, side);
    const ground = planet.scale.x;

    rocket.localToWorld(engines.set(0, NOZZLE_Y, 0));
    const distance = engines.distanceTo(spot.copy(planet.position).addScaledVector(up, ground));
    const smoke = smokeAt(distance, pad.calm, limit);
    if (smoke === 0 && !cloud.current.visible) return;

    const ease = 1 - Math.exp(-6 * delta);
    let strongest = 0;
    for (let i = 0; i < PUFFS; i++) {
      const birth = chance(i + 0.5);
      const age = still ? birth : (clock.elapsedTime / LIFE + birth) % 1;
      if (still || age < lastAge.current[i]) push.current[i] = smoke;
      else push.current[i] += Math.max(smoke - push.current[i], 0) * ease;
      lastAge.current[i] = age;

      const strength = push.current[i];
      strongest = Math.max(strongest, strength);
      const size =
        Math.min(strength * 5, 1) *
        THREE.MathUtils.lerp(0.035, pad.size, strength) *
        (0.6 + 0.6 * chance(i + 7)) *
        Math.min(age * 3, 1);
      // it leaves the pad fast and slows down along the ground
      const far = (0.08 + strength * pad.reach * (0.5 + 0.5 * chance(i + 3)) * (1 - (1 - age) ** 2.4)) / ground;
      const around = i * GOLDEN_ANGLE;
      spot
        .copy(up)
        .multiplyScalar(Math.cos(far))
        .addScaledVector(side, Math.sin(far) * Math.cos(around))
        .addScaledVector(front, Math.sin(far) * Math.sin(around));
      // and it ends by sinking into the ground
      body.position.copy(planet.position).addScaledVector(spot, ground + size * (0.5 - 1.6 * age ** 2.5));
      body.rotation.set(i + age * 2, i * 2.1, age * 1.5);
      body.scale.setScalar(size);
      body.updateMatrix();
      cloud.current.setMatrixAt(i, body.matrix);
    }

    cloud.current.instanceMatrix.needsUpdate = true;
    cloud.current.visible = strongest > 0.01;
    material.current.uniforms.uUp.value.copy(up);
    material.current.uniforms.uSun.value.copy(sun.position).normalize();
    material.current.uniforms.uEngines.value.copy(engines);
    material.current.uniforms.uFireReach.value = THREE.MathUtils.lerp(0.2, 0.4, smoke);
  });

  return (
    // drawn after the glows of the planets and the engines, which would add their light to its colors
    <instancedMesh ref={cloud} args={[puff, undefined, PUFFS]} frustumCulled={false} renderOrder={1}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
      />
    </instancedMesh>
  );
}
