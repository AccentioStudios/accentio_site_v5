"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useControls, button } from "leva";
import { flight, type TuneMode, type TuneSpace, type TuneTransform } from "../../vm/flight-progress.store";
import {
  SLIDE_COUNT,
  PLANETS,
  getRocketTimeline,
  getRocketKfById,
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
const arr2 = (v: readonly number[]) => `[${v.map((n) => f2(n)).join(", ")}]`;
const arr3 = (v: readonly number[]) => `[${v.map((n) => f3(n)).join(", ")}]`;

/** The slide currently under the scroll (for planet/sun per-slide editing). */
const activeSlide = () => Math.max(0, Math.min(Math.round(flight.getProgress()), SLIDE_COUNT - 1));

function copyText(s: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(s);
  // eslint-disable-next-line no-console
  console.log(s);
}

/** The whole rocket timeline as a paste-ready ROCKET_TIMELINE literal. */
function timelineText(): string {
  const body = getRocketTimeline()
    .map((k) => {
      const cam =
        k.camPos && k.camLook ? `, camPos: ${arr2(k.camPos)}, camLook: ${arr2(k.camLook)}` : "";
      return `  { t: ${f2(k.t)}, pos: ${arr2(k.pos)}, rot: ${arr3(k.rot)}, scale: ${f2(k.scale)}${cam} },`;
    })
    .join("\n");
  return `export const ROCKET_TIMELINE: RocketKeyframe[] = [\n${body}\n];`;
}

function planetLine(p: number, kf: { position: Vec3; scale: number }): string {
  if (p < 0 || p >= PLANETS.length) return "// (sin planeta seleccionado)";
  return (
    `// planet ${p}\n` +
    `{ position: ${arr2(kf.position)}, scale: ${f2(kf.scale)}, color: "${getPlanetColor(p)}" },`
  );
}

function sunLine(s: { position: Vec3; scale: number }): string {
  return `// Sol\n{ position: ${arr2(s.position)}, scale: ${f2(s.scale)} },`;
}

function camLine(cam: { pos: Vec3; look: Vec3 }): string {
  return `camPos: ${arr2(cam.pos)}, camLook: ${arr2(cam.look)}`;
}

/**
 * Dev-only flight tuner.
 *
 * Rocket is a TIMELINE driven by the bottom scrubber (FlightTimeline): pick a
 * keyframe diamond there to select it, and these sliders load it. With `scroller
 * encima` OFF the canvas comes forward — orbit the camera + drag the gizmo to
 * author the selected keyframe (sliders also work). `copy` emits the whole
 * timeline. Planets / sun stay per-slide (edited at the slide you're scrolled to).
 */
export function FlightTuner() {
  const setRef = useRef<((v: Partial<SliderVals>) => void) | null>(null);
  const targetRef = useRef(-1);
  const activeRef = useRef(0); // scrolled slide (planet/sun)
  const prevTuneRef = useRef(false);
  const selId = useSyncExternalStore(
    flight.subscribeTune,
    flight.getSelectedRocketKf,
    flight.getSelectedRocketKf,
  );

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
      scale: +scale.toFixed(2),
    });

  /** Load the keyframe currently selected in the bottom scrubber into the sliders. */
  const loadSelectedRocket = () => {
    const id = flight.getSelectedRocketKf();
    const kf = id >= 0 ? getRocketKfById(id) : undefined;
    if (kf) {
      setRocketSliders(kf.pos, kf.rot, kf.scale);
      if (!flight.getTune().scrollerTop) flight.loadCamera(kf.camPos ?? [0, 0.6, 6], kf.camLook ?? [0, 0, 0]);
    }
  };

  const loadTargetCurrent = (tgt: number) => {
    if (tgt === -1) {
      const r = flight.getRocketReadout();
      setRocketSliders(r.pos, r.rot, r.scale);
    } else if (tgt === -2) {
      const s = getSunKeyframe(activeRef.current);
      setPlanetSliders(s.position, s.scale);
    } else {
      const pl = getPlanetKeyframe(tgt, activeRef.current);
      setPlanetSliders(pl.position, pl.scale);
    }
  };

  const [
    { tune, scroller, snap, target, gizmo, space, slide, posX, posY, posZ, rotX, rotY, rotZ, scale, damp },
    set,
  ] = useControls("Vuelo (tune)", () => ({
    tune: { value: false, label: "tune mode" },
    scroller: { value: true, label: "scroller encima" },
    snap: { value: flight.getSnapEnabled(), label: "snap scroll" },
    target: { value: -1, options: TARGETS },
    gizmo: { value: "translate", options: ["translate", "rotate", "scale"] },
    space: { value: "world", options: ["world", "local"], label: "ejes (world/local)" },
    slide: { value: 0, min: 0, max: SLIDE_COUNT - 1, step: 1, label: "ir a slide (planet/sun)" },
    posX: { value: 0, min: -10, max: 10, step: 0.05 },
    posY: { value: 0, min: -10, max: 10, step: 0.05 },
    posZ: { value: 0, min: -10, max: 10, step: 0.05 },
    rotX: { value: 0, min: -180, max: 180, step: 1, label: "rotX° (cohete)" },
    rotY: { value: 0, min: -180, max: 180, step: 1, label: "rotY° (cohete)" },
    rotZ: { value: 0, min: -180, max: 180, step: 1, label: "rotZ° (cohete)" },
    scale: { value: 1, min: 0, max: 6, step: 0.05, label: "scale / radio" },
    copy: button(() => copyText(timelineText())),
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

  // navigate to a slide ONLY when the slide control itself changes (planet/sun
  // editing) — NOT when toggling the scroller, which must keep the timeline put.
  const prevSlideRef = useRef(slide);
  useEffect(() => {
    if (tune && scroller && slide !== prevSlideRef.current) flight.scrollToSlide(slide);
    prevSlideRef.current = slide;
  }, [slide, tune, scroller]);

  useEffect(() => {
    flight.setTuneTarget(target);
  }, [target]);

  useEffect(() => {
    flight.setTuneMode(gizmo as TuneMode);
  }, [gizmo]);

  useEffect(() => {
    flight.setTuneSpace(space as TuneSpace);
  }, [space]);

  useEffect(() => {
    flight.setSnapEnabled(snap);
  }, [snap]);

  // bottom scrubber changed the selected keyframe → load it into the sliders
  useEffect(() => {
    if (tune && target === -1) loadSelectedRocket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selId, tune, scroller, target]);

  // seed sliders on tune-on / target switch
  useEffect(() => {
    if (!tune) {
      prevTuneRef.current = false;
      return;
    }
    prevTuneRef.current = true;
    activeRef.current = activeSlide();
    if (target === -1) loadSelectedRocket();
    else loadTargetCurrent(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tune, target]);

  // sliders → live keyframe of whatever is targeted
  useEffect(() => {
    if (!tune) return;
    if (target === -1) {
      // rocket: feed the gizmo path; the driver persists into the selected kf
      flight.setTuneTransform({
        pos: [posX, posY, posZ],
        rot: [rotX * RAD, rotY * RAD, rotZ * RAD],
        scale,
      } as TuneTransform);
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

  // poll: refresh the readout box; track the scrolled slide for planet/sun
  const [box, setBox] = useState("");
  useEffect(() => {
    if (!tune) return;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 120) {
        const a = activeSlide();
        if (a !== activeRef.current && target !== -1) {
          activeRef.current = a;
          const bk = target === -2 ? getSunKeyframe(a) : getPlanetKeyframe(target, a);
          setPlanetSliders(bk.position, bk.scale);
        }
        if (target === -1) {
          const id = flight.getSelectedRocketKf();
          const n = getRocketTimeline().length;
          const tag = id >= 0 ? `kf #${id}` : "sin kf (timeline ↓: ＋)";
          setBox(
            `// progreso=${f2(flight.getProgress())}  ${tag}  (${n} keyframes)\n` +
              `// cam → ${camLine(flight.getCamReadout())}`,
          );
        } else if (target === -2) {
          setBox(sunLine(getSunKeyframe(activeRef.current)));
        } else {
          setBox(planetLine(target, getPlanetKeyframe(target, activeRef.current)));
        }
        last = now;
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
        bottom: 78,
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
