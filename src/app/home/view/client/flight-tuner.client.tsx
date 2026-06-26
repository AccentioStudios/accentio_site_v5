"use client";

import { useEffect, useRef, useState } from "react";
import { useControls, button } from "leva";
import { flight, type TuneMode, type TuneTransform } from "../../vm/flight-progress.store";
import { FLIGHT, PLANETS } from "./three/flight-keyframes";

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

// target select: rocket (-1) + each placeholder planet
const TARGETS: Record<string, number> = { rocket: -1 };
PLANETS.forEach((p, i) => {
  TARGETS[`planet ${i} (S${p.slide + 1})`] = i;
});

const f2 = (n: number) => n.toFixed(2);
const f3 = (n: number) => n.toFixed(3);

function copyText(s: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(s);
  // eslint-disable-next-line no-console
  console.log(s);
}

/** Rocket keyframe line from a live transform (rotation is radians). */
function rocketLine(t: TuneTransform, slide: number): string {
  return (
    `// S${slide + 1}   rot°: [${Math.round(t.rot[0] * DEG)}, ${Math.round(t.rot[1] * DEG)}, ${Math.round(t.rot[2] * DEG)}]\n` +
    `{ pos: [${f2(t.pos[0])}, ${f2(t.pos[1])}, ${f2(t.pos[2])}], ` +
    `rot: [${f3(t.rot[0])}, ${f3(t.rot[1])}, ${f3(t.rot[2])}], scale: ${f2(t.scale)} },`
  );
}

/** Planet def line from a live planet read. */
function planetLine(pr: { idx: number; pos: Vec3; radius: number }): string {
  if (pr.idx < 0 || pr.idx >= PLANETS.length) return "// (sin planeta seleccionado)";
  const def = PLANETS[pr.idx];
  return (
    `// planet ${pr.idx} (S${def.slide + 1})\n` +
    `{ slide: ${def.slide}, position: [${f2(pr.pos[0])}, ${f2(pr.pos[1])}, ${f2(pr.pos[2])}], ` +
    `radius: ${f2(pr.radius)}, color: "${def.color}" },`
  );
}

function camLine(cam: { pos: Vec3; look: Vec3 }): string {
  const a = (v: Vec3) => `[${v[0]}, ${v[1]}, ${v[2]}]`;
  return `camPos: ${a(cam.pos)}, camLook: ${a(cam.look)}`;
}

/**
 * Dev-only flight tuner.
 *
 * `tune mode` ON. `scroller encima` OFF → the canvas comes to the front so you
 * can drag. Pick a `target` (rocket or a planet) and a `gizmo` mode; drag the
 * gizmo in the scene, orbit with empty-space drag. Rocket also has numeric
 * sliders. The bottom-left box shows the paste-ready line for the current
 * target; `copy` / `copy cam` / `copy planet` put it on the clipboard.
 */
export function FlightTuner() {
  const setRef = useRef<((v: Partial<SliderVals>) => void) | null>(null);
  const slideRef = useRef(0);

  const loadIntoSliders = (i: number) => {
    const kf = FLIGHT[Math.max(0, Math.min(i, FLIGHT.length - 1))];
    setRef.current?.({
      posX: +kf.pos[0].toFixed(2),
      posY: +kf.pos[1].toFixed(2),
      posZ: +kf.pos[2].toFixed(2),
      rotX: Math.round(kf.rot[0] * DEG),
      rotY: Math.round(kf.rot[1] * DEG),
      rotZ: Math.round(kf.rot[2] * DEG),
      scale: kf.scale < 0.05 ? 0.6 : +kf.scale.toFixed(2),
    });
    flight.loadCamera(kf.camPos ?? [0, 0.6, 6], kf.camLook ?? [0, 0, 0]);
  };

  const [
    { tune, scroller, target, gizmo, slide, posX, posY, posZ, rotX, rotY, rotZ, scale, damp },
    set,
  ] = useControls("Vuelo (tune)", () => ({
    tune: { value: false, label: "tune mode" },
    scroller: { value: true, label: "scroller encima" },
    target: { value: -1, options: TARGETS },
    gizmo: { value: "translate", options: ["translate", "rotate", "scale"] },
    slide: { value: 0, min: 0, max: 11, step: 1 },
    posX: { value: 0, min: -10, max: 10, step: 0.05 },
    posY: { value: 0, min: -10, max: 10, step: 0.05 },
    posZ: { value: 0, min: -10, max: 10, step: 0.05 },
    rotX: { value: 0, min: -180, max: 180, step: 1, label: "rotX°" },
    rotY: { value: 0, min: -180, max: 180, step: 1, label: "rotY°" },
    rotZ: { value: 0, min: -180, max: 180, step: 1, label: "rotZ°" },
    scale: { value: 1, min: 0, max: 5, step: 0.05 },
    loadSlide: button(() => loadIntoSliders(slideRef.current)),
    copy: button(() => copyText(rocketLine(flight.getRocketReadout(), slideRef.current))),
    "copy cam": button(() => copyText(camLine(flight.getCamReadout()))),
    "copy planet": button(() => copyText(planetLine(flight.getPlanetReadout()))),
    damp: { value: 6, min: 1, max: 20, step: 0.5 },
  }));

  setRef.current = set as (v: Partial<SliderVals>) => void;
  slideRef.current = slide;

  useEffect(() => {
    flight.setTune({ active: tune, slide, scrollerTop: scroller });
  }, [tune, slide, scroller]);

  useEffect(() => {
    flight.setTuneTarget(target);
  }, [target]);

  useEffect(() => {
    flight.setTuneMode(gizmo as TuneMode);
  }, [gizmo]);

  useEffect(() => {
    if (tune) loadIntoSliders(slide);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tune, slide]);

  useEffect(() => {
    flight.setTuneTransform({
      pos: [posX, posY, posZ],
      rot: [rotX * RAD, rotY * RAD, rotZ * RAD],
      scale,
    });
  }, [posX, posY, posZ, rotX, rotY, rotZ, scale]);

  useEffect(() => {
    flight.setDamp(damp);
  }, [damp]);

  // poll live readouts so the box stays current while dragging the gizmo
  const [box, setBox] = useState("");
  useEffect(() => {
    if (!tune) return;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (t - last > 120) {
        if (target < 0) {
          setBox(`${rocketLine(flight.getRocketReadout(), slideRef.current)}\n// cam → ${camLine(flight.getCamReadout())}`);
        } else {
          setBox(planetLine(flight.getPlanetReadout()));
        }
        last = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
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
      {box || "// arrastra el gizmo…"}
    </pre>
  );
}
