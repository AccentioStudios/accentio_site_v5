"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { PlanetRed } from "@/app/_three/planet-red";
import { PlanetBlue } from "@/app/_three/planet-blue";
import { flight } from "../../../vm/flight-progress.store";
import { PLANETS, getPlanetKeyframe, setPlanetKeyframe, type PlanetDef } from "./flight-keyframes";

// Shared 3-step toon ramp (same idea as the rocket body material).
const gradientMap = (() => {
  const t = new THREE.DataTexture(new Uint8Array([0, 128, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

/**
 * Placeholder 3D planets (toon spheres) until the premium GLB planets land.
 * Per-slide keyframed (position + scale): each planet interpolates with the
 * scroll, like the rocket. Always fully visible — the moving camera does the
 * fly-by.
 *
 * Tune mode (target = a planet): canvas on top → a drag gizmo authors the
 * current slide's keyframe (numeric sliders apply version-gated, so they coexist).
 */
export function PlanetField({ planets = PLANETS }: { planets?: PlanetDef[] }) {
  const meshes = useRef<(THREE.Object3D | null)[]>([]);
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const mode = useSyncExternalStore(flight.subscribeTune, flight.getTuneMode, flight.getTuneMode);
  const space = useSyncExternalStore(flight.subscribeTune, flight.getTuneSpace, flight.getTuneSpace);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const lastV = useRef(-1);

  useFrame(() => {
    const p = flight.getProgress();
    const gizmoMode = tune.active && !tune.scrollerTop; // canvas on top
    const i = Math.floor(p);
    const f = p - i;
    const lerp = (x: number, y: number) => x + (y - x) * f;

    planets.forEach((_, idx) => {
      const m = meshes.current[idx];
      if (!m) return;
      const selected = tune.active && target === idx;

      if (selected && gizmoMode) {
        // Canvas-on-top authoring: the gizmo owns the mesh; sliders apply only on
        // change. Write the live transform back into the current slide's keyframe.
        const slide = Math.round(p);
        const v = flight.getBodyVersion();
        if (v !== lastV.current) {
          const kf = getPlanetKeyframe(idx, slide);
          m.position.set(kf.position[0], kf.position[1], kf.position[2]);
          m.scale.setScalar(kf.scale);
          lastV.current = v;
        }
        setPlanetKeyframe(idx, slide, {
          position: [m.position.x, m.position.y, m.position.z],
          scale: m.scale.x,
        });
      } else {
        // interpolate the keyframes with the scroll
        const a = getPlanetKeyframe(idx, i);
        const b = getPlanetKeyframe(idx, i + 1);
        m.position.set(
          lerp(a.position[0], b.position[0]),
          lerp(a.position[1], b.position[1]),
          lerp(a.position[2], b.position[2]),
        );
        m.scale.setScalar(lerp(a.scale, b.scale));
      }
    });
  });

  const canvasOnTop = tune.active && !tune.scrollerTop;

  return (
    <group>
      {planets.map((pl, idx) =>
        pl.model ? (
          // procedural planet (animated via the wrapping group's transform)
          <group
            key={idx}
            ref={(el) => {
              meshes.current[idx] = el;
            }}
          >
            {pl.model === "red" ? <PlanetRed /> : <PlanetBlue />}
          </group>
        ) : (
          <mesh
            key={idx}
            ref={(el) => {
              meshes.current[idx] = el;
            }}
          >
            <sphereGeometry args={[1, 48, 48]} />
            <meshToonMaterial color={pl.color} gradientMap={gradientMap} />
          </mesh>
        ),
      )}
      {canvasOnTop && mounted && target >= 0 && meshes.current[target] && (
        <TransformControls object={meshes.current[target]!} mode={mode} space={space} />
      )}
    </group>
  );
}
