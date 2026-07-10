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
 */

export const SLIDE_COUNT = 12;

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

/** Pose channels' pristine property tracks (authored in the dev tuner —
 * `copy` emits this literal; paste it back here to persist a session). Tracks
 * are independent: rocket rot has keys pos doesn't (and vice versa). */
export const TRACKS: Record<string, { pos: PosKfSeed[]; rot: RotKfSeed[] }> = {
  rocket: {
    pos: [
      { t: 0, pos: [1.07, 0.35, -1.91], scale: 0.05 },
      { t: 0.15, pos: [1.07, 0.46, -1.95], scale: 0.05 },
      { t: 0.72, pos: [0.87, 0.76, -1.99], scale: 0.05 },
      { t: 1, pos: [0.42, 1.47, -2.08], scale: 0.05 },
      { t: 1.23, pos: [-0.73, 1.59, -2.76], scale: 0.05 },
      { t: 1.96, pos: [-10.53, 2.58, -8.52], scale: 0.05 },
      { t: 3.01, pos: [-11.74, 2.94, -6.61], scale: 0.05 },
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
      { t: 10.61, pos: [-35.07, 4.70, 47.18], scale: 0.05 },
      { t: 11, pos: [-34.80, 4.18, 47.33], scale: 0.05 },
    ],
    rot: [
      { t: 0, rot: [2.758, -0.506, 2.880] },
      { t: 0.15, rot: [2.705, -0.489, 2.810] },
      { t: 0.72, rot: [2.692, -0.476, 2.498] },
      { t: 1, rot: [2.688, -0.471, 2.391] },
      { t: 1.23, rot: [2.604, -0.014, 2.281] },
      { t: 1.47, rot: [2.568, -0.306, 2.077] },
      { t: 1.96, rot: [1.454, -0.481, 1.550] },
      { t: 2.58, rot: [2.426, -0.716, 1.518] },
      { t: 3.01, rot: [2.234, -0.925, 0.925] },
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
      { t: 10.61, rot: [0.480, -0.945, 0.815] },
      { t: 11, rot: [-0.786, 0.395, 0.655] },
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
  { t: 1, pos: [2.80, 0.54, 3.42], look: [0.04, 0.35, 0.30] },
  { t: 1.26, pos: [0.71, 1.29, 0.83], look: [-2.09, 0.92, -1.88] },
  { t: 1.96, pos: [-10.81, 3.02, -9.68], look: [-10.97, 2.33, -8.27] },
  { t: 2.58, pos: [-12.51, 4.91, -9.42], look: [-10.71, 1.31, -5.77] },
  { t: 3.01, pos: [-12.88, 4.24, -7.44], look: [-10.54, 1.49, -5.74] },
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
  { t: 10.92, pos: [-33.88, 6.46, 50.09], look: [-35.37, 3.81, 47.99] },
];

/* ============================== LIVE TRACKS =============================== */

let nextId = 1;
const byT = (a: { t: number }, b: { t: number }) => a.t - b.t;

const posTracks: Record<string, PosKf[]> = {};
const rotTracks: Record<string, RotKf[]> = {};

const interpOf = (k: KfInterp): KfInterp => ({
  ...(k.interp ? { interp: k.interp } : {}),
  ...(k.bez ? { bez: [...k.bez] as Bez } : {}),
});

function seedChannel(ch: string): void {
  const seed = TRACKS[ch];
  const base = getBodyDef(ch)?.base;
  const posSeed: PosKfSeed[] = seed?.pos ?? (base ? [{ t: 0, pos: base.pos, scale: base.scale }] : []);
  const rotSeed: RotKfSeed[] = seed?.rot ?? (base ? [{ t: 0, rot: base.rot }] : []);
  posTracks[ch] = posSeed.map((k) => ({ id: nextId++, t: k.t, pos: v3(k.pos), scale: k.scale, ...interpOf(k) }));
  rotTracks[ch] = rotSeed.map((k) => ({ id: nextId++, t: k.t, rot: v3(k.rot), ...interpOf(k) }));
}
seedChannel(ROCKET_CH);
for (const def of ALL_BODY_DEFS()) seedChannel(def.id);

let camTrack: CamKf[] = CAM_TRACK.map((k) => ({ id: nextId++, t: k.t, pos: v3(k.pos), look: v3(k.look), ...interpOf(k) }));
if (camTrack.length === 0) camTrack = [{ id: nextId++, t: 0, pos: [0, 0.6, 6], look: [0, 0, 0] }];

/** A body registered after module init (future dynamic registries) gets base
 * tracks on first access. */
function ensureChannel(ch: string): boolean {
  if (posTracks[ch]) return true;
  if (!getBodyDef(ch)) return false;
  seedChannel(ch);
  return true;
}

export function isCamChannel(ch: string): boolean {
  return ch === CAM_CH;
}

/* ------------------------------ track reads ------------------------------ */

export function getPosTrack(ch: string): PosKf[] {
  return ensureChannel(ch) ? posTracks[ch] : [];
}

export function getRotTrack(ch: string): RotKf[] {
  return ensureChannel(ch) ? rotTracks[ch] : [];
}

export function getCamTrack(): CamKf[] {
  return camTrack;
}

export function getPosKf(ch: string, id: number): PosKf | undefined {
  return getPosTrack(ch).find((k) => k.id === id);
}

export function getRotKf(ch: string, id: number): RotKf | undefined {
  return getRotTrack(ch).find((k) => k.id === id);
}

export function getCamKf(id: number): CamKf | undefined {
  return camTrack.find((k) => k.id === id);
}

function trackOf(ch: string, prop: Prop): ({ id: number; t: number } & KfInterp)[] {
  if (prop === "cam") return camTrack;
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
  if (patch.t !== undefined) posTracks[ch].sort(byT);
}

export function updateRotKf(ch: string, id: number, patch: Partial<RotKfSeed>): void {
  const k = getRotKf(ch, id);
  if (!k) return;
  Object.assign(k, patch);
  if (patch.t !== undefined) rotTracks[ch].sort(byT);
}

export function updateCamKf(id: number, patch: Partial<CamKfSeed>): void {
  const k = camTrack.find((x) => x.id === id);
  if (!k) return;
  Object.assign(k, patch);
  if (patch.t !== undefined) camTrack.sort(byT);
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
  posTracks[ch].push({ id, t, pos: v.pos, scale: v.scale });
  posTracks[ch].sort(byT);
  return id;
}

/** Insert a ROT keyframe at `t` sampled ON the current curve (no jump). */
export function addRotKf(ch: string, t: number): number {
  if (!ensureChannel(ch)) return -1;
  const rot = sampleRot(ch, t);
  const id = nextId++;
  rotTracks[ch].push({ id, t, rot });
  rotTracks[ch].sort(byT);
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
  camTrack.push({ id, t, pos: v3(v.pos), look: v3(v.look) });
  camTrack.sort(byT);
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
  const seg = segmentOf(camTrack, p)!; // cam track is never empty (guarded at init)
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
