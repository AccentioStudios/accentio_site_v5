/**
 * Flight progress store — module-level singleton (no React state).
 *
 * The space canvas reads `getProgress()` inside R3F's `useFrame` every frame to
 * drive the rocket, so this must be cheap and must NOT cause React re-renders.
 * Progress is reported in **slide-space** (0 .. count-1), measured from the DOM
 * because slides have unequal heights (S7 is several screens tall) — equal
 * scroll fractions would desync the rocket from the snap points.
 *
 * Source of scroll is the `.scroller` element (the page body has
 * `overflow:hidden`), so we read `scroller.scrollTop`, never `window.scrollY`.
 */

import type * as THREE from "three"; // types only → erased at build (no prod weight)
import { CAM_CH, SUN_ID, BODIES, type Prop } from "../view/client/three/flight-keyframes";

let scroller: HTMLElement | null = null;
/** Watches the scroller for size changes (font swap, responsive reflow) → re-measure. */
let ro: ResizeObserver | null = null;
/** Absolute scrollTop at which each `[data-slide]` top reaches the scroller top. */
let tops: number[] = [];
/** Dev tuning: when set, getProgress() returns this fixed slide instead of scroll. */
let override: number | null = null;
/** Canvas-on-top (scroller hidden) frozen scene position, in slide-space. Seeded
 * from the live scroll when the scroller is turned off, so the scene stays where
 * the visitor was; the `ir a slide` selector moves it while the scroller is off. */
let parkedProgress = 0;
/** Dev tuning: rocket catch-up damping factor (higher = snappier). */
let damp = 5;
/** Master on/off for the directional scroll-snap (the snap code stays intact).
 * Off by default: the page is a free-scrolling timeline now — scroll position IS
 * the timeline position. The snap machinery is kept behind this flag only. */
let snapEnabled = false;

// --- dev tune mode (slider keyframe authoring) ---
export interface TuneState {
  active: boolean;
  slide: number;
  /** Whether the scroller stays on top (covering the canvas + eating the mouse). */
  scrollerTop: boolean;
}
/** Rocket transform authored by the tuner sliders (applied instantly in tune mode). */
export interface TuneTransform {
  pos: [number, number, number];
  rot: [number, number, number]; // radians
  scale: number;
}
let tune: TuneState = { active: false, slide: 0, scrollerTop: true };
let tuneT: TuneTransform = { pos: [0, 0, 0], rot: [0, 0, 0], scale: 1 };
/** Live camera read back from the dev orbit controller while tuning (camPos/camLook). */
let camRead: { pos: [number, number, number]; look: [number, number, number] } = {
  pos: [0, 0.6, 6],
  look: [0, 0, 0],
};

// drag-gizmo authoring
export type TuneMode = "translate" | "rotate" | "scale";
/** Gizmo orientation space, à la Blender: world (global) or local (object axes). */
export type TuneSpace = "world" | "local";
/** Gizmo target: -1 = rocket, >= 0 = planet index. */
let tuneTarget = -1;
let tuneMode: TuneMode = "translate";
let tuneSpace: TuneSpace = "world";
/** Selected timeline keyframe — ONE at a time, scoped to its channel + property
 * track ({ ch: "rocket" | "cam" | bodyId, prop: "pos" | "rot" | "cam", id });
 * null = none. Stable reference (replaced on change) so useSyncExternalStore
 * snapshots stay cheap. */
export interface SelKf {
  ch: string;
  prop: Prop;
  id: number;
}
let selKf: SelKf | null = null;
/** Timeline lanes hidden from the scrubber. v1 default: only rocket + cam show
 * (every body starts hidden); the camera lane can NEVER be hidden. */
const hiddenLanes = new Set<string>([SUN_ID, ...BODIES.map((b) => b.id)]);
let laneVersion = 0;
/** Dev compare: which sun shader variant renders (0 ridged, 1 flow, 2 plasma). */
let sunVariant = 2;

// --- HUD authoring: tool / orbit pivot / nulls / context menu (all dev-only) ---
/** Active editor tool. `select` = no gizmo, click just selects. `freecam` =
 * CS-style fly camera (WASD + drag to look) with auto-keying on the cam lane. */
export type Tool = "select" | "translate" | "rotate" | "scale" | "freecam";
/** Orbit pivot: around the world origin or the selected object's center. */
export type PivotMode = "world" | "object";
/** A "null" — a Blender-style empty: a movable 3D point with no geometry. */
export interface NullPoint {
  id: number;
  pos: [number, number, number];
}
let tool: Tool = "translate";
let pivotMode: PivotMode = "object";
const nulls: NullPoint[] = [];
let selectedNull = -1; // index into `nulls`
let nullVersion = 0; // bumped on every null pos change (frame reads)
let nextNullId = 1;
let ctxMenu: { open: boolean; x: number; y: number } = { open: false, x: 0, y: 0 };
/** Pending camera translation from the HUD move pad, in screen px (x/y = pan in
 * the view plane, z = dolly along the view axis). Drained per frame by the dev
 * orbit controller — the HUD (DOM, outside the Canvas) can't touch the camera. */
let camMove = { x: 0, y: 0, z: 0 };
/** Registry of scene bodies (prod components register their Object3D by target id)
 * so the dev-only authoring chunk can attach gizmos WITHOUT the prod bodies having
 * to import drei's TransformControls. -1 rocket, -2 sun, -3 active null, >=0 planet. */
const bodyRegistry: Record<number, THREE.Object3D | null> = {};
let bodyRegVersion = 0;
/** Bumped when a gizmo drag ends → the tuner re-syncs its sliders. */
let gizmoSync = 0;

/** One atmosphere-glow layer's shape. */
export interface AtmoLayer {
  scale: number;
  power: number;
  intensity: number;
  halo: number;
}
/** Tunable atmosphere, per target (-2 = sun, >=0 = planet index): a primary
 * layer + an optional second stacked layer. */
export interface AtmoConfig {
  l1: AtmoLayer;
  l2: AtmoLayer;
  l2enabled: boolean;
}
/** AtmosphereGlow-ready props (spread straight onto <AtmosphereGlow>). */
export interface AtmoProps extends AtmoLayer {
  atm2?: AtmoLayer;
}
const ATMO_PLANET_L1: AtmoLayer = { scale: 1.7, power: 3.0, intensity: 1.3, halo: 0.35 };
const ATMO_SUN_L1: AtmoLayer = { scale: 2.2, power: 3.0, intensity: 1.3, halo: 0.35 };
const ATMO_L2_DEFAULT: AtmoLayer = { scale: 3.2, power: 1.6, intensity: 0.5, halo: 0.85 };
const mkAtmo = (l1: AtmoLayer): AtmoConfig => ({ l1: { ...l1 }, l2: { ...ATMO_L2_DEFAULT }, l2enabled: false });
const atmos: Record<number, AtmoConfig> = {
  [-2]: mkAtmo(ATMO_SUN_L1),
  // planet 0 (blue) — authored in the tuner
  0: {
    l1: { scale: 1.22, power: 2.9, intensity: 3.25, halo: 0.2 },
    l2: { scale: 2.2, power: 4.3, intensity: 0.25, halo: 1.1 },
    l2enabled: true,
  },
  1: mkAtmo(ATMO_PLANET_L1),
};
let atmoVersion = 0;
/** Get (creating on first write) a target's own atmosphere config, so editing a
 * target without a seeded entry never aliases/overwrites planet 0's config. */
function ensureAtmo(target: number): AtmoConfig {
  if (!atmos[target]) atmos[target] = mkAtmo(target === -2 ? ATMO_SUN_L1 : ATMO_PLANET_L1);
  return atmos[target];
}
/** Bumped whenever the rocket sliders author a transform (driver applies once per bump). */
let tuneVersion = 0;
/** Bumped whenever the sun/planet sliders author a body (gizmo applies once per bump). */
let bodyVersion = 0;
/** Live rocket transform read back from the scene (radians) — drives the readout box. */
let rocketRead: TuneTransform = { pos: [0, 0, 0], rot: [0, 0, 0], scale: 1 };
const tuneListeners = new Set<() => void>();

function clamp01(n: number): number {
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

/** Recompute the slide tops. Call after mount, on resize, and on layout shifts. */
function measure(): void {
  if (!scroller) {
    tops = [];
    return;
  }
  const scTop = scroller.getBoundingClientRect().top;
  const slides = Array.from(scroller.querySelectorAll<HTMLElement>("[data-slide]"));
  // Same formula `go(i)` uses: position is independent of the current scrollTop.
  tops = slides.map((s) => s.getBoundingClientRect().top - scTop + scroller!.scrollTop);
}

/** Progress pinned across a programmatic scroll (canvas→scroller toggle, seek).
 * `scrollTo` with a fractional top lands `scrollTop` up to a device pixel off, so
 * the raw read-back would be `t ± ε` — and per-slide bodies / camera shots
 * interpolate BIG keyframe deltas, so even ε visibly shifts them (worst when the
 * body sits close to the camera: screen-space amplification). While the live read
 * stays within a few px of the pinned value we report the pin EXACTLY; any real
 * user scroll (a wheel tick is tens of px) unpins immediately. */
let pinnedProgress: number | null = null;
const PIN_PX = 3;

/** Live continuous progress from the scroller's scrollTop, in slide-space. */
function scrollProgress(): number {
  if (!scroller || tops.length === 0) return 0;
  const y = scroller.scrollTop;
  let i = 0;
  while (i < tops.length - 1 && y >= tops[i + 1]) i++;
  const next = i < tops.length - 1 ? tops[i + 1] : scroller.scrollHeight;
  const span = next - tops[i] || 1;
  const p = i + clamp01((y - tops[i]) / span);
  if (pinnedProgress !== null) {
    if (Math.abs(p - pinnedProgress) * span < PIN_PX) return pinnedProgress;
    pinnedProgress = null; // real scroll → back to the live read
  }
  return p;
}

/** Inverse of `scrollProgress`: the scrollTop at which slide-space `t` sits. */
function topForProgress(t: number): number {
  if (!scroller || tops.length === 0) return 0;
  const max = tops.length - 1;
  const i = t < 0 ? 0 : t > max ? max : Math.floor(t);
  const frac = t - i;
  const end = i < max ? tops[i + 1] : scroller.scrollHeight;
  return tops[i] + frac * (end - tops[i]);
}

export const flight = {
  /** Wire the scroller element (called from the storyboard viewmodel's callback ref). */
  register(el: HTMLElement | null): void {
    scroller = el;
    measure();
    ro?.disconnect();
    ro = null;
    if (!el) return;
    // Re-measure after layout settles (fonts, async content) on the next frame.
    if (typeof requestAnimationFrame !== "undefined") requestAnimationFrame(measure);
    // Fonts swap in AFTER first paint and reflow slide heights (esp. the tall S7),
    // shifting every slide top → the rocket/scroll mapping would stay stale for the
    // whole session. Re-measure once fonts settle, and on any scroller resize.
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => measure()).catch(() => {});
    }
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => measure());
      ro.observe(el);
      // The scroller is a fixed-viewport box, so CONTENT growth inside it (late
      // images, dynamic reveals) never resizes it — observe the slides too or
      // `tops` goes stale and every keyframed object desyncs from the copy.
      el.querySelectorAll<HTMLElement>("[data-slide]").forEach((s) => ro?.observe(s));
    }
  },

  measure,

  /** Number of slides currently measured. */
  getCount(): number {
    return tops.length;
  },

  /** Highest seekable progress (slide-space). 0 until the scroller measures. */
  getMaxProgress(): number {
    return Math.max(0, tops.length - 1);
  },

  /** Cached slide tops (content-relative scrollTop of each [data-slide]). */
  getTops(): number[] {
    return tops;
  },

  /** Smooth-scroll the scroller so slide `i` reaches the top (used by the tuner). */
  scrollToSlide(i: number): void {
    if (!scroller || tops.length === 0) return;
    const n = Math.max(0, Math.min(i, tops.length - 1));
    scroller.scrollTo({ top: tops[n], behavior: "smooth" });
  },

  /** Largest valid progress value (last slide index). */
  maxProgress(): number {
    return Math.max(0, tops.length - 1);
  },

  /** Scroll the scroller to the slide-space point `t` (no scene-park side effect).
   * Defaults to "instant": the `.scroller` sets CSS scroll-behavior:smooth, and
   * "auto" would inherit that → scrubbing would lag/animate to each point. */
  scrollToProgress(t: number, behavior: ScrollBehavior = "instant"): void {
    if (!scroller || tops.length === 0) return;
    scroller.scrollTo({ top: topForProgress(t), behavior });
  },

  /**
   * Seek the whole flight to slide-space `t` — the timeline panel's scrubber.
   * Moves the scroller AND parks the frozen scene, so scroll-on and canvas-on
   * modes both reflect `t` and stay in sync (no jump when toggling the scroller).
   * Instant by default so dragging the handle tracks the pointer 1:1 (see above).
   */
  seek(t: number, behavior: ScrollBehavior = "instant"): void {
    const max = Math.max(0, tops.length - 1);
    const p = t < 0 ? 0 : t > max ? max : t;
    parkedProgress = p;
    if (scroller && tops.length) {
      scroller.scrollTo({ top: topForProgress(parkedProgress), behavior });
      // pin the exact seek point across the browser's device-pixel landing error
      if (behavior === "instant") pinnedProgress = parkedProgress;
    }
  },

  /** Continuous progress in slide-space: 0 = slide 0 top, 1 = slide 1 top, … */
  getProgress(): number {
    // Canvas on top (scroller hidden): hold the frozen position so the scene
    // stays where the visitor was; `ir a slide` moves `parkedProgress`.
    if (tune.active && !tune.scrollerTop) return parkedProgress;
    if (override !== null) return override;
    return scrollProgress();
  },

  // --- dev tuning (FlightTuner leva panel) ---
  setOverride(n: number | null): void {
    override = n;
  },
  setDamp(d: number): void {
    damp = d;
  },
  getDamp(): number {
    return damp;
  },
  /** Master toggle for the directional scroll-snap. */
  setSnapEnabled(b: boolean): void {
    snapEnabled = b;
  },
  getSnapEnabled(): boolean {
    return snapEnabled;
  },

  // --- dev tune mode ---
  setTune(patch: Partial<TuneState>): void {
    const prev = tune;
    const next = { ...tune, ...patch };
    const enteringCanvas = next.active && !next.scrollerTop && (!prev.active || prev.scrollerTop);
    const leavingCanvas = next.active && next.scrollerTop && prev.active && !prev.scrollerTop;

    if (next.active && !next.scrollerTop) {
      // turned the scroller off → freeze where the visitor was; `ir a slide`
      // then moves the frozen position.
      if (enteringCanvas) {
        parkedProgress = scrollProgress();
      } else if (next.slide !== prev.slide) parkedProgress = next.slide;
    } else if (leavingCanvas && scroller && tops.length) {
      // back to the scroller → put it where the frozen scene was (no jump).
      // PIN the exact parked progress: the browser lands scrollTop a device pixel
      // off the fractional top, and that ε times a big keyframe delta visibly
      // moves bodies/camera (worst close to the camera). The pin makes the
      // toggle round-trip EXACT; the first real user scroll unpins.
      scroller.scrollTo({ top: topForProgress(parkedProgress), behavior: "instant" });
      pinnedProgress = parkedProgress;
    }

    tune = next;
    tuneListeners.forEach((l) => l());
  },
  getTune(): TuneState {
    return tune;
  },
  subscribeTune(l: () => void): () => void {
    tuneListeners.add(l);
    return () => tuneListeners.delete(l);
  },
  /** Tuner sliders write the authored transform here; the driver applies it (once per bump). */
  setTuneTransform(t: TuneTransform): void {
    tuneT = t;
    tuneVersion++;
  },
  getTuneTransform(): TuneTransform {
    return tuneT;
  },
  getTuneVersion(): number {
    return tuneVersion;
  },
  /** Sun/planet sliders bump this so their gizmo re-seeds from the keyframe. */
  touchBody(): void {
    bodyVersion++;
  },
  getBodyVersion(): number {
    return bodyVersion;
  },

  // --- gizmo target / mode ---
  setTuneTarget(n: number): void {
    // NOTE: selecting does NOT touch the camera — the orbit only re-centers when
    // the user toggles the "Órbita" switch. Bodies are authored per selected
    // KEYFRAME (not per slide), so no progress snapping is needed either.
    tuneTarget = n;
    tuneListeners.forEach((l) => l());
  },
  getTuneTarget(): number {
    return tuneTarget;
  },
  setTuneSpace(s: TuneSpace): void {
    tuneSpace = s;
    tuneListeners.forEach((l) => l());
  },
  getTuneSpace(): TuneSpace {
    return tuneSpace;
  },
  /** Select a timeline keyframe on a channel's property track (id < 0 clears).
   * Selecting must NEVER move the camera (see setTuneTarget note). */
  setSelectedKf(ch: string, prop: Prop, id: number): void {
    selKf = id >= 0 ? { ch, prop, id } : null;
    tuneListeners.forEach((l) => l());
  },
  clearSelectedKf(): void {
    if (!selKf) return;
    selKf = null;
    tuneListeners.forEach((l) => l());
  },
  getSelectedKf(): SelKf | null {
    return selKf;
  },
  /** The selected keyframe's {prop, id} IF it sits on channel `ch`, else null. */
  getSelectedPropIn(ch: string): SelKf | null {
    return selKf && selKf.ch === ch ? selKf : null;
  },

  // --- timeline lanes (dope-sheet rows) visibility ---
  setLaneHidden(ch: string, hidden: boolean): void {
    if (ch === CAM_CH && hidden) return; // the camera lane can never be hidden
    const had = hiddenLanes.has(ch);
    if (hidden === had) return;
    if (hidden) hiddenLanes.add(ch);
    else hiddenLanes.delete(ch);
    laneVersion++;
    tuneListeners.forEach((l) => l());
  },
  isLaneHidden(ch: string): boolean {
    return hiddenLanes.has(ch);
  },
  getLaneVersion(): number {
    return laneVersion;
  },
  /** Dev compare: pick the sun shader variant (0 ridged, 1 flow, 2 plasma). */
  setSunVariant(n: number): void {
    sunVariant = n;
    tuneListeners.forEach((l) => l());
  },
  getSunVariant(): number {
    return sunVariant;
  },

  // --- atmosphere-glow tuning (per target: -2 sun, >=0 planet) ---
  getAtmo(target: number): AtmoConfig {
    return atmos[target] ?? atmos[0];
  },
  /** Spread-ready props for <AtmosphereGlow> (drops layer 2 when disabled). */
  getAtmoProps(target: number): AtmoProps {
    const c = atmos[target] ?? atmos[0];
    return { ...c.l1, ...(c.l2enabled ? { atm2: { ...c.l2 } } : {}) };
  },
  setAtmoLayer(target: number, layer: 1 | 2, patch: Partial<AtmoLayer>): void {
    const c = ensureAtmo(target);
    if (layer === 1) c.l1 = { ...c.l1, ...patch };
    else c.l2 = { ...c.l2, ...patch };
    atmoVersion++;
    tuneListeners.forEach((l) => l());
  },
  setAtmoEnabled(target: number, enabled: boolean): void {
    const c = ensureAtmo(target);
    c.l2enabled = enabled;
    atmoVersion++;
    tuneListeners.forEach((l) => l());
  },
  getAtmoVersion(): number {
    return atmoVersion;
  },
  /** Park the frozen scene position (slide-space float) — used to scrub the timeline. */
  setParked(t: number): void {
    parkedProgress = t;
  },
  setTuneMode(m: TuneMode): void {
    tuneMode = m;
    tuneListeners.forEach((l) => l());
  },
  getTuneMode(): TuneMode {
    return tuneMode;
  },

  // --- live readouts (published by the scene each frame) ---
  setRocketReadout(t: TuneTransform): void {
    rocketRead = t;
  },
  getRocketReadout(): TuneTransform {
    return rocketRead;
  },
  /** Driver publishes the live orbit camera while tuning. */
  setCamReadout(pos: [number, number, number], look: [number, number, number]): void {
    camRead = { pos, look };
  },
  getCamReadout(): { pos: [number, number, number]; look: [number, number, number] } {
    return camRead;
  },

  // --- HUD: editor tool (rail) ---
  setTool(t: Tool): void {
    tool = t;
    // gizmo mode follows the TRANSFORM tools only (select/freecam have no gizmo)
    if (t === "translate" || t === "rotate" || t === "scale") tuneMode = t;
    tuneListeners.forEach((l) => l());
  },
  getTool(): Tool {
    return tool;
  },

  // --- HUD: orbit pivot (world vs selected object) ---
  setPivotMode(m: PivotMode): void {
    // Only changes which point the NEXT orbit-drag pivots around; never moves the
    // camera (the custom orbit controller reads the pivot lazily at drag time).
    pivotMode = m;
    tuneListeners.forEach((l) => l());
  },
  getPivotMode(): PivotMode {
    return pivotMode;
  },

  // --- HUD: nulls (Blender-style empties used as arbitrary orbit pivots) ---
  addNull(pos: [number, number, number]): number {
    nulls.push({ id: nextNullId++, pos: [pos[0], pos[1], pos[2]] });
    selectedNull = nulls.length - 1;
    nullVersion++;
    tuneListeners.forEach((l) => l());
    return selectedNull;
  },
  removeNull(i: number): void {
    if (i < 0 || i >= nulls.length) return;
    nulls.splice(i, 1);
    // keep selectedNull pointing at the SAME null (shift down if we removed one
    // before it), and clamp when it ran off the end.
    if (i < selectedNull) selectedNull -= 1;
    if (selectedNull >= nulls.length) selectedNull = nulls.length - 1;
    nullVersion++;
    tuneListeners.forEach((l) => l());
  },
  /** Write a null's position (hot path: bumps version, does NOT fire listeners). */
  setNullPos(i: number, pos: [number, number, number]): void {
    const n = nulls[i];
    if (!n) return;
    n.pos = [pos[0], pos[1], pos[2]];
    nullVersion++;
  },
  getNull(i: number): NullPoint | undefined {
    return nulls[i];
  },
  getNulls(): NullPoint[] {
    return nulls;
  },
  setSelectedNull(i: number): void {
    // clamp to a valid index (leva "nulo #" has no max) — [-1 .. nulls.length-1]
    selectedNull = i < -1 ? -1 : i >= nulls.length ? nulls.length - 1 : i;
    // selecting must NEVER move the camera (see setTuneTarget note)
    tuneListeners.forEach((l) => l());
  },
  getSelectedNull(): number {
    return selectedNull;
  },
  getNullVersion(): number {
    return nullVersion;
  },

  // --- HUD: camera move pad (Blender-style hand/zoom drag) ---
  /** Accumulate a camera translation request (screen px). Hot path: no listeners. */
  nudgeCam(dx: number, dy: number, dz: number): void {
    camMove.x += dx;
    camMove.y += dy;
    camMove.z += dz;
  },
  /** Drain the pending camera move; null when empty (checked every frame). */
  consumeCamMove(): { x: number; y: number; z: number } | null {
    if (camMove.x === 0 && camMove.y === 0 && camMove.z === 0) return null;
    const m = camMove;
    camMove = { x: 0, y: 0, z: 0 };
    return m;
  },

  // --- HUD: right-click context menu (screen coords) ---
  openCtxMenu(x: number, y: number): void {
    ctxMenu = { open: true, x, y };
    tuneListeners.forEach((l) => l());
  },
  closeCtxMenu(): void {
    if (!ctxMenu.open) return;
    ctxMenu = { ...ctxMenu, open: false };
    tuneListeners.forEach((l) => l());
  },
  getCtxMenu(): { open: boolean; x: number; y: number } {
    return ctxMenu;
  },

  // --- gizmo drag-end signal (authoring chunk → tuner slider re-sync) ---
  /** Called by the authoring chunk when a gizmo drag ENDS, so the tuner reloads
   * the sliders from the (just-persisted) keyframe — otherwise stale sliders
   * would later write old axes back over a gizmo-authored pose. */
  notifyGizmoEnd(): void {
    gizmoSync++;
    tuneListeners.forEach((l) => l());
  },
  getGizmoSync(): number {
    return gizmoSync;
  },

  // --- body registry (prod bodies register refs; dev chunk attaches gizmos) ---
  registerBody(id: number, obj: THREE.Object3D | null): void {
    if (bodyRegistry[id] === obj) return; // no-op: don't churn/broadcast on same ref
    // tag the object so the dev click-select raycast can map a hit back to its id
    if (obj) obj.userData.flightTarget = id;
    bodyRegistry[id] = obj;
    bodyRegVersion++;
    tuneListeners.forEach((l) => l());
  },
  getBody(id: number): THREE.Object3D | null {
    return bodyRegistry[id] ?? null;
  },
  getBodyRegVersion(): number {
    return bodyRegVersion;
  },
};
