"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { getSunKeyframe, setSunKeyframe } from "./flight-keyframes";
import { flight } from "../../../vm/flight-progress.store";

/**
 * The scene sun: the key directional light (lit FROM the sun's position) plus a
 * visible bright sphere at that position. Per-slide keyframed — interpolates
 * with the scroll, like the rocket.
 *
 * Tune mode (target = sun): canvas on top → a drag gizmo authors the current
 * slide's keyframe (numeric sliders apply version-gated, so they coexist).
 */
export function Sun() {
  const light = useRef<THREE.DirectionalLight>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const mode = useSyncExternalStore(flight.subscribeTune, flight.getTuneMode, flight.getTuneMode);
  const space = useSyncExternalStore(flight.subscribeTune, flight.getTuneSpace, flight.getTuneSpace);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const lastV = useRef(-1);

  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const p = flight.getProgress();
    const selected = tune.active && target === -2;
    const gizmoMode = tune.active && !tune.scrollerTop; // canvas on top

    if (selected && gizmoMode) {
      // Canvas-on-top authoring: the gizmo owns the mesh; sliders apply only on
      // change. Write the live transform back into the current slide's keyframe.
      const slide = Math.round(p);
      const v = flight.getBodyVersion();
      if (v !== lastV.current) {
        const kf = getSunKeyframe(slide);
        m.position.set(kf.position[0], kf.position[1], kf.position[2]);
        m.scale.setScalar(kf.scale);
        lastV.current = v;
      }
      setSunKeyframe(slide, {
        position: [m.position.x, m.position.y, m.position.z],
        scale: m.scale.x,
      });
    } else {
      // interpolate the keyframes with the scroll
      const i = Math.floor(p);
      const f = p - i;
      const a = getSunKeyframe(i);
      const b = getSunKeyframe(i + 1);
      const lerp = (x: number, y: number) => x + (y - x) * f;
      m.position.set(
        lerp(a.position[0], b.position[0]),
        lerp(a.position[1], b.position[1]),
        lerp(a.position[2], b.position[2]),
      );
      m.scale.setScalar(lerp(a.scale, b.scale));
    }

    light.current?.position.copy(m.position);
  });

  const showGizmo = tune.active && !tune.scrollerTop && target === -2 && mounted && !!mesh.current;

  return (
    <>
      <directionalLight ref={light} intensity={4} />
      <mesh ref={mesh}>
        <sphereGeometry args={[1, 32, 32]} />
        {/* unlit bright material so it reads as a glowing sun */}
        <meshBasicMaterial color="#ffd27f" toneMapped={false} />
      </mesh>
      {showGizmo && <TransformControls object={mesh.current!} mode={mode} space={space} />}
    </>
  );
}
