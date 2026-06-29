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

let scroller: HTMLElement | null = null;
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
/** Live camera read back from OrbitControls while tuning (for camPos/camLook). */
let camRead: { pos: [number, number, number]; look: [number, number, number] } = {
  pos: [0, 0.6, 6],
  look: [0, 0, 0],
};
/** One-shot request to move the orbit camera (load slide). Consumed by the driver. */
let camLoadReq: { pos: [number, number, number]; look: [number, number, number] } | null = null;

// drag-gizmo authoring
export type TuneMode = "translate" | "rotate" | "scale";
/** Gizmo orientation space, à la Blender: world (global) or local (object axes). */
export type TuneSpace = "world" | "local";
/** Gizmo target: -1 = rocket, >= 0 = planet index. */
let tuneTarget = -1;
let tuneMode: TuneMode = "translate";
let tuneSpace: TuneSpace = "world";
/** Rocket timeline: id of the keyframe currently being authored (-1 = none). */
let selectedRocketKf = -1;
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

/** Live continuous progress from the scroller's scrollTop, in slide-space. */
function scrollProgress(): number {
  if (!scroller || tops.length === 0) return 0;
  const y = scroller.scrollTop;
  let i = 0;
  while (i < tops.length - 1 && y >= tops[i + 1]) i++;
  const next = i < tops.length - 1 ? tops[i + 1] : scroller.scrollHeight;
  const span = next - tops[i] || 1;
  return i + clamp01((y - tops[i]) / span);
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
    // Re-measure after layout settles (fonts, async content) on the next frame.
    if (el && typeof requestAnimationFrame !== "undefined") {
      requestAnimationFrame(measure);
    }
  },

  measure,

  /** Number of slides currently measured. */
  getCount(): number {
    return tops.length;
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

  /** Scroll the scroller to the slide-space point `t` (no scene-park side effect). */
  scrollToProgress(t: number, behavior: ScrollBehavior = "auto"): void {
    if (!scroller || tops.length === 0) return;
    scroller.scrollTo({ top: topForProgress(t), behavior });
  },

  /**
   * Seek the whole flight to slide-space `t` — the timeline panel's scrubber.
   * Moves the scroller AND parks the frozen scene, so scroll-on and canvas-on
   * modes both reflect `t` and stay in sync (no jump when toggling the scroller).
   */
  seek(t: number, behavior: ScrollBehavior = "auto"): void {
    const max = Math.max(0, tops.length - 1);
    parkedProgress = t < 0 ? 0 : t > max ? max : t;
    if (scroller && tops.length) scroller.scrollTo({ top: topForProgress(parkedProgress), behavior });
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
      if (enteringCanvas) parkedProgress = scrollProgress();
      else if (next.slide !== prev.slide) parkedProgress = next.slide;
    } else if (leavingCanvas && scroller && tops.length) {
      // back to the scroller → put it where the frozen scene was (no jump)
      const i = Math.max(0, Math.min(Math.floor(parkedProgress), tops.length - 1));
      const frac = parkedProgress - i;
      const end = i < tops.length - 1 ? tops[i + 1] : scroller.scrollHeight;
      scroller.scrollTo({ top: tops[i] + frac * (end - tops[i]), behavior: "instant" });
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
  /** Rocket timeline: which keyframe id the gizmo/sliders author (-1 = none). */
  setSelectedRocketKf(id: number): void {
    selectedRocketKf = id;
    tuneListeners.forEach((l) => l());
  },
  getSelectedRocketKf(): number {
    return selectedRocketKf;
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
  /** Tuner requests the orbit camera jump to this pose (load slide). */
  loadCamera(pos: [number, number, number], look: [number, number, number]): void {
    camLoadReq = { pos, look };
  },
  /** Driver pulls + clears a pending camera move (returns null if none). */
  consumeCamLoad(): { pos: [number, number, number]; look: [number, number, number] } | null {
    const r = camLoadReq;
    camLoadReq = null;
    return r;
  },
};
