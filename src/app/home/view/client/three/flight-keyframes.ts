/**
 * Flight model — PER-PROPERTY keyframe tracks (Blender dope-sheet style).
 *
 * Every animated OBJECT owns a channel; every pose channel owns TWO independent
 * property tracks (expandable as sub-lanes in the timeline, like Blender/AE):
 *
 *   - "rocket", "sun", "planet0"… → `pos` track ({ t, pos, scale } — scale
 *     rides with position) + `rot` track ({ t, rot }). Position and rotation
 *     are keyed, moved and deleted separately.
 *   - "cam" → a single Cam track ({ t, pos, look }).
 *
 * Keyframes live at slide-space `t` (float: 0 = S1's top, 1 = S2's top, …
 * 2.5 = halfway S3→S4). Each track interpolates between ITS two keyframes
 * bracketing the live scroll progress — tracks are fully independent (a
 * rotation key can happen mid-way between two position keys), but everything
 * plays back in sync with the scroll.
 *
 * The timeline's collapsed object lane is a SUMMARY row (union of its property
 * keys, grouped by t); expanding it (▶) exposes the pos / rot sub-lanes.
 *
 * Adding a NEW body later = append a `BodyDef` to `BODIES`: it gets a lane and
 * base-pose tracks automatically. Camera baseline is `[0, 0.6, 6]` looking at
 * the origin (from /debug/rocket). The consts below are the pristine source you
 * paste back into (the tuner's `copy` emits every track); the dev tuner edits
 * runtime copies so changes play back live with the scroll.
 *
 * There are TWO flights: the one of a wide screen (TRACKS + CAM_TRACK) and the one of a
 * screen taller than wide (PHONE_TRACKS + PHONE_CAM_TRACK). Everything below reads and
 * edits the one of the screen in use, so a narrow window authors the phone's.
 */

export const SLIDE_COUNT = 13;

type Vec3 = [number, number, number];
const v3 = (a: readonly number[]): Vec3 => [a[0], a[1], a[2]];

/* ================================ TYPES =================================== */

/** A full transform (composed from the pos + rot tracks). */
export interface Pose {
  pos: Vec3;
  rot: Vec3;
  scale: number;
}

export interface CamPose {
  pos: Vec3;
  look: Vec3;
}

/**
 * Interpolation of the segment LEAVING a keyframe (stored on that key):
 * - "spline": non-uniform Catmull-Rom — curved path through the keys, velocity
 *   continuous ACROSS keys (no stop-start). The default.
 * - "ease":   per-segment smoothstep — zero velocity at both keys (the old
 *   behavior; good for a deliberate settle).
 * - "linear": straight line, constant speed (hard cut feel).
 * - "bezier": spline path with CUSTOM timing — `bez` is a CSS-style
 *   cubic-bezier (x1,y1,x2,y2) re-parameterizing the segment's time.
 */
export type Interp = "spline" | "ease" | "linear" | "bezier";
export type Bez = [number, number, number, number];
export const DEFAULT_INTERP: Interp = "spline";
export const DEFAULT_BEZ: Bez = [0.33, 0, 0.67, 1];

interface KfInterp {
  interp?: Interp;
  bez?: Bez;
}

/** Position keyframe — scale rides with position (one spatial-extent track). */
export interface PosKf extends KfInterp {
  id: number;
  t: number;
  pos: Vec3;
  scale: number;
}

export interface RotKf extends KfInterp {
  id: number;
  t: number;
  rot: Vec3;
}

export interface CamKf extends CamPose, KfInterp {
  id: number;
  t: number;
}

export type PosKfSeed = Omit<PosKf, "id">;
export type RotKfSeed = Omit<RotKf, "id">;
export type CamKfSeed = Omit<CamKf, "id">;

/** Which track a keyframe/selection lives on. */
export type Prop = "pos" | "rot" | "cam";

export const ROCKET_CH = "rocket";
export const CAM_CH = "cam";

/** A keyframed body: stable id (= its channel id) + how to render it + the
 * pose that seeds its tracks when none exist yet. */
export interface BodyDef {
  id: string;
  /** Procedural planet model; plain toon sphere when omitted. */
  model?: "red" | "blue";
  color: string;
  base: Pose;
}

/* ============================== BODY REGISTRY ============================= */

export const SUN_ID = "sun";

/** The sun is keyframed like any body but rendered by its own component
 * (<Sun/> — shader variants + the scene's key light). */
export const SUN_DEF: BodyDef = {
  id: SUN_ID,
  color: "#ffb43c",
  base: { pos: [-10, 1.7, -6.25], rot: [0, 0, 0], scale: 1 },
};

/** Bodies rendered by <PlanetField/> (planets today; asteroids/rocks tomorrow —
 * append here and the body gets a lane, tracks, and becomes editable). */
export const BODIES: BodyDef[] = [
  { id: "planet0", model: "blue", color: "#3a4f8c", base: { pos: [1.91, -1.6, -1.4], rot: [0, 0, 0], scale: 1.88 } },
  { id: "planet1", model: "red", color: "#7a2f3a", base: { pos: [-33.73, 2.71, 48.1], rot: [0, 0, 0], scale: 1.7 } },
];

const ALL_BODY_DEFS = (): BodyDef[] => [SUN_DEF, ...BODIES];

export function getBodyDef(id: string): BodyDef | undefined {
  return ALL_BODY_DEFS().find((d) => d.id === id);
}

/** Numeric tune-target → pose channel (-1 = rocket, -2 = sun, >= 0 = BODIES
 * index); null for nulls (-3). */
export function channelForTarget(target: number): string | null {
  if (target === -1) return ROCKET_CH;
  if (target === -2) return SUN_ID;
  if (target >= 0 && target < BODIES.length) return BODIES[target].id;
  return null;
}

/** Timeline lane order: rocket, cam, then every body. */
export interface ChannelInfo {
  id: string;
  label: string;
  kind: "pose" | "cam";
}
export function listChannels(): ChannelInfo[] {
  return [
    { id: ROCKET_CH, label: "cohete", kind: "pose" },
    { id: CAM_CH, label: "cámara", kind: "cam" },
    ...ALL_BODY_DEFS().map((d) => ({ id: d.id, label: d.id, kind: "pose" as const })),
  ];
}

/* ============================ PRISTINE TRACKS ============================= */

export type Tracks = Record<string, { pos: PosKfSeed[]; rot: RotKfSeed[] }>;

/** Pose channels' pristine property tracks (authored in the dev tuner —
 * `copy` emits this literal; paste it back here to persist a session). Tracks
 * are independent: rocket rot has keys pos doesn't (and vice versa). */
export const TRACKS: Tracks = {
  rocket: {
    pos: [
      { t: 0, pos: [1.07, 0.35, -1.91], scale: 0.05 },
      { t: 0.15, pos: [1.07, 0.46, -1.95], scale: 0.05 },
      { t: 0.72, pos: [0.87, 0.76, -1.99], scale: 0.05 },
      { t: 1.062, pos: [0.42, 1.47, -2.08], scale: 0.05 },
      { t: 1.2989, pos: [-0.73, 1.59, -2.76], scale: 0.05 },
      { t: 2.0002, pos: [-10.65, 2.56, -8.52], scale: 0.05 },
      { t: 2.8085, pos: [-11.74, 2.94, -6.61], scale: 0.05 },
      { t: 3.0045, pos: [-12.29, 2.96, -5.70], scale: 0.05 },
      { t: 3.283, pos: [-13.03, 3.35, -3.85], scale: 0.05 },
      { t: 3.95, pos: [-17.01, 4.24, 3.19], scale: 0.05 },
      { t: 4.5, pos: [-20.40, 5.09, 9.45], scale: 0.05 },
      { t: 5, pos: [-23.60, 5.88, 15.36], scale: 0.05 },
      { t: 5.5, pos: [-26.84, 6.68, 21.41], scale: 0.05 },
      { t: 6.5, pos: [-33.24, 8.18, 33.63], scale: 0.05 },
      { t: 7.32, pos: [-38.12, 9.22, 43.42], scale: 0.05 },
      { t: 7.5, pos: [-37.07, 7.97, 45.72], scale: 0.05 },
      { t: 7.66, pos: [-36.71, 7.00, 45.99], scale: 0.05 },
      { t: 7.74, pos: [-36.42, 6.55, 46.51], scale: 0.05 },
      { t: 7.93, pos: [-34.08, 5.46, 48.97], scale: 0.05 },
      { t: 8.45, pos: [-33.73, 4.92, 49.15], scale: 0.05 },
      { t: 9.18, pos: [-33.15, 4.03, 49.44], scale: 0.05 },
      { t: 9.35, pos: [-32.83, 2.25, 45.82], scale: 0.05 },
      { t: 9.84, pos: [-34.67, 4.22, 46.89], scale: 0.05 },
      { t: 10.02, pos: [-35.06, 4.64, 47.12], scale: 0.05 },
      { t: 10.38, pos: [-35.06, 4.68, 47.16], scale: 0.05 },
      { t: 11.61, pos: [-35.07, 4.70, 47.18], scale: 0.05 },
      { t: 12, pos: [-34.80, 4.18, 47.33], scale: 0.05 },
    ],
    rot: [
      { t: 0, rot: [2.758, -0.506, 2.880] },
      { t: 0.15, rot: [2.705, -0.489, 2.810] },
      { t: 0.72, rot: [2.692, -0.476, 2.498] },
      { t: 1.062, rot: [2.688, -0.471, 2.391] },
      { t: 1.2989, rot: [2.604, -0.014, 2.281] },
      { t: 1.5795, rot: [2.568, -0.306, 2.077] },
      { t: 2.0002, rot: [1.454, -0.481, 1.550] },
      { t: 2.58, rot: [2.426, -0.716, 1.518] },
      { t: 2.8085, rot: [2.234, -0.925, 0.925] },
      { t: 3.0045, rot: [2.046, -0.966, 0.794] },
      { t: 3.283, rot: [1.778, -1.024, 0.607] },
      { t: 3.95, rot: [2.030, -0.842, 0.479] },
      { t: 6.87, rot: [1.875, -0.398, -0.525] },
      { t: 6.99, rot: [1.564, -0.273, -0.480] },
      { t: 7.32, rot: [1.509, -0.988, -0.713] },
      { t: 7.5, rot: [1.148, -1.051, -0.753] },
      { t: 7.66, rot: [0.640, -0.684, -1.286] },
      { t: 7.74, rot: [1.080, -0.654, -1.396] },
      { t: 7.93, rot: [-0.133, -0.488, -1.993] },
      { t: 8.45, rot: [0.376, -0.629, -1.809] },
      { t: 9.18, rot: [1.155, -0.471, -1.582] },
      { t: 9.35, rot: [1.155, -0.471, 1.358] },
      { t: 9.84, rot: [0.884, -0.560, 0.371] },
      { t: 10.02, rot: [0.457, -0.972, 0.378] },
      { t: 10.38, rot: [0.596, -0.823, 0.597] },
      { t: 11.61, rot: [0.480, -0.945, 0.815] },
      { t: 12, rot: [-0.786, 0.395, 0.655] },
    ],
  },
  sun: {
    pos: [{ t: 0, pos: [-10.00, 1.70, -6.25], scale: 1.00 }],
    rot: [{ t: 0, rot: [0.000, 0.000, 0.000] }],
  },
  planet0: {
    pos: [{ t: 0, pos: [1.91, -1.60, -1.40], scale: 1.88 }],
    rot: [{ t: 0, rot: [0.000, 0.000, 0.000] }],
  },
  planet1: {
    pos: [{ t: 0, pos: [-33.73, 2.71, 48.10], scale: 1.70 }],
    rot: [{ t: 0, rot: [0.000, 0.000, 0.000] }],
  },
};

export const CAM_TRACK: CamKfSeed[] = [
  { t: 0, pos: [3.71, 0.67, -1.99], look: [-0.25, 0.01, -0.73] },
  { t: 0.15, pos: [3.50, 0.71, -1.31], look: [-0.16, 0.06, -0.65] },
  { t: 1.0533, pos: [2.80, 0.54, 3.42], look: [0.04, 0.35, 0.30] },
  { t: 1.3076, pos: [0.71, 1.29, 0.83], look: [-2.09, 0.92, -1.88] },
  { t: 1.9998, pos: [-10.89, 2.97, -9.67], look: [-10.95, 2.37, -8.30] },
  { t: 2.426, pos: [-12.68, 3.98, -9.82], look: [-11.96, 2.69, -8.33] },
  { t: 2.8085, pos: [-12.88, 4.24, -7.44], look: [-10.54, 1.49, -5.74] },
  { t: 3.283, pos: [-14.66, 4.28, -4.31], look: [-13.37, 3.06, -3.91] },
  { t: 3.9495, pos: [-17.53, 5.21, 4.84], look: [-17.01, 4.27, 3.17] },
  { t: 4.5809, pos: [-20.99, 6.76, 10.75], look: [-20.94, 5.20, 10.44] },
  { t: 4.8685, pos: [-22.77, 7.39, 14.05], look: [-22.76, 5.66, 13.89] },
  { t: 5.1912, pos: [-24.77, 8.02, 17.92], look: [-24.77, 6.18, 17.72] },
  { t: 5.5069, pos: [-26.88, 8.55, 21.68], look: [-26.89, 6.68, 21.63] },
  { t: 5.7735, pos: [-28.61, 9.06, 24.90], look: [-28.63, 7.10, 24.79] },
  { t: 6.2576, pos: [-31.60, 9.35, 31.05], look: [-31.70, 7.81, 30.77] },
  { t: 6.3769, pos: [-32.39, 9.60, 32.34], look: [-32.46, 8.00, 32.19] },
  { t: 6.5663, pos: [-33.28, 9.56, 35.11], look: [-33.61, 8.23, 34.51] },
  { t: 6.8329, pos: [-36.79, 10.57, 37.99], look: [-35.89, 8.34, 38.61] },
  { t: 7.14, pos: [-39.95, 11.33, 41.26], look: [-38.12, 8.65, 43.00] },
  { t: 7.6676, pos: [-37.29, 8.73, 46.81], look: [-36.46, 6.87, 46.77] },
  { t: 7.93, pos: [-33.27, 6.42, 49.70], look: [-34.49, 4.38, 48.11] },
  { t: 9.18, pos: [-33.27, 6.42, 49.70], look: [-34.49, 4.38, 48.11] },
  { t: 9.35, pos: [-33.27, 6.42, 49.70], look: [-34.49, 4.38, 48.11] },
  { t: 9.65, pos: [-33.27, 6.42, 49.70], look: [-34.49, 4.38, 48.11] },
  { t: 11.92, pos: [-33.88, 6.46, 50.09], look: [-35.37, 3.81, 47.99] },
];

/** The same flight for a screen taller than wide: a phone, or a tablet held upright. The bodies
 * stay where they are. The camera and the rocket have keys of their own, so that each shot fits
 * the narrow screen and leaves its text clear. From 3.95 to 5.51 both flights are one, because
 * S5 and S6 draw around the rocket. It lands a little before the end, while the form is still
 * below the smoke. */
export const PHONE_TRACKS: Tracks = {
  ...TRACKS,
  rocket: {
    pos: [
      { t: 0, pos: [1.115, 0.386, -1.732], scale: 0.05 },
      { t: 0.1, pos: [1.136, 0.441, -1.775], scale: 0.05 },
      { t: 0.25, pos: [0.143, 1.189, -1.766], scale: 0.05 },
      { t: 0.5, pos: [0.067, 2.306, -2.375], scale: 0.05 },
      { t: 0.75, pos: [0.950, 1.898, -1.391], scale: 0.05 },
      { t: 1, pos: [0.965, 1.403, -0.070], scale: 0.05 },
      { t: 1.25, pos: [-5.181, 5.475, -3.635], scale: 0.05 },
      { t: 1.45, pos: [-8.770, 5.731, -3.440], scale: 0.05 },
      { t: 1.7, pos: [-8.197, 2.873, -5.024], scale: 0.05 },
      { t: 1.96, pos: [-10.362, 2.770, -9.226], scale: 0.05 },
      { t: 2.2, pos: [-11.904, 4.403, -8.102], scale: 0.05 },
      { t: 2.4, pos: [-14.055, 3.591, -8.105], scale: 0.05 },
      { t: 2.6, pos: [-12.394, 1.446, -11.046], scale: 0.05 },
      { t: 2.75, pos: [-11.858, 2.744, -10.672], scale: 0.05 },
      { t: 3.01, pos: [-13.721, 2.997, -8.509], scale: 0.05 },
      { t: 3.12, pos: [-13.651, 2.516, -6.379], scale: 0.05 },
      { t: 3.25, pos: [-13.538, 1.711, -3.144], scale: 0.05 },
      { t: 3.42, pos: [-14.300, 0.816, -1.599], scale: 0.05 },
      { t: 3.6, pos: [-14.589, 2.007, -0.657], scale: 0.05 },
      { t: 3.85, pos: [-16.415, 4.089, 2.090], scale: 0.05 },
      { t: 3.95, pos: [-17.011, 4.238, 3.192], scale: 0.05 },
      { t: 4.45, pos: [-20.086, 5.007, 8.866], scale: 0.05 },
      { t: 4.95, pos: [-23.273, 5.800, 14.762], scale: 0.05 },
      { t: 5.4, pos: [-26.190, 6.518, 20.196], scale: 0.05 },
      { t: 5.51, pos: [-26.904, 6.692, 21.536], scale: 0.05 },
      { t: 5.56, pos: [-27.229, 6.770, 22.146], scale: 0.05 },
      { t: 5.72, pos: [-28.392, 6.816, 22.937], scale: 0.05 },
      { t: 5.9, pos: [-28.478, 5.117, 24.473], scale: 0.05 },
      { t: 6.05, pos: [-30.026, 4.404, 27.000], scale: 0.05 },
      { t: 6.1, pos: [-29.429, 4.499, 28.129], scale: 0.05 },
      { t: 6.17, pos: [-31.331, 4.587, 29.141], scale: 0.05 },
      { t: 6.24, pos: [-32.719, 4.137, 29.882], scale: 0.05 },
      { t: 6.29, pos: [-32.922, 4.157, 30.705], scale: 0.05 },
      { t: 6.33, pos: [-33.310, 4.676, 32.510], scale: 0.05 },
      { t: 6.4, pos: [-32.780, 4.848, 32.070], scale: 0.05 },
      { t: 6.47, pos: [-33.154, 4.889, 31.235], scale: 0.05 },
      { t: 6.52, pos: [-33.547, 5.116, 31.577], scale: 0.05 },
      { t: 6.57, pos: [-33.004, 5.627, 32.703], scale: 0.05 },
      { t: 6.61, pos: [-33.293, 5.763, 36.380], scale: 0.05 },
      { t: 6.65, pos: [-36.176, 7.315, 37.664], scale: 0.05 },
      { t: 6.74, pos: [-37.028, 10.232, 38.882], scale: 0.05 },
      { t: 6.9, pos: [-36.412, 12.314, 44.520], scale: 0.05 },
      { t: 7, pos: [-35.506, 10.539, 47.237], scale: 0.05 },
      { t: 7.25, pos: [-35.157, 8.029, 48.831], scale: 0.05 },
      { t: 7.8, pos: [-37.209, 4.549, 47.361], scale: 0.05 },
      { t: 8.6, pos: [-34.335, 4.352, 49.440], scale: 0.05 },
      { t: 8.75, pos: [-34.042, 4.771, 48.598], scale: 0.05 },
      { t: 8.9, pos: [-33.671, 5.179, 47.695], scale: 0.05 },
      { t: 9.35, pos: [-33.413, 3.174, 45.065], scale: 0.05 },
      { t: 9.8, pos: [-34.737, 2.978, 45.143], scale: 0.05 },
      { t: 10, pos: [-36.179, 2.931, 44.131], scale: 0.05 },
      { t: 11, pos: [-36.585, 2.430, 43.487], scale: 0.05 },
      { t: 11.88, pos: [-34.787, 4.253, 47.436], scale: 0.05 },
    ],
    rot: [
      { t: 0, rot: [2.800, -0.417, 2.728] },
      { t: 0.1, rot: [2.849, -0.289, 2.768] },
      { t: 1, rot: [-2.957, 0.173, 2.438] },
      { t: 1.7, rot: [2.094, -0.318, 3.134] },
      { t: 1.96, rot: [1.416, -0.442, 1.368] },
      { t: 2.75, rot: [2.195, -0.851, 1.124] },
      { t: 3.01, rot: [2.258, -0.972, 0.951] },
      { t: 3.3, rot: [2.565, -0.278, 0.734] },
      { t: 3.85, rot: [2.048, -0.854, 0.523] },
      { t: 5.56, rot: [1.870, -0.611, -0.125] },
      { t: 5.92, rot: [1.869, -0.346, 0.104] },
      { t: 6.05, rot: [1.685, -0.459, -0.038] },
      { t: 6.11, rot: [2.107, -0.239, 1.143] },
      { t: 6.19, rot: [2.276, -0.127, 1.471] },
      { t: 6.27, rot: [1.419, -0.657, -0.549] },
      { t: 6.34, rot: [0.964, 0.102, -1.750] },
      { t: 6.42, rot: [1.371, 0.251, -2.307] },
      { t: 6.5, rot: [1.677, -0.463, -0.860] },
      { t: 6.57, rot: [1.230, -0.088, -1.794] },
      { t: 6.65, rot: [0.835, 0.785, -2.056] },
      { t: 6.74, rot: [1.067, -0.692, -0.511] },
      { t: 7, rot: [0.168, -0.622, -0.779] },
      { t: 7.25, rot: [0.792, -0.728, -0.215] },
      { t: 8.6, rot: [1.647, 0.588, -2.559] },
      { t: 8.9, rot: [1.624, 0.592, -2.546] },
      { t: 9.5, rot: [-2.593, 0.358, 2.023] },
      { t: 10, rot: [3.127, 0.718, 2.346] },
      { t: 11, rot: [-3.039, 0.676, 2.254] },
      { t: 11.88, rot: [-3.044, 0.655, 2.406] },
    ],
  },
};

export const PHONE_CAM_TRACK: CamKfSeed[] = [
  { t: 0, pos: [4.72, 1.42, -2.29], look: [0.76, 0.76, -1.03] },
  { t: 0.5, pos: [5.73, 1.80, 0.28], look: [2.48, 1.35, -0.73] },
  { t: 1, pos: [5.72, 1.24, 4.80], look: [2.61, 0.62, 2.09] },
  { t: 1.26, pos: [-0.93, 2.84, 1.69], look: [-3.73, 2.47, -1.02] },
  { t: 1.5, pos: [-2.38, 3.15, -1.04], look: [-4.37, 2.77, -2.40] },
  { t: 1.75, pos: [-1.92, 4.20, -8.19], look: [-2.89, 3.81, -7.96] },
  { t: 1.96, pos: [-10.15, 3.83, -14.66], look: [-10.12, 3.14, -13.24] },
  { t: 2.25, pos: [-12.62, 6.10, -12.89], look: [-11.57, 4.04, -10.16] },
  { t: 2.58, pos: [-13.05, 6.27, -11.86], look: [-11.25, 2.67, -8.21] },
  { t: 3.01, pos: [-15.28, 5.59, -9.64], look: [-12.94, 2.84, -7.94] },
  { t: 3.283, pos: [-14.66, 4.28, -4.31], look: [-13.37, 3.06, -3.91] },
  { t: 3.9495, pos: [-17.53, 5.21, 4.84], look: [-17.01, 4.27, 3.17] },
  { t: 4.5809, pos: [-20.99, 6.76, 10.75], look: [-20.94, 5.20, 10.44] },
  { t: 4.8685, pos: [-22.77, 7.39, 14.05], look: [-22.76, 5.66, 13.89] },
  { t: 5.1912, pos: [-24.77, 8.02, 17.92], look: [-24.77, 6.18, 17.72] },
  { t: 5.5069, pos: [-26.88, 8.55, 21.68], look: [-26.89, 6.68, 21.63] },
  { t: 5.7735, pos: [-28.61, 9.06, 24.90], look: [-28.63, 7.10, 24.79] },
  { t: 6.2576, pos: [-31.60, 9.35, 31.05], look: [-31.70, 7.81, 30.77] },
  { t: 6.3769, pos: [-32.39, 9.60, 32.34], look: [-32.46, 8.00, 32.19] },
  { t: 6.5663, pos: [-33.28, 9.56, 35.11], look: [-33.61, 8.23, 34.51] },
  { t: 6.8329, pos: [-40.00, 15.05, 40.32], look: [-39.10, 12.82, 40.94] },
  { t: 7, pos: [-39.40, 14.85, 41.92], look: [-37.84, 12.26, 43.34] },
  { t: 7.3, pos: [-38.57, 10.71, 43.55], look: [-36.84, 8.22, 44.98] },
  { t: 7.6676, pos: [-37.29, 8.73, 46.81], look: [-36.46, 6.87, 46.77] },
  { t: 7.93, pos: [-33.27, 6.42, 49.70], look: [-34.49, 4.38, 48.11] },
  { t: 9.18, pos: [-33.27, 6.42, 49.70], look: [-34.49, 4.38, 48.11] },
  { t: 9.35, pos: [-33.27, 6.42, 49.70], look: [-34.49, 4.38, 48.11] },
  { t: 9.65, pos: [-33.27, 6.42, 49.70], look: [-34.49, 4.38, 48.11] },
  { t: 11, pos: [-33.55, 6.18, 49.68], look: [-34.93, 3.78, 47.80] },
  { t: 12, pos: [-32.67, 7.22, 51.83], look: [-34.12, 4.51, 49.78] },
  { t: 12.25, pos: [-32.76, 7.94, 52.39], look: [-34.21, 5.23, 50.34] },
];

/* ============================== LIVE TRACKS =============================== */

/** The runtime copy of a flight: what the scroll plays and the tuner edits. */
export interface Flight {
  pos: Record<string, PosKf[]>;
  rot: Record<string, RotKf[]>;
  cam: CamKf[];
}

let nextId = 1;
const byT = (a: { t: number }, b: { t: number }) => a.t - b.t;

const interpOf = (k: KfInterp): KfInterp => ({
  ...(k.interp ? { interp: k.interp } : {}),
  ...(k.bez ? { bez: [...k.bez] as Bez } : {}),
});

function seedChannel(flight: Flight, tracks: Tracks, ch: string): void {
  const seed = tracks[ch];
  const base = getBodyDef(ch)?.base;
  const posSeed: PosKfSeed[] = seed?.pos ?? (base ? [{ t: 0, pos: base.pos, scale: base.scale }] : []);
  const rotSeed: RotKfSeed[] = seed?.rot ?? (base ? [{ t: 0, rot: base.rot }] : []);
  flight.pos[ch] = posSeed.map((k) => ({ id: nextId++, t: k.t, pos: v3(k.pos), scale: k.scale, ...interpOf(k) }));
  flight.rot[ch] = rotSeed.map((k) => ({ id: nextId++, t: k.t, rot: v3(k.rot), ...interpOf(k) }));
}

function seedFlight(tracks: Tracks, camTrack: CamKfSeed[]): Flight {
  const flight: Flight = {
    pos: {},
    rot: {},
    cam: camTrack.map((k) => ({ id: nextId++, t: k.t, pos: v3(k.pos), look: v3(k.look), ...interpOf(k) })),
  };
  if (flight.cam.length === 0) flight.cam = [{ id: nextId++, t: 0, pos: [0, 0.6, 6], look: [0, 0, 0] }];
  seedChannel(flight, tracks, ROCKET_CH);
  for (const def of ALL_BODY_DEFS()) seedChannel(flight, tracks, def.id);
  return flight;
}

export const wideFlight = seedFlight(TRACKS, CAM_TRACK);
export const phoneFlight = seedFlight(PHONE_TRACKS, PHONE_CAM_TRACK);

const tallerThanWide = typeof window === "undefined" ? null : window.matchMedia("(max-aspect-ratio: 1/1)");

/** The flight of the screen in use. It asks on every call, so turning a tablet changes it. */
const live = (): Flight => (tallerThanWide?.matches ? phoneFlight : wideFlight);

/** A body registered after module init (future dynamic registries) gets base
 * tracks on first access. */
function ensureChannel(ch: string): boolean {
  if (live().pos[ch]) return true;
  if (!getBodyDef(ch)) return false;
  seedChannel(live(), {}, ch);
  return true;
}

export function isCamChannel(ch: string): boolean {
  return ch === CAM_CH;
}

/* ------------------------------ track reads ------------------------------ */

export function getPosTrack(ch: string): PosKf[] {
  return ensureChannel(ch) ? live().pos[ch] : [];
}

export function getRotTrack(ch: string): RotKf[] {
  return ensureChannel(ch) ? live().rot[ch] : [];
}

export function getCamTrack(): CamKf[] {
  return live().cam;
}

export function getPosKf(ch: string, id: number): PosKf | undefined {
  return getPosTrack(ch).find((k) => k.id === id);
}

export function getRotKf(ch: string, id: number): RotKf | undefined {
  return getRotTrack(ch).find((k) => k.id === id);
}

export function getCamKf(id: number): CamKf | undefined {
  return live().cam.find((k) => k.id === id);
}

function trackOf(ch: string, prop: Prop): ({ id: number; t: number } & KfInterp)[] {
  if (prop === "cam") return live().cam;
  return prop === "pos" ? getPosTrack(ch) : getRotTrack(ch);
}

/** Uniform marker list for one property lane (interp resolved for the UI). */
export function getPropKfs(ch: string, prop: Prop): { id: number; t: number; interp: Interp }[] {
  return trackOf(ch, prop).map((k) => ({ id: k.id, t: k.t, interp: k.interp ?? DEFAULT_INTERP }));
}

/** Group key-times for a keyframe group (summary row / whole-pose adds). */
const GROUP_EPS = 1e-3;

/** Summary markers for a pose channel's collapsed lane: the UNION of its pos +
 * rot key times, grouped (ids -1 when that prop has no key at the time). */
export function getSummaryKfs(ch: string): { t: number; posId: number; rotId: number }[] {
  const out: { t: number; posId: number; rotId: number }[] = [];
  for (const k of getPosTrack(ch)) out.push({ t: k.t, posId: k.id, rotId: -1 });
  for (const k of getRotTrack(ch)) {
    const g = out.find((x) => Math.abs(x.t - k.t) < GROUP_EPS);
    if (g) g.rotId = k.id;
    else out.push({ t: k.t, posId: -1, rotId: k.id });
  }
  return out.sort(byT);
}

/** A keyframe's interpolation (resolved), for the ctx menu / graph editor. */
export function getKfInterp(ch: string, prop: Prop, id: number): { interp: Interp; bez: Bez } {
  const k = trackOf(ch, prop).find((x) => x.id === id);
  return { interp: k?.interp ?? DEFAULT_INTERP, bez: k?.bez ?? DEFAULT_BEZ };
}

/** Set the interpolation of the segment LEAVING a keyframe. */
export function setKfInterp(ch: string, prop: Prop, id: number, interp: Interp, bez?: Bez): void {
  const k = trackOf(ch, prop).find((x) => x.id === id);
  if (!k) return;
  k.interp = interp;
  if (interp === "bezier") k.bez = bez ?? k.bez ?? ([...DEFAULT_BEZ] as Bez);
}

/** Id of the property track's keyframe nearest `t`, within `eps`; -1 if none. */
export function nearestPropKf(ch: string, prop: Prop, t: number, eps = 0.04): number {
  let best = -1;
  let bestD = eps;
  trackOf(ch, prop).forEach((k) => {
    const d = Math.abs(k.t - t);
    if (d <= bestD) {
      bestD = d;
      best = k.id;
    }
  });
  return best;
}

/* ------------------------------ track writes ----------------------------- */

export function updatePosKf(ch: string, id: number, patch: Partial<PosKfSeed>): void {
  const k = getPosKf(ch, id);
  if (!k) return;
  Object.assign(k, patch);
  if (patch.t !== undefined) live().pos[ch].sort(byT);
}

export function updateRotKf(ch: string, id: number, patch: Partial<RotKfSeed>): void {
  const k = getRotKf(ch, id);
  if (!k) return;
  Object.assign(k, patch);
  if (patch.t !== undefined) live().rot[ch].sort(byT);
}

export function updateCamKf(id: number, patch: Partial<CamKfSeed>): void {
  const k = getCamKf(id);
  if (!k) return;
  Object.assign(k, patch);
  if (patch.t !== undefined) live().cam.sort(byT);
}

/** Two keys closer than this on one track render as ONE diamond and make the
 * earlier key unreachable in playback — never let a drag land inside it. */
const MIN_SEP = 2e-3;

/** Move a keyframe in TIME (timeline lane drag), whatever its track. */
export function movePropKf(ch: string, prop: Prop, id: number, t: number): void {
  const max = SLIDE_COUNT - 1;
  t = t < 0 ? 0 : t > max ? max : t;
  for (const k of trackOf(ch, prop)) {
    if (k.id !== id && Math.abs(k.t - t) < MIN_SEP) t = k.t + (t >= k.t ? MIN_SEP : -MIN_SEP);
  }
  if (prop === "pos") updatePosKf(ch, id, { t });
  else if (prop === "rot") updateRotKf(ch, id, { t });
  else updateCamKf(id, { t });
}

/** Insert a POS keyframe at `t` sampled ON the current curve (no jump). */
export function addPosKf(ch: string, t: number): number {
  if (!ensureChannel(ch)) return -1;
  const v = samplePos(ch, t);
  const id = nextId++;
  live().pos[ch].push({ id, t, pos: v.pos, scale: v.scale });
  live().pos[ch].sort(byT);
  return id;
}

/** Insert a ROT keyframe at `t` sampled ON the current curve (no jump). */
export function addRotKf(ch: string, t: number): number {
  if (!ensureChannel(ch)) return -1;
  const rot = sampleRot(ch, t);
  const id = nextId++;
  live().rot[ch].push({ id, t, rot });
  live().rot[ch].sort(byT);
  return id;
}

export function addCamKf(t: number): number {
  const v = sampleCam(t);
  return addCamKfWith(t, v);
}

/** Insert a cam keyframe at `t` with an EXPLICIT shot (freecam auto-key: the
 * live camera pose, NOT the interpolated curve — sampling would move the
 * camera away from where the user free-roamed it). */
export function addCamKfWith(t: number, v: CamPose): number {
  const id = nextId++;
  live().cam.push({ id, t, pos: v3(v.pos), look: v3(v.look) });
  live().cam.sort(byT);
  return id;
}

/** Whole-pose key (the ＋ button on an object channel): key BOTH properties at
 * `t`, reusing a property's existing key when one already sits there (never
 * stacks duplicates). A newly created key lands ON the reused key's exact t so
 * the pair groups into ONE summary diamond. Returns both ids. */
export function addPoseKfs(ch: string, t: number): { posId: number; rotId: number } {
  const nearPos = nearestPropKf(ch, "pos", t);
  const nearRot = nearestPropKf(ch, "rot", t);
  const tt =
    nearPos >= 0 ? getPosKf(ch, nearPos)!.t : nearRot >= 0 ? getRotKf(ch, nearRot)!.t : t;
  // both props reused but at slightly different t's (reuse radius 0.04 is wider
  // than the summary grouping eps) → align rot to pos so they group as ONE
  if (nearPos >= 0 && nearRot >= 0) {
    const tr = getRotKf(ch, nearRot)!.t;
    if (Math.abs(tt - tr) > 1e-3) updateRotKf(ch, nearRot, { t: tt });
  }
  return {
    posId: nearPos >= 0 ? nearPos : addPosKf(ch, tt),
    rotId: nearRot >= 0 ? nearRot : addRotKf(ch, tt),
  };
}

/** Remove a keyframe (each track keeps at least one key). Returns success. */
export function removePropKf(ch: string, prop: Prop, id: number): boolean {
  const track = trackOf(ch, prop);
  if (track.length <= 1) return false;
  const i = track.findIndex((k) => k.id === id);
  if (i < 0) return false;
  track.splice(i, 1);
  return true;
}

/* ============================== INTERPOLATION ============================= */

/**
 * Per-segment ease (smoothstep). ease(0)=0 / ease(1)=1 → keyframe points stay
 * EXACT (the scroller-toggle / authoring guards rely on that; the hermite and
 * bezier paths below preserve the same endpoint exactness).
 */
export function easeSegment(f: number): number {
  return f * f * (3 - 2 * f);
}

/** y(f) of a CSS-style cubic-bezier easing (bisection on x — dev-tool cheap). */
export function cubicBezierY(bez: Bez, f: number): number {
  if (f <= 0) return 0;
  if (f >= 1) return 1;
  const [x1, y1, x2, y2] = bez;
  const xAt = (u: number) => 3 * u * (1 - u) * (1 - u) * x1 + 3 * u * u * (1 - u) * x2 + u * u * u;
  let lo = 0;
  let hi = 1;
  let u = f;
  for (let i = 0; i < 24; i++) {
    const x = xAt(u);
    if (Math.abs(x - f) < 1e-4) break;
    if (x < f) lo = u;
    else hi = u;
    u = (lo + hi) / 2;
  }
  return 3 * u * (1 - u) * (1 - u) * y1 + 3 * u * u * (1 - u) * y2 + u * u * u;
}

/** Segment around `p` with NEIGHBOR keys (endpoints duplicated) + raw 0..1 f. */
function segmentOf<K extends { t: number }>(
  track: K[],
  p: number,
): { prev: K; a: K; b: K; next: K; f: number } | null {
  if (track.length === 0) return null;
  if (track.length === 1) return { prev: track[0], a: track[0], b: track[0], next: track[0], f: 0 };
  let bi = 1;
  while (bi < track.length - 1 && track[bi].t <= p) bi++;
  const ai = bi - 1;
  const denom = track[bi].t - track[ai].t || 1;
  let f = (p - track[ai].t) / denom;
  f = f < 0 ? 0 : f > 1 ? 1 : f;
  return { prev: track[ai - 1] ?? track[ai], a: track[ai], b: track[bi], next: track[bi + 1] ?? track[bi], f };
}

/**
 * Cubic Hermite with NON-UNIFORM Catmull-Rom tangents (finite differences over
 * the real key times, scaled to this segment's Δt) — curved path through the
 * keys, C1 across them. With duplicated endpoints the tangent degrades to the
 * one-sided difference. h(0)=vA / h(1)=vB exactly.
 */
function hermite(
  vPrev: number,
  vA: number,
  vB: number,
  vNext: number,
  tPrev: number,
  tA: number,
  tB: number,
  tNext: number,
  f: number,
): number {
  const dt = tB - tA || 1;
  const mA = ((vB - vPrev) / (tB - tPrev || 1)) * dt;
  const mB = ((vNext - vA) / (tNext - tA || 1)) * dt;
  const f2 = f * f;
  const f3 = f2 * f;
  return (
    (2 * f3 - 3 * f2 + 1) * vA + (f3 - 2 * f2 + f) * mA + (-2 * f3 + 3 * f2) * vB + (f3 - f2) * mB
  );
}

/** The segment's TIMING fraction per its interp (spline keeps raw f — the
 * hermite basis provides the smoothing; bezier warps it). */
function timing(interp: Interp, bez: Bez | undefined, f: number): number {
  if (interp === "ease") return easeSegment(f);
  if (interp === "bezier") return cubicBezierY(bez ?? DEFAULT_BEZ, f);
  return f; // spline + linear
}

/** One scalar through the segment, honoring its interp. */
function evalScalar<K extends { t: number } & KfInterp>(
  seg: { prev: K; a: K; b: K; next: K; f: number },
  get: (k: K) => number,
): number {
  const interp = seg.a.interp ?? DEFAULT_INTERP;
  const f = timing(interp, seg.a.bez, seg.f);
  const vA = get(seg.a);
  const vB = get(seg.b);
  if (interp === "linear" || interp === "ease") return vA + (vB - vA) * f;
  // spline / bezier: curved (hermite) path, bezier's f already time-warped
  return hermite(get(seg.prev), vA, vB, get(seg.next), seg.prev.t, seg.a.t, seg.b.t, seg.next.t, f);
}

/* ------- frame-loop evaluators (module-level scratch: the returned object is
   only valid until the NEXT call — copy what you keep) ------- */

const outPos: { pos: Vec3; scale: number } = { pos: [0, 0, 0], scale: 1 };
const outRotSeg: { a: Vec3; b: Vec3; f: number } = { a: [0, 0, 0], b: [0, 0, 0], f: 0 };
const outCam: { pos: Vec3; look: Vec3 } = { pos: [0, 0, 0], look: [0, 0, 0] };

/** Position+scale of a pose channel at `p` (scratch-backed; null = no track). */
export function evalPos(ch: string, p: number): { pos: Vec3; scale: number } | null {
  const seg = segmentOf(getPosTrack(ch), p);
  if (!seg) return null;
  outPos.pos[0] = evalScalar(seg, (k) => k.pos[0]);
  outPos.pos[1] = evalScalar(seg, (k) => k.pos[1]);
  outPos.pos[2] = evalScalar(seg, (k) => k.pos[2]);
  outPos.scale = evalScalar(seg, (k) => k.scale);
  return outPos;
}

/**
 * Rotation segment at `p`: endpoint eulers + the TIMING-warped fraction.
 * Rotations keep their existing mixing (rocket slerps, bodies lerp eulers) —
 * hermite over eulers with the big authored jumps (2.88 → −1.146) would spin
 * wildly; under spline the fraction is RAW (linear time), so rotation flows
 * through keys without the old smoothstep stop-start. (Scratch-backed.)
 */
export function evalRotSeg(ch: string, p: number): { a: Vec3; b: Vec3; f: number } | null {
  const seg = segmentOf(getRotTrack(ch), p);
  if (!seg) return null;
  outRotSeg.a[0] = seg.a.rot[0];
  outRotSeg.a[1] = seg.a.rot[1];
  outRotSeg.a[2] = seg.a.rot[2];
  outRotSeg.b[0] = seg.b.rot[0];
  outRotSeg.b[1] = seg.b.rot[1];
  outRotSeg.b[2] = seg.b.rot[2];
  outRotSeg.f = timing(seg.a.interp ?? DEFAULT_INTERP, seg.a.bez, seg.f);
  return outRotSeg;
}

/** Camera shot at `p` — pos AND look are splined (the look point drives the
 * camera's rotation, so orientation smooths out too). (Scratch-backed.) */
export function evalCam(p: number): { pos: Vec3; look: Vec3 } {
  const seg = segmentOf(live().cam, p)!; // cam track is never empty (guarded at init)
  outCam.pos[0] = evalScalar(seg, (k) => k.pos[0]);
  outCam.pos[1] = evalScalar(seg, (k) => k.pos[1]);
  outCam.pos[2] = evalScalar(seg, (k) => k.pos[2]);
  outCam.look[0] = evalScalar(seg, (k) => k.look[0]);
  outCam.look[1] = evalScalar(seg, (k) => k.look[1]);
  outCam.look[2] = evalScalar(seg, (k) => k.look[2]);
  return outCam;
}

/* ------- UI-side samplers (allocate; same core → ＋/paste land ON the curve) ------- */

/** Deterministic on-curve position+scale at `p` (allocates — UI-side only). */
export function samplePos(ch: string, p: number): { pos: Vec3; scale: number } {
  const v = evalPos(ch, p);
  if (!v) {
    const base = getBodyDef(ch)?.base;
    return base ? { pos: v3(base.pos), scale: base.scale } : { pos: [0, 0, 0], scale: 1 };
  }
  return { pos: v3(v.pos), scale: v.scale };
}

/** Deterministic on-curve rotation at `p` (allocates — UI-side only). */
export function sampleRot(ch: string, p: number): Vec3 {
  const seg = evalRotSeg(ch, p);
  if (!seg) return v3(getBodyDef(ch)?.base.rot ?? [0, 0, 0]);
  return [
    seg.a[0] + (seg.b[0] - seg.a[0]) * seg.f,
    seg.a[1] + (seg.b[1] - seg.a[1]) * seg.f,
    seg.a[2] + (seg.b[2] - seg.a[2]) * seg.f,
  ];
}

export function sampleCam(p: number): CamPose {
  const v = evalCam(p);
  return { pos: v3(v.pos), look: v3(v.look) };
}
