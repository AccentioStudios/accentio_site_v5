/**
 * Rocket flight model — one keyframe per slide (index 0 = S1 … index 11 = S12).
 *
 * The rocket lerps/slerps between keyframe[floor(progress)] and the next, using
 * the fractional part of the scroll progress (see `rocket-driver.tsx`). All
 * numbers are PLACEHOLDERS meant to be dialed in live with the dev FlightTuner.
 *
 * Convention: camera baseline is `[0, 0.6, 6]` looking at the origin (from the
 * known-good /debug/rocket). +z is toward the camera (in front of a planet), -z
 * is away (behind / occluded). `scale: 0` hides the rocket on cockpit/no-rocket
 * beats and lets it grow in smoothly via scale interpolation.
 */

export interface RocketKeyframe {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  /** Cinematic camera override (S1 cockpit, S7 descent). Falls back to baseline. */
  camPos?: [number, number, number];
  camLook?: [number, number, number];
  /** Canvas background tint to interpolate toward (S7 warms to orange). */
  bg?: string;
}

export const FLIGHT: RocketKeyframe[] = [
  // S1 · cabina
  { pos: [1.1, 0.35, -1.92], rot: [2.758, -0.506, 2.88], scale: 0.05, camPos: [3.71, 0.67, -1.99], camLook: [-0.25, 0.01, -0.73] },
  // S2 · planeta delante — to the right, IN FRONT of the planet (z+).
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  // S3..S12 — identical to S2 for now; differences dictated slide by slide.
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S3
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S4
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S5
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S6
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S7
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S8
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S9
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S10
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S11
  { pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] }, // S12
];

/** A per-slide transform for a placeholder body (planet / sun). */
export interface BodyKeyframe {
  position: [number, number, number];
  scale: number;
}

/** A planet: color + a base transform, with optional per-slide overrides. Stays
 * constant across slides unless you add an override (you decide per slide). */
export interface PlanetDef {
  color: string;
  base: BodyKeyframe;
  /** slide index → override transform; absent slides use `base`. */
  overrides?: Record<number, BodyKeyframe>;
  /** Optional procedural model; absent = plain toon sphere placeholder. */
  model?: "red" | "blue";
}
export const PLANETS: PlanetDef[] = [
  { color: "#3a4f8c", base: { position: [1.91, -1.6, -1.4], scale: 1.88 }, model: "blue" },
  { color: "#7a2f3a", base: { position: [-33.73, 2.71, 48.1], scale: 1.7 }, model: "red" },
];

/** The scene sun — a visible bright sphere + the key light from its position.
 * Per-slide like the planets: a base + optional overrides (empty = constant). */
export const SUN_BASE: BodyKeyframe = { position: [-10, 1.7, -6.25], scale: 1 };
export const SUN_OVERRIDES: Record<number, BodyKeyframe> = {};

/* ============================================================================
 * Runtime-editable copies. The dev FlightTuner writes into these; the scene
 * reads them every frame, so slider edits play back live with the scroll. The
 * consts above stay the pristine source you paste back into.
 * ==========================================================================*/

type Vec3 = [number, number, number];
const v3 = (a: readonly number[]): Vec3 => [a[0], a[1], a[2]];
const clampIdx = (i: number, n: number) => (i < 0 ? 0 : i >= n ? n - 1 : i);

const liveFlight: RocketKeyframe[] = FLIGHT.map((k) => ({
  pos: v3(k.pos),
  rot: v3(k.rot),
  scale: k.scale,
  ...(k.camPos ? { camPos: v3(k.camPos) } : {}),
  ...(k.camLook ? { camLook: v3(k.camLook) } : {}),
  ...(k.bg ? { bg: k.bg } : {}),
}));

/** Expand a base + sparse overrides into a full per-slide keyframe array. */
function seedBody(base: BodyKeyframe, overrides?: Record<number, BodyKeyframe>): BodyKeyframe[] {
  return Array.from({ length: FLIGHT.length }, (_, s) => {
    const k = overrides?.[s] ?? base;
    return { position: v3(k.position), scale: k.scale };
  });
}

const liveSunFlight: BodyKeyframe[] = seedBody(SUN_BASE, SUN_OVERRIDES);
const livePlanetFlight: BodyKeyframe[][] = PLANETS.map((p) => seedBody(p.base, p.overrides));

/** Read the live (tuner-editable) rocket keyframe for slide `i`. */
export function getRocketKeyframe(i: number): RocketKeyframe {
  return liveFlight[clampIdx(i, liveFlight.length)];
}
export function setRocketKeyframe(i: number, patch: Partial<RocketKeyframe>): void {
  Object.assign(liveFlight[clampIdx(i, liveFlight.length)], patch);
}

/** Read the live sun keyframe for slide `i`. */
export function getSunKeyframe(i: number): BodyKeyframe {
  return liveSunFlight[clampIdx(i, liveSunFlight.length)];
}
export function setSunKeyframe(i: number, patch: Partial<BodyKeyframe>): void {
  Object.assign(liveSunFlight[clampIdx(i, liveSunFlight.length)], patch);
}

/** Read the live keyframe for planet `p` at slide `i`. */
export function getPlanetKeyframe(p: number, i: number): BodyKeyframe {
  return livePlanetFlight[clampIdx(p, livePlanetFlight.length)][clampIdx(i, FLIGHT.length)];
}
export function setPlanetKeyframe(p: number, i: number, patch: Partial<BodyKeyframe>): void {
  Object.assign(getPlanetKeyframe(p, i), patch);
}
export function getPlanetColor(p: number): string {
  return PLANETS[clampIdx(p, PLANETS.length)].color;
}
