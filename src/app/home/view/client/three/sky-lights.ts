import * as THREE from "three";
import { evalCam } from "./flight-keyframes";
import type { skyFragments } from "./sky-shaders";

/** A place on the screen: x and y from its center, in half screen heights, and the width in screen heights. */
interface Spot {
  x: number;
  y: number;
  size: number;
}

/** One faraway light, composed for a shot of the flight and fixed in the sky from there on. */
export interface SkyLight {
  kind: keyof typeof skyFragments;
  /** Slide-progress of its shot: 0 is the top of S1, 1 the top of S2… */
  at: number;
  /** Where it goes in that shot, on a wide screen and on a phone. */
  wide: Spot;
  phone: Spot;
  /** Height over width: a galaxy seen from the side is close to 0. */
  flat: number;
  /** Radians, counterclockwise. */
  tilt: number;
  /** Near its center and further out; in a nebula, one side and the other. */
  colors: [string, string];
  /** From 0 to 1, different for each. Picks its shape and keeps its pulse out of step with the rest. */
  seed: number;
}

const BLUE = "#2E9BE8";
const SKY = "#3FA9E8";
const TEAL = "#1FB5C9";
const VIOLET = "#8468FF";
const PURPLE = "#8A2BFF";
const INDIGO = "#5B35D9";
const RED = "#FF3B2E";
const CORAL = "#FF7A5C";
const PINK = "#FF3D8B";
const ROSE = "#FF8F7E";
const GOLD = "#FFB38A";

/** The sky, shot by shot. Each one gets a light of its own, away from its text, or none. */
export const SKY_LIGHTS: SkyLight[] = [
  // S1, cabin
  { kind: "comet", at: 0, wide: { x: -0.72, y: 0.64, size: 0.3 }, phone: { x: -0.3, y: 0.64, size: 0.2 }, flat: 0.5, tilt: 2.6, colors: [BLUE, SKY], seed: 0.7 },
  // S2, planet ahead: on a wide screen, the Milky Way of S13 behind the rocket
  // S3, planet behind
  { kind: "flare", at: 2, wide: { x: 0.32, y: -0.68, size: 0.6 }, phone: { x: 0.13, y: -0.68, size: 0.38 }, flat: 1, tilt: 0, colors: [SKY, BLUE], seed: 0.5 },
  // S4, belt
  { kind: "nebula", at: 3, wide: { x: 0.42, y: 0.7, size: 0.58 }, phone: { x: 0.18, y: -0.78, size: 0.36 }, flat: 0.85, tilt: 0.3, colors: [BLUE, PURPLE], seed: 0.27 },
  // S5, question
  { kind: "galaxy", at: 4, wide: { x: -0.68, y: 0.02, size: 0.32 }, phone: { x: 0.32, y: 0.12, size: 0.2 }, flat: 0.8, tilt: -0.6, colors: [CORAL, PINK], seed: 0.42 },
  // S6, method
  { kind: "galaxy", at: 5.25, wide: { x: -0.7, y: -0.42, size: 0.34 }, phone: { x: -0.34, y: 0.12, size: 0.2 }, flat: 0.35, tilt: 0.35, colors: [GOLD, VIOLET], seed: 0.9 },
  { kind: "galaxy", at: 5.25, wide: { x: 0.6, y: -0.58, size: 0.2 }, phone: { x: 0.33, y: -0.22, size: 0.13 }, flat: 0.16, tilt: -0.5, colors: [SKY, VIOLET], seed: 0.66 },
  // S7, research: a light for each question and the big one for the closing
  { kind: "nebula", at: 6.05, wide: { x: -0.35, y: -0.7, size: 0.6 }, phone: { x: 0.05, y: -0.82, size: 0.36 }, flat: 0.85, tilt: 0, colors: [TEAL, INDIGO], seed: 0.03 },
  { kind: "flare", at: 6.27, wide: { x: 0.72, y: 0.6, size: 0.55 }, phone: { x: 0.34, y: -0.78, size: 0.34 }, flat: 1, tilt: 0, colors: [SKY, PURPLE], seed: 0.8 },
  { kind: "galaxy", at: 6.5, wide: { x: -0.62, y: 0.62, size: 0.36 }, phone: { x: -0.2, y: -0.76, size: 0.23 }, flat: 0.6, tilt: -0.3, colors: [VIOLET, SKY], seed: 0.82 },
  { kind: "nebula", at: 6.74, wide: { x: 0.2, y: 0.25, size: 1.1 }, phone: { x: 0.08, y: 0.25, size: 0.7 }, flat: 0.8, tilt: 0.1, colors: [RED, BLUE], seed: 0.26 },
  // S8, labs, and S9, allies: nothing behind the cards and the list
  // S10, testimonial
  { kind: "galaxy", at: 9.25, wide: { x: 0.4, y: 0.78, size: 0.32 }, phone: { x: 0.2, y: 0.7, size: 0.2 }, flat: 0.45, tilt: 0.5, colors: [SKY, VIOLET], seed: 0.1 },
  // S11, crew
  { kind: "flare", at: 10, wide: { x: 0.62, y: 0.58, size: 0.45 }, phone: { x: 0.38, y: 0.35, size: 0.24 }, flat: 1, tilt: 0, colors: [GOLD, VIOLET], seed: 0.65 },
  // S13, landing: the Milky Way rises behind the planet, from S12 on
  { kind: "milkyWay", at: 12, wide: { x: 0.75, y: 0.5, size: 1.3 }, phone: { x: 0.31, y: 0.5, size: 0.83 }, flat: 0.42, tilt: 1, colors: [INDIGO, ROSE], seed: 0.25 },
];

/** Behind the planets and the stars. */
const DISTANCE = 320;
/** The sky turns about it, so that it climbs the screen as the page does. */
const AXIS = new THREE.Vector3(1, 0, 0);

/**
 * Degrees the sky turns along each slide, S1 to S13. The camera holds the same aim from
 * S6 to S7 and from S9 on: with this turn, each shot sees another stretch of the sky, as a
 * ship in orbit does. From S2 to S13 it is close to a lap, so both see the Milky Way.
 */
const TURNS = [25, 8, 25, 25, 25, 40, 90, 18, 26, 32, 13, 13, 13];

/** How far the sky has turned at a slide-progress, in radians. */
export function skyTurn(progress: number): number {
  let turned = 0;
  TURNS.forEach((degrees, slide) => {
    turned += degrees * THREE.MathUtils.clamp(progress - slide, 0, 1);
  });
  return THREE.MathUtils.degToRad(turned);
}

const HALF_FOV = Math.tan(THREE.MathUtils.degToRad(45 / 2));
const camera = new THREE.PerspectiveCamera();

/** Position, rotation and scale of a light inside the turning sky, in the flight in use. */
export function placeLight({ at, wide, phone, flat, tilt }: SkyLight, onPhone: boolean) {
  const { x, y, size } = onPhone ? phone : wide;
  const { pos, look } = evalCam(at);
  camera.position.set(...pos);
  camera.lookAt(...look);

  const turnedBack = new THREE.Quaternion().setFromAxisAngle(AXIS, -skyTurn(at));
  const position = new THREE.Vector3(x * HALF_FOV, y * HALF_FOV, -1)
    .multiplyScalar(DISTANCE)
    .applyQuaternion(camera.quaternion)
    .add(camera.position)
    .applyQuaternion(turnedBack);
  const quaternion = turnedBack.multiply(camera.quaternion);
  quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), tilt));

  const half = size * HALF_FOV * DISTANCE;
  return { position, quaternion, scale: new THREE.Vector3(half, half * flat, 1) };
}
