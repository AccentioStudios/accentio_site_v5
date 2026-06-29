/**
 * Flight model.
 *
 * Rocket: a TIMELINE — a list of keyframes each positioned at a slide-space `t`
 * (float). t = 0 is S1's top, t = 1 is S2's top, … t = 11 is S12's top; values
 * in between (e.g. 2.5 = halfway S3→S4) place intermediate keyframes. The rocket
 * interpolates between the two keyframes bracketing the live scroll progress.
 * Snap still targets whole slides; intermediate keyframes only shape the motion.
 *
 * Planets / sun: still per-slide (a base + sparse overrides), indexed 0..11.
 *
 * Camera baseline is `[0, 0.6, 6]` looking at the origin (from /debug/rocket).
 * The consts below are the pristine source you paste back into; the dev tuner
 * edits runtime copies so changes play back live with the scroll.
 */

export const SLIDE_COUNT = 12;

type Vec3 = [number, number, number];
const v3 = (a: readonly number[]): Vec3 => [a[0], a[1], a[2]];
const clampIdx = (i: number, n: number) => (i < 0 ? 0 : i >= n ? n - 1 : i);

/* ============================ ROCKET TIMELINE ============================= */

export interface RocketKeyframe {
  /** Position on the timeline in slide-space (0..SLIDE_COUNT-1, fractional ok). */
  t: number;
  pos: Vec3;
  rot: Vec3;
  scale: number;
  /** Cinematic camera override; falls back to baseline. */
  camPos?: Vec3;
  camLook?: Vec3;
  /** Canvas background tint to interpolate toward. */
  bg?: string;
}

/** Live keyframe carries a stable id so the tuner can select across re-sorts. */
export interface LiveRocketKeyframe extends RocketKeyframe {
  id: number;
}

/** Pristine timeline — one keyframe per slide for now (t = slide index). */
export const ROCKET_TIMELINE: RocketKeyframe[] = [
  { t: 0.0, pos: [1.1, 0.35, -1.92], rot: [2.758, -0.506, 2.88], scale: 0.05, camPos: [3.71, 0.67, -1.99], camLook: [-0.25, 0.01, -0.73] },
  { t: 0.15, pos: [1.07, 0.46, -1.95], rot: [2.705, -0.489, 2.81], scale: 0.05, camPos: [3.5, 0.71, -1.31], camLook: [-0.16, 0.06, -0.65] },
  { t: 0.46, pos: [0.67, 1.15, -2.06], rot: [2.688, -0.471, 2.391], scale: 0.05, camPos: [2.1, 0.06, 1.91], camLook: [0.03, 0.15, -0.5] },
  { t: 0.99, pos: [0.08, 2.06, -2.19], rot: [2.67, -0.471, 2.513], scale: 0.05, camPos: [0.66, 1.12, 0.11], camLook: [0.31, 1.33, -0.28] },
  { t: 2.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  { t: 3.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  { t: 4.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  { t: 5.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  { t: 6.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  { t: 7.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  { t: 8.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  { t: 9.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  { t: 10.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
  { t: 11.0, pos: [1.1, 0.35, -1.92], rot: [2.652, -0.457, 2.726], scale: 0.05, camPos: [2.37, 0.94, 2.45], camLook: [0.35, 0.31, -0.24] },
];

function cloneRocket(k: RocketKeyframe): RocketKeyframe {
  return {
    t: k.t,
    pos: v3(k.pos),
    rot: v3(k.rot),
    scale: k.scale,
    ...(k.camPos ? { camPos: v3(k.camPos) } : {}),
    ...(k.camLook ? { camLook: v3(k.camLook) } : {}),
    ...(k.bg ? { bg: k.bg } : {}),
  };
}

let nextId = 1;
const liveTimeline: LiveRocketKeyframe[] = ROCKET_TIMELINE.map((k) => ({ id: nextId++, ...cloneRocket(k) }));
const sortTimeline = () => liveTimeline.sort((a, b) => a.t - b.t);

/** The live (tuner-editable) rocket timeline, always sorted by t. */
export function getRocketTimeline(): LiveRocketKeyframe[] {
  return liveTimeline;
}

/** The two keyframes bracketing progress `p` plus the 0..1 blend between them. */
export function rocketSegment(p: number): { a: LiveRocketKeyframe; b: LiveRocketKeyframe; f: number } {
  const tl = liveTimeline;
  if (tl.length === 1) return { a: tl[0], b: tl[0], f: 0 };
  let b = 1;
  while (b < tl.length - 1 && tl[b].t <= p) b++;
  const a = b - 1;
  const denom = tl[b].t - tl[a].t || 1;
  let f = (p - tl[a].t) / denom;
  f = f < 0 ? 0 : f > 1 ? 1 : f;
  return { a: tl[a], b: tl[b], f };
}

/** Camera baseline (matches the driver's CAM_BASE). */
const CAM_BASE: Vec3 = [0, 0.6, 6];
const ORIGIN: Vec3 = [0, 0, 0];

/**
 * Deterministic pose on the timeline at progress `p` — the exact interpolated
 * keyframe, independent of the damped on-screen rocket. Used when creating a new
 * keyframe so it lands ON the current curve (no jump, scroller on or off).
 */
export function sampleRocket(p: number): {
  pos: Vec3;
  rot: Vec3;
  scale: number;
  camPos: Vec3;
  camLook: Vec3;
} {
  const { a, b, f } = rocketSegment(p);
  const mix = (x: number, y: number) => x + (y - x) * f;
  const mix3 = (x: Vec3, y: Vec3): Vec3 => [mix(x[0], y[0]), mix(x[1], y[1]), mix(x[2], y[2])];
  return {
    pos: mix3(a.pos, b.pos),
    rot: mix3(a.rot, b.rot),
    scale: mix(a.scale, b.scale),
    camPos: mix3(a.camPos ?? CAM_BASE, b.camPos ?? CAM_BASE),
    camLook: mix3(a.camLook ?? ORIGIN, b.camLook ?? ORIGIN),
  };
}

export function getRocketKfById(id: number): LiveRocketKeyframe | undefined {
  return liveTimeline.find((k) => k.id === id);
}

/** Index of the keyframe nearest `t`, within `eps`; -1 if none. */
export function nearestRocketKf(t: number, eps = 0.04): number {
  let best = -1;
  let bestD = eps;
  liveTimeline.forEach((k) => {
    const d = Math.abs(k.t - t);
    if (d <= bestD) {
      bestD = d;
      best = k.id;
    }
  });
  return best;
}

export function updateRocketKf(id: number, patch: Partial<RocketKeyframe>): void {
  const k = getRocketKfById(id);
  if (!k) return;
  Object.assign(k, patch);
  if (patch.t !== undefined) sortTimeline();
}

/** Insert a keyframe at `t` (cloning `seed`); returns its id. */
export function addRocketKf(t: number, seed: Omit<RocketKeyframe, "t">): number {
  const id = nextId++;
  liveTimeline.push({ id, ...cloneRocket({ t, ...seed }) });
  sortTimeline();
  return id;
}

export function removeRocketKf(id: number): void {
  if (liveTimeline.length <= 1) return; // keep at least one
  const i = liveTimeline.findIndex((k) => k.id === id);
  if (i >= 0) liveTimeline.splice(i, 1);
}

/* ========================= PLANETS / SUN (per-slide) ====================== */

/** A per-slide transform for a placeholder body (planet / sun). */
export interface BodyKeyframe {
  position: Vec3;
  scale: number;
}

/** A planet: color + a base transform, with optional per-slide overrides. */
export interface PlanetDef {
  color: string;
  base: BodyKeyframe;
  overrides?: Record<number, BodyKeyframe>;
  model?: "red" | "blue";
}
export const PLANETS: PlanetDef[] = [
  { color: "#3a4f8c", base: { position: [1.91, -1.6, -1.4], scale: 1.88 }, model: "blue" },
  { color: "#7a2f3a", base: { position: [-33.73, 2.71, 48.1], scale: 1.7 }, model: "red" },
];

export const SUN_BASE: BodyKeyframe = { position: [-10, 1.7, -6.25], scale: 1 };
export const SUN_OVERRIDES: Record<number, BodyKeyframe> = {};

function seedBody(base: BodyKeyframe, overrides?: Record<number, BodyKeyframe>): BodyKeyframe[] {
  return Array.from({ length: SLIDE_COUNT }, (_, s) => {
    const k = overrides?.[s] ?? base;
    return { position: v3(k.position), scale: k.scale };
  });
}

const liveSunFlight: BodyKeyframe[] = seedBody(SUN_BASE, SUN_OVERRIDES);
const livePlanetFlight: BodyKeyframe[][] = PLANETS.map((p) => seedBody(p.base, p.overrides));

export function getSunKeyframe(i: number): BodyKeyframe {
  return liveSunFlight[clampIdx(i, liveSunFlight.length)];
}
export function setSunKeyframe(i: number, patch: Partial<BodyKeyframe>): void {
  Object.assign(liveSunFlight[clampIdx(i, liveSunFlight.length)], patch);
}

export function getPlanetKeyframe(p: number, i: number): BodyKeyframe {
  return livePlanetFlight[clampIdx(p, livePlanetFlight.length)][clampIdx(i, SLIDE_COUNT)];
}
export function setPlanetKeyframe(p: number, i: number, patch: Partial<BodyKeyframe>): void {
  Object.assign(getPlanetKeyframe(p, i), patch);
}
export function getPlanetColor(p: number): string {
  return PLANETS[clampIdx(p, PLANETS.length)].color;
}
