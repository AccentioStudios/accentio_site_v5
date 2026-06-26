"use client";

import { useEffect, useRef, useState } from "react";
import { useControls, button } from "leva";
import { flight, type TuneMode, type TuneTransform } from "../../vm/flight-progress.store";
import {
  FLIGHT,
  PLANETS,
  getRocketKeyframe,
  setRocketKeyframe,
  getSunKeyframe,
  setSunKeyframe,
  getPlanetKeyframe,
  setPlanetKeyframe,
  getPlanetColor,
} from "./three/flight-keyframes";

const DEG = 180 / Math.PI;
const RAD = Math.PI / 180;

interface SliderVals {
  posX: number;
  posY: number;
  posZ: number;
  rotX: number; // degrees
  rotY: number;
  rotZ: number;
  scale: number;
}

type Vec3 = [number, number, number];

// target select: rocket (-1) + sun (-2) + each placeholder planet
const TARGETS: Record<string, number> = { rocket: -1, sun: -2 };
PLANETS.forEach((_, i) => {
  TARGETS[`planet ${i}`] = i;
});

const f2 = (n: number) => n.toFixed(2);
const f3 = (n: number) => n.toFixed(3);

/** The slide currently under the scroll (= the rocket keyframe being edited). */
const activeSlide = () =>
  Math.max(0, Math.min(Math.round(flight.getProgress()), FLIGHT.length - 1));

function copyText(s: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(s);
  // eslint-disable-next-line no-console
  console.log(s);
}

/** Rocket keyframe line from a live transform (rotation is radians). Just the
 * coordinates — no slide context (the copier's slide guess wasn't reliable). */
function rocketLine(t: TuneTransform): string {
  return (
    `// Rocket\n` +
    `{ pos: [${f2(t.pos[0])}, ${f2(t.pos[1])}, ${f2(t.pos[2])}], ` +
    `rot: [${f3(t.rot[0])}, ${f3(t.rot[1])}, ${f3(t.rot[2])}], scale: ${f2(t.scale)} },`
  );
}

/** Planet line for planet `p` at the current slide — position / scale / color. */
function planetLine(p: number, kf: { position: Vec3; scale: number }): string {
  if (p < 0 || p >= PLANETS.length) return "// (sin planeta seleccionado)";
  return (
    `// planet ${p}\n` +
    `{ position: [${f2(kf.position[0])}, ${f2(kf.position[1])}, ${f2(kf.position[2])}], ` +
    `scale: ${f2(kf.scale)}, color: "${getPlanetColor(p)}" },`
  );
}

function sunLine(s: { position: Vec3; scale: number }): string {
  return (
    `// Sol\n` +
    `{ position: [${f2(s.position[0])}, ${f2(s.position[1])}, ${f2(s.position[2])}], scale: ${f2(s.scale)} },`
  );
}

function camLine(cam: { pos: Vec3; look: Vec3 }): string {
  const a = (v: Vec3) => `[${v[0]}, ${v[1]}, ${v[2]}]`;
  return `camPos: ${a(cam.pos)}, camLook: ${a(cam.look)}`;
}

/**
 * Dev-only flight tuner.
 *
 * One set of pos/rot/scale sliders drives whatever `target` selects (the rocket
 * or a planet). `tune mode` ON:
 * - `scroller encima` ON  → the scene flies with the scroll; the sliders edit the
 *   keyframe of the slide you're scrolled to (they reload as you scroll), and
 *   planet edits go to the selected planet's def. `ir a slide` jumps the scroller.
 * - `scroller encima` OFF → the canvas comes to the front: orbit the camera with
 *   the mouse and drag the gizmo; the sliders still work.
 * The bottom-left box shows the paste-ready line; `copy` / `copy cam` / `copy
 * planet` put it on the clipboard.
 */
export function FlightTuner() {
  const setRef = useRef<((v: Partial<SliderVals>) => void) | null>(null);
  const targetRef = useRef(-1);
  /** Slide currently being edited (tracks the scroll). */
  const activeRef = useRef(0);
  /** Was tune already active last render (to tell tune-on from a target switch). */
  const prevTuneRef = useRef(false);

  const setRocketSliders = (pos: readonly number[], rotRad: readonly number[], scale: number) =>
    setRef.current?.({
      posX: +pos[0].toFixed(2),
      posY: +pos[1].toFixed(2),
      posZ: +pos[2].toFixed(2),
      rotX: Math.round(rotRad[0] * DEG),
      rotY: Math.round(rotRad[1] * DEG),
      rotZ: Math.round(rotRad[2] * DEG),
      scale: scale < 0.05 ? 0.6 : +scale.toFixed(2),
    });

  const setPlanetSliders = (pos: readonly number[], scale: number) =>
    setRef.current?.({
      posX: +pos[0].toFixed(2),
      posY: +pos[1].toFixed(2),
      posZ: +pos[2].toFixed(2),
      scale: +scale.toFixed(2), // the shared `scale` slider = the planet size
    });

  // Target switch: show the target's CURRENT pose (rocket = live readout, planet
  // = live def). Moves nothing, touches no camera — so you can author several
  // objects on the same slide.
  const loadTargetCurrent = (tgt: number) => {
    if (tgt === -1) {
      const r = flight.getRocketReadout();
      setRocketSliders(r.pos, r.rot, r.scale);
    } else if (tgt === -2) {
      const s = getSunKeyframe(activeRef.current);
      setPlanetSliders(s.position, s.scale); // sun = position + scale (no rotation)
    } else {
      const pl = getPlanetKeyframe(tgt, activeRef.current);
      setPlanetSliders(pl.position, pl.scale);
    }
  };

  // Slide navigation (rocket): load that slide's keyframe; reframe the orbit
  // camera only when the canvas is on top.
  const loadSlide = (s: number) => {
    const kf = getRocketKeyframe(s);
    setRocketSliders(kf.pos, kf.rot, kf.scale);
    if (!flight.getTune().scrollerTop) {
      flight.loadCamera(kf.camPos ?? [0, 0.6, 6], kf.camLook ?? [0, 0, 0]);
    }
  };

  const [
    { tune, scroller, target, gizmo, slide, posX, posY, posZ, rotX, rotY, rotZ, scale, damp },
    set,
  ] = useControls("Vuelo (tune)", () => ({
    tune: { value: false, label: "tune mode" },
    scroller: { value: true, label: "scroller encima" },
    target: { value: -1, options: TARGETS },
    gizmo: { value: "translate", options: ["translate", "rotate", "scale"] },
    slide: { value: 0, min: 0, max: 11, step: 1, label: "ir a slide" },
    posX: { value: 0, min: -10, max: 10, step: 0.05 },
    posY: { value: 0, min: -10, max: 10, step: 0.05 },
    posZ: { value: 0, min: -10, max: 10, step: 0.05 },
    rotX: { value: 0, min: -180, max: 180, step: 1, label: "rotX° (cohete)" },
    rotY: { value: 0, min: -180, max: 180, step: 1, label: "rotY° (cohete)" },
    rotZ: { value: 0, min: -180, max: 180, step: 1, label: "rotZ° (cohete)" },
    scale: { value: 1, min: 0, max: 6, step: 0.05, label: "scale / radio" },
    loadSlide: button(() =>
      targetRef.current === -1 ? loadSlide(activeRef.current) : loadTargetCurrent(targetRef.current),
    ),
    copy: button(() => copyText(rocketLine(flight.getRocketReadout()))),
    "copy cam": button(() => copyText(`// Camara\n${camLine(flight.getCamReadout())}`)),
    "copy planet": button(() =>
      copyText(planetLine(targetRef.current, getPlanetKeyframe(targetRef.current, activeRef.current))),
    ),
    "copy sun": button(() => copyText(sunLine(getSunKeyframe(activeRef.current)))),
    damp: { value: flight.getDamp(), min: 1, max: 20, step: 0.5 },
  }));

  setRef.current = set as (v: Partial<SliderVals>) => void;
  targetRef.current = target;

  useEffect(() => {
    flight.setTune({ active: tune, slide, scrollerTop: scroller });
  }, [tune, slide, scroller]);

  // `ir a slide` jumps the scroller there (free-scroll still previews the flight)
  useEffect(() => {
    if (tune && scroller) flight.scrollToSlide(slide);
  }, [slide, tune, scroller]);

  useEffect(() => {
    flight.setTuneTarget(target);
  }, [target]);

  useEffect(() => {
    flight.setTuneMode(gizmo as TuneMode);
  }, [gizmo]);

  // Seed the sliders. On tune-on use the slide keyframe (the live readout isn't
  // ready yet); on a later target switch use the target's current pose so it
  // doesn't reset the scene.
  useEffect(() => {
    if (!tune) {
      prevTuneRef.current = false;
      return;
    }
    const justActivated = !prevTuneRef.current;
    prevTuneRef.current = true;
    if (justActivated) {
      activeRef.current = activeSlide();
      if (target === -1) loadSlide(activeRef.current);
      else loadTargetCurrent(target);
    } else {
      loadTargetCurrent(target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tune, target]);

  // sliders → live keyframe of the scrolled slide, for whatever is targeted.
  // Rocket also feeds setTuneTransform (the canvas-on-top gizmo path).
  useEffect(() => {
    if (!tune) return;
    if (target === -1) {
      const t: TuneTransform = {
        pos: [posX, posY, posZ],
        rot: [rotX * RAD, rotY * RAD, rotZ * RAD],
        scale,
      };
      flight.setTuneTransform(t);
      setRocketKeyframe(activeRef.current, t);
    } else if (target === -2) {
      setSunKeyframe(activeRef.current, { position: [posX, posY, posZ], scale });
      flight.touchBody();
    } else {
      setPlanetKeyframe(target, activeRef.current, { position: [posX, posY, posZ], scale });
      flight.touchBody();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posX, posY, posZ, rotX, rotY, rotZ, scale]);

  useEffect(() => {
    flight.setDamp(damp);
  }, [damp]);

  // poll: refresh the readout box + track the scrolled slide; when it changes,
  // reload the rocket sliders so they always edit the slide you're looking at.
  const [box, setBox] = useState("");
  useEffect(() => {
    if (!tune) return;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (t - last > 120) {
        const a = activeSlide();
        if (a !== activeRef.current) {
          activeRef.current = a;
          if (target === -1) {
            loadSlide(a); // rocket: that slide's keyframe (+ reframe cam in canvas-off)
          } else {
            // sun / planet: reload the slide's keyframe into the sliders…
            const bk = target === -2 ? getSunKeyframe(a) : getPlanetKeyframe(target, a);
            setPlanetSliders(bk.position, bk.scale);
            // …and reframe the orbit camera when the canvas is on top
            if (!flight.getTune().scrollerTop) {
              const kf = getRocketKeyframe(a);
              flight.loadCamera(kf.camPos ?? [0, 0.6, 6], kf.camLook ?? [0, 0, 0]);
            }
          }
        }
        if (target === -1) {
          setBox(`${rocketLine(flight.getRocketReadout())}\n// cam → ${camLine(flight.getCamReadout())}`);
        } else if (target === -2) {
          setBox(sunLine(getSunKeyframe(activeRef.current)));
        } else {
          setBox(planetLine(target, getPlanetKeyframe(target, activeRef.current)));
        }
        last = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tune, target]);

  if (!tune) return null;

  return (
    <pre
      style={{
        position: "fixed",
        left: 14,
        bottom: 14,
        zIndex: 60,
        margin: 0,
        padding: "10px 12px",
        maxWidth: "min(92vw,560px)",
        background: "rgba(7,6,15,.85)",
        border: "1px solid rgba(137,212,240,.4)",
        borderRadius: 8,
        color: "#cfe8f5",
        font: "12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace",
        whiteSpace: "pre-wrap",
        userSelect: "text",
        pointerEvents: "auto",
      }}
    >
      {box || "// mové los sliders…"}
    </pre>
  );
}
