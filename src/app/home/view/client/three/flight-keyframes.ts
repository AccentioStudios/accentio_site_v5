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
  { pos: [0.02, -1.7, 4.39], rot: [0.384, 1.728, 0.0], scale: 0.6 },
  // S2 · planeta delante — to the right, IN FRONT of the planet (z+).
  { pos: [1.75, 0.05, 1.45], rot: [0.227, 1.745, 0.209], scale: 0.3 },
  // S3 · planeta detrás — smaller/farther.
  { pos: [-1.24, 0.75, 4.1], rot: [0.995, 2.531, -1.396], scale: 0.05 },
  // S4 · cinturón — weaving through the belt.
  { pos: [6.35, -0.25, -10.0], rot: [1.693, 3.142, 2.339], scale: 1.1 },
  // --- S5..S12: rough placeholders (refined in Etapa 3); keep length = 12 ---
  { pos: [-1.4, 0.2, 0.2], rot: [0, 0.3, -0.4], scale: 0.85 }, // S5 órbita A
  { pos: [1.4, -0.2, 0.2], rot: [0, -0.3, 0.4], scale: 0.85 }, // S6 órbita B
  { pos: [0, 0.3, 0.8], rot: [Math.PI, 0, 0], scale: 1, bg: "#3a1c0c" }, // S7 descenso (apunta abajo)
  { pos: [-2, 0.4, 0.6], rot: [0, 0, 1.2], scale: 0.7 }, // S8 paso sistema
  { pos: [-2, 0.6, 0.4], rot: [0, 0, 1.2], scale: 0.55 }, // S9 estela
  { pos: [0, 2, -3], rot: [0, 0, 0], scale: 0.001 }, // S10 oculto
  { pos: [0, 2, -3], rot: [0, 0, 0], scale: 0.001 }, // S11 oculto
  { pos: [0, -1.5, 0.6], rot: [0, 0, 0], scale: 0.9 }, // S12 aterrizaje
];

/** Placeholder 3D planet (toon sphere) anchored to a slide; fades by proximity. */
export interface PlanetDef {
  slide: number;
  position: [number, number, number];
  radius: number;
  color: string;
}

export const PLANETS: PlanetDef[] = [
  // S2 · planeta delante (azul) — sits behind the rocket's S2 position (z-).
  { slide: 1, position: [1.9, 0.1, -1.4], radius: 1.3, color: "#3a4f8c" },
  // S3 · planeta detrás (rojo) — sits in FRONT of the rocket's S3 position so it occludes.
  { slide: 2, position: [-1.7, 0.0, -0.4], radius: 1.7, color: "#7a2f3a" },
];
