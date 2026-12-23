"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useControls, button } from "leva";
import { flight, type TuneTransform } from "../../vm/flight-progress.store";
import {
  SLIDE_COUNT,
  ROCKET_CH,
  SUN_ID,
  BODIES,
  channelForTarget,
  wideFlight,
  phoneFlight,
  getPosKf,
  getRotKf,
  samplePos,
  sampleRot,
  updatePosKf,
  updateRotKf,
  type PosKf,
  type RotKf,
  type CamKf,
  type Flight,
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
  atmScale: number;
  atmPower: number;
  atmIntensity: number;
  atmHalo: number;
  atm2on: boolean;
  atm2Scale: number;
  atm2Power: number;
  atm2Intensity: number;
  atm2Halo: number;
}

type Vec3 = [number, number, number];

// target select: rocket (-1) + sun (-2) + active null (-3) + every registered
// body (BODIES index). The context menu / click-select set target -3 and the
// dropdown-sync effect pushes that value into leva.
const TARGETS: Record<string, number> = { rocket: -1, sun: -2, nulo: -3 };
BODIES.forEach((b, i) => {
  TARGETS[b.id] = i;
});

const f2 = (n: number) => n.toFixed(2);
const f3 = (n: number) => n.toFixed(3);
/** Keyframe TIMES keep 4 decimals (trimmed): f2 would merge keys that sit
 * <0.005 apart into exact duplicates on a copy→paste round-trip. */
const ft = (n: number) => String(+n.toFixed(4));
const arr2 = (v: readonly number[]) => `[${v.map((n) => f2(n)).join(", ")}]`;
const arr3 = (v: readonly number[]) => `[${v.map((n) => f3(n)).join(", ")}]`;

function copyText(s: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(s);
  console.log(s);
}

/** `interp`/`bez` emitted only when NOT the default (spline). */
const interpTxt = (k: { interp?: string; bez?: readonly number[] }) =>
  k.interp && k.interp !== "spline"
    ? `, interp: "${k.interp}"${k.interp === "bezier" && k.bez ? `, bez: [${k.bez.map((n) => +n.toFixed(3)).join(", ")}]` : ""}`
    : "";
const posKfLine = (k: PosKf) => `      { t: ${ft(k.t)}, pos: ${arr2(k.pos)}, scale: ${f2(k.scale)}${interpTxt(k)} },`;
const rotKfLine = (k: RotKf) => `      { t: ${ft(k.t)}, rot: ${arr3(k.rot)}${interpTxt(k)} },`;
const camKfLine = (k: CamKf) => `  { t: ${ft(k.t)}, pos: ${arr2(k.pos)}, look: ${arr2(k.look)}${interpTxt(k)} },`;

/** EVERY channel's property tracks of one flight, as paste-ready literals. */
function flightText(keys: Flight, tracksName: string, camName: string): string {
  const chans = [ROCKET_CH, SUN_ID, ...BODIES.map((b) => b.id)];
  const body = chans
    .map((ch) => {
      const pos = keys.pos[ch].map(posKfLine).join("\n");
      const rot = keys.rot[ch].map(rotKfLine).join("\n");
      return `  ${ch}: {\n    pos: [\n${pos}\n    ],\n    rot: [\n${rot}\n    ],\n  },`;
    })
    .join("\n");
  const cam = keys.cam.map(camKfLine).join("\n");
  return `export const ${tracksName}: Tracks = {\n${body}\n};\n\nexport const ${camName}: CamKfSeed[] = [\n${cam}\n];`;
}

/** BOTH flights, each under its own names, so that a copy made in a narrow window never
 * lands on the wide one. */
function timelineText(): string {
  const wide = flightText(wideFlight, "TRACKS", "CAM_TRACK");
  const phone = flightText(phoneFlight, "PHONE_TRACKS", "PHONE_CAM_TRACK");
  return `${wide}\n\n${phone}`;
}

function camLine(cam: { pos: Vec3; look: Vec3 }): string {
  return `pos: ${arr2(cam.pos)}, look: ${arr2(cam.look)}`;
}

/** Paste-ready <AtmosphereGlow> props for the selected target's atmosphere. */
function atmText(tgt: number): string {
  if (!(tgt === -2 || tgt >= 0)) return "// (target sin atmósfera)";
  const c = flight.getAtmo(tgt);
  const name = tgt === -2 ? "sun" : BODIES[tgt]?.id ?? `body ${tgt}`;
  const l1 = `scale={${f2(c.l1.scale)}} power={${f2(c.l1.power)}} intensity={${f2(c.l1.intensity)}} halo={${f2(c.l1.halo)}}`;
  const l2 = c.l2enabled
    ? `\natm2={{ scale: ${f2(c.l2.scale)}, power: ${f2(c.l2.power)}, intensity: ${f2(c.l2.intensity)}, halo: ${f2(c.l2.halo)} }}`
    : `\n// atm2: off`;
  return `// atmósfera (${name})\n${l1}${l2}`;
}

/**
 * Dev-only flight tuner.
 *
 * EVERYTHING is one timeline of self-contained keyframes (rocket + camera +
 * every body), driven by the bottom scrubber (FlightTimeline): pick a keyframe
 * diamond there to select it, and these sliders load the selected TARGET's pose
 * from that keyframe. With `scroller encima` OFF the canvas comes forward —
 * orbit the camera + drag the gizmo to author the selected keyframe (sliders
 * also work). Without a selected keyframe, body/rocket edits don't persist
 * (the readout says so). `copy` emits the whole timeline of both flights.
 */
export function FlightTuner() {
  const setRef = useRef<((v: Partial<SliderVals>) => void) | null>(null);
  const targetRef = useRef(-1);
  const selKf = useSyncExternalStore(flight.subscribeTune, flight.getSelectedKf, flight.getSelectedKf);

  // FULL precision on programmatic loads (no toFixed / no degree rounding): the
  // "sliders → keyframe" effect below fires on these set()s too, and the write-back
  // must be an exact identity (its equality guard then skips it) — rounding here
  // would re-quantize the keyframe on every select/load.
  const setPoseSliders = (pos: readonly number[], rotRad: readonly number[], scale: number) =>
    setRef.current?.({
      posX: pos[0],
      posY: pos[1],
      posZ: pos[2],
      rotX: rotRad[0] * DEG,
      rotY: rotRad[1] * DEG,
      rotZ: rotRad[2] * DEG,
      scale,
    });

  /** Load the selected target's pose into the sliders. With a keyframe selected
   * ON ONE OF ITS LANES the selected property comes from that keyframe and the
   * other property is sampled AT the keyframe's t (matching what the driver /
   * stepBody freeze on screen); with none, the interpolated pose at the current
   * progress (read-only preview — edits then persist nowhere). The CAMERA is
   * seeded by the driver itself (on cam-kf selection), so we never push a
   * camera here — doing so lands a frame late and could snap the camera back
   * while you're orbiting. */
  const loadTargetCurrent = (tgt: number) => {
    if (tgt === -3) {
      const n = flight.getNull(flight.getSelectedNull());
      if (n) setPoseSliders(n.pos, [0, 0, 0], 1);
      return;
    }
    const ch = channelForTarget(tgt);
    if (!ch) return;
    const sel = flight.getSelectedPropIn(ch);
    if (sel?.prop === "pos") {
      const kf = getPosKf(ch, sel.id);
      if (kf) setPoseSliders(kf.pos, sampleRot(ch, kf.t), kf.scale);
    } else if (sel?.prop === "rot") {
      const kf = getRotKf(ch, sel.id);
      if (kf) {
        const ps = samplePos(ch, kf.t);
        setPoseSliders(ps.pos, kf.rot, ps.scale);
      }
    } else if (tgt === -1) {
      const r = flight.getRocketReadout();
      setPoseSliders(r.pos, r.rot, r.scale);
    } else {
      const ps = samplePos(ch, flight.getProgress());
      setPoseSliders(ps.pos, sampleRot(ch, flight.getProgress()), ps.scale);
    }
  };

  /** Targets that own an atmosphere glow (sun + planets, NOT the rocket). */
  const hasAtmo = (tgt: number) => tgt === -2 || tgt >= 0;

  /** Load the selected target's atmosphere config (both layers) into the sliders.
   * Full precision (see setPoseSliders note): write-backs must be identities. */
  const loadAtmoSliders = (tgt: number) => {
    if (!hasAtmo(tgt)) return;
    const c = flight.getAtmo(tgt);
    setRef.current?.({
      atmScale: c.l1.scale,
      atmPower: c.l1.power,
      atmIntensity: c.l1.intensity,
      atmHalo: c.l1.halo,
      atm2on: c.l2enabled,
      atm2Scale: c.l2.scale,
      atm2Power: c.l2.power,
      atm2Intensity: c.l2.intensity,
      atm2Halo: c.l2.halo,
    });
  };

  const [
    {
      tune, scroller, snap, sun, target, nullIdx, slide,
      posX, posY, posZ, rotX, rotY, rotZ, scale,
      atmScale, atmPower, atmIntensity, atmHalo,
      atm2on, atm2Scale, atm2Power, atm2Intensity, atm2Halo, damp,
    },
    set,
  ] = useControls("Vuelo (tune)", () => ({
    tune: { value: false, label: "tune mode" },
    scroller: { value: true, label: "scroller encima" },
    snap: { value: flight.getSnapEnabled(), label: "snap scroll" },
    sun: { value: 2, options: { ridged: 0, flow: 1, plasma: 2 }, label: "sol (comparar)" },
    target: { value: -1, options: TARGETS },
    nullIdx: { value: 0, min: 0, step: 1, label: "nulo # (target=null)" },
    slide: { value: 0, min: 0, max: SLIDE_COUNT - 1, step: 1, label: "ir a slide (nav)" },
    // UNBOUNDED draggable numbers (no min/max): world positions go well beyond
    // ±10 (red planet x=-33, end-of-timeline kfs, …) — a bounded slider would
    // CLAMP programmatic loads and the write-back would teleport the object.
    posX: { value: 0, step: 0.05 },
    posY: { value: 0, step: 0.05 },
    posZ: { value: 0, step: 0.05 },
    rotX: { value: 0, min: -180, max: 180, step: 1, label: "rotX°" },
    rotY: { value: 0, min: -180, max: 180, step: 1, label: "rotY°" },
    rotZ: { value: 0, min: -180, max: 180, step: 1, label: "rotZ°" },
    scale: { value: 1, min: 0, step: 0.05, label: "scale / radio" },
    atmScale: { value: 1.7, min: 0, max: 6, step: 0.05, label: "atm: alcance (sun/planet)" },
    atmPower: { value: 3, min: 0.3, max: 8, step: 0.1, label: "atm: power" },
    atmIntensity: { value: 1.3, min: 0, max: 4, step: 0.05, label: "atm: intensidad" },
    atmHalo: { value: 0.35, min: 0, max: 1.5, step: 0.05, label: "atm: halo (cola)" },
    atm2on: { value: false, label: "atm2: 2da capa" },
    atm2Scale: { value: 3.2, min: 0, max: 6, step: 0.05, label: "atm2: alcance" },
    atm2Power: { value: 1.6, min: 0.3, max: 8, step: 0.1, label: "atm2: power" },
    atm2Intensity: { value: 0.5, min: 0, max: 4, step: 0.05, label: "atm2: intensidad" },
    atm2Halo: { value: 0.85, min: 0, max: 1.5, step: 0.05, label: "atm2: halo (cola)" },
    "copy atm": button(() => copyText(atmText(targetRef.current))),
    copy: button(() => copyText(timelineText())),
    "copy cam": button(() => copyText(`// Camara\n${camLine(flight.getCamReadout())}`)),
    damp: { value: flight.getDamp(), min: 1, max: 20, step: 0.5 },
  }));

  setRef.current = set as (v: Partial<SliderVals>) => void;
  targetRef.current = target;

  useEffect(() => {
    flight.setTune({ active: tune, slide, scrollerTop: scroller });
  }, [tune, slide, scroller]);

  // navigate to a slide ONLY when the slide control itself changes — NOT when
  // toggling the scroller, which must keep the timeline put.
  const prevSlideRef = useRef(slide);
  useEffect(() => {
    if (tune && scroller && slide !== prevSlideRef.current) flight.scrollToSlide(slide);
    prevSlideRef.current = slide;
  }, [slide, tune, scroller]);

  useEffect(() => {
    flight.setTuneTarget(target);
  }, [target]);

  // Keep the leva `target` dropdown in sync when the store target changes
  // elsewhere (context menu "add null", canvas click-select).
  const storeTarget = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  useEffect(() => {
    if (storeTarget !== targetRef.current) {
      (set as (v: Record<string, unknown>) => void)({ target: storeTarget });
    }
  }, [storeTarget, set]);

  // `nulo #` selector picks which null is the active one (target = null).
  useEffect(() => {
    flight.setSelectedNull(nullIdx);
    if (targetRef.current === -3) loadTargetCurrent(-3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nullIdx]);

  // reflect a store-side null selection (context menu adds + selects) into leva
  const storeSelNull = useSyncExternalStore(flight.subscribeTune, flight.getSelectedNull, flight.getSelectedNull);
  useEffect(() => {
    if (storeSelNull >= 0 && storeSelNull !== nullIdx) {
      (set as (v: Record<string, unknown>) => void)({ nullIdx: storeSelNull });
    }
  }, [storeSelNull, nullIdx, set]);

  // gizmo drag ended → re-sync the sliders from the just-persisted keyframe, so a
  // later single-slider edit doesn't write stale axes back over the gizmo pose.
  // (Loads are full-precision identities → the write effect's guard skips them.)
  const gizmoSync = useSyncExternalStore(flight.subscribeTune, flight.getGizmoSync, flight.getGizmoSync);
  useEffect(() => {
    if (!tune || gizmoSync === 0) return;
    loadTargetCurrent(targetRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gizmoSync]);

  useEffect(() => {
    flight.setSnapEnabled(snap);
  }, [snap]);

  useEffect(() => {
    flight.setSunVariant(sun);
  }, [sun]);

  // bottom scrubber changed the selected keyframe → reload the TARGET's pose
  // when that keyframe sits on the target's lane (rocket and bodies alike).
  useEffect(() => {
    if (tune && target !== -3) loadTargetCurrent(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selKf, tune, scroller, target]);

  // seed sliders on tune-on / target switch
  useEffect(() => {
    if (!tune) return;
    loadTargetCurrent(target);
    loadAtmoSliders(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tune, target]);

  // sliders → the selected target's pose INSIDE the selected keyframe.
  // IDENTITY GUARD: programmatic loads (kf select, target switch, scroller
  // toggle) round-trip through this effect with the keyframe's own values.
  // Writing them back would bump versions (touchBody / tuneVersion → the driver
  // re-applies a stale transform on canvas re-entry) and, before loads were
  // full-precision, re-quantized the keyframe. Skip when the slider values
  // already equal the target's source of truth — only real user edits pass.
  useEffect(() => {
    if (!tune) return;
    const eq = (a: number, b: number) => Math.abs(a - b) < 1e-6;
    const eqPos = (p: readonly number[]) => eq(posX, p[0]) && eq(posY, p[1]) && eq(posZ, p[2]);
    const eqRot = (r: readonly number[]) =>
      eq(rotX * RAD, r[0]) && eq(rotY * RAD, r[1]) && eq(rotZ * RAD, r[2]);
    if (target === -3) {
      // a null: sliders move the currently-selected null
      const n = flight.getNull(flight.getSelectedNull());
      if (n && eqPos(n.pos)) return;
      flight.setNullPos(flight.getSelectedNull(), [posX, posY, posZ]);
      return;
    }
    const ch = channelForTarget(target);
    if (!ch) return;
    const sel = flight.getSelectedPropIn(ch);
    if (!sel || sel.prop === "cam") return; // no key on this lane → nothing to author
    // compare ONLY the selected property (the other one is a sampled preview —
    // writing it anywhere is impossible and it must not defeat the guard)
    if (sel.prop === "pos") {
      const cur = getPosKf(ch, sel.id);
      if (cur && eqPos(cur.pos) && eq(scale, cur.scale)) return; // load round-trip
    } else {
      const cur = getRotKf(ch, sel.id);
      if (cur && eqRot(cur.rot)) return; // load round-trip
    }
    if (target === -1) {
      // rocket: feed the gizmo path; the driver persists the SELECTED property
      flight.setTuneTransform({
        pos: [posX, posY, posZ],
        rot: [rotX * RAD, rotY * RAD, rotZ * RAD],
        scale,
      } as TuneTransform);
    } else if (sel.prop === "pos") {
      updatePosKf(ch, sel.id, { pos: [posX, posY, posZ], scale });
      flight.touchBody();
    } else {
      updateRotKf(ch, sel.id, { rot: [rotX * RAD, rotY * RAD, rotZ * RAD] });
      flight.touchBody();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posX, posY, posZ, rotX, rotY, rotZ, scale]);

  // atm layer-1 sliders → the selected target's primary atmosphere
  useEffect(() => {
    if (!tune || !hasAtmo(target)) return;
    flight.setAtmoLayer(target, 1, { scale: atmScale, power: atmPower, intensity: atmIntensity, halo: atmHalo });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atmScale, atmPower, atmIntensity, atmHalo]);

  // atm layer-2 sliders → the selected target's second atmosphere
  useEffect(() => {
    if (!tune || !hasAtmo(target)) return;
    flight.setAtmoLayer(target, 2, { scale: atm2Scale, power: atm2Power, intensity: atm2Intensity, halo: atm2Halo });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atm2Scale, atm2Power, atm2Intensity, atm2Halo]);

  // atm layer-2 on/off toggle
  useEffect(() => {
    if (!tune || !hasAtmo(target)) return;
    flight.setAtmoEnabled(target, atm2on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atm2on]);

  useEffect(() => {
    flight.setDamp(damp);
  }, [damp]);

  // poll: refresh the readout box
  const [box, setBox] = useState("");
  useEffect(() => {
    if (!tune) return;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 120) {
        const s = flight.getSelectedKf();
        const tag = s ? `kf ${s.ch}·${s.prop} #${s.id}` : "sin kf (timeline ↓: ＋)";
        const head = `// progreso=${f2(flight.getProgress())}  ${tag}`;
        if (target === -1) {
          setBox(`${head}\n// cam → ${camLine(flight.getCamReadout())}`);
        } else if (target === -3) {
          const nl = flight.getNull(flight.getSelectedNull());
          setBox(nl ? `${head}\n// Nulo #${nl.id}\nlook: ${arr2(nl.pos)}` : `${head}\n// (sin nulo seleccionado)`);
        } else {
          const ch = channelForTarget(target);
          const sel = ch ? flight.getSelectedPropIn(ch) : null;
          let line = "";
          if (ch && sel?.prop === "pos") {
            const k = getPosKf(ch, sel.id);
            if (k) line = `{ t: ${f2(k.t)}, pos: ${arr2(k.pos)}, scale: ${f2(k.scale)} },`;
          } else if (ch && sel?.prop === "rot") {
            const k = getRotKf(ch, sel.id);
            if (k) line = `{ t: ${f2(k.t)}, rot: ${arr3(k.rot)} },`;
          }
          setBox(
            line
              ? `${head}\n// ${ch}·${sel!.prop} @ kf #${sel!.id}\n${line}`
              : `${head}\n// ${ch ?? "?"}: seleccioná un keyframe EN SUS carriles para editar`,
          );
        }
        last = now;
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
        // sit right ABOVE the timeline bar, whatever its current height
        bottom: "calc(var(--fl-timeline-h, 70px) + 12px)",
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
