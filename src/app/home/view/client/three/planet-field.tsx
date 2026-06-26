"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { flight } from "../../../vm/flight-progress.store";
import { PLANETS, type PlanetDef } from "./flight-keyframes";

// Shared 3-step toon ramp (same idea as the rocket body material).
const gradientMap = (() => {
  const t = new THREE.DataTexture(new Uint8Array([0, 128, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

/** smoothstep falloff: full at d=0, gone by d≈1.2 (d = |progress - slide|). */
function falloff(d: number): number {
  const x = Math.min(1, Math.max(0, 1 - d / 1.2));
  return x * x * (3 - 2 * x);
}

const r2 = (n: number) => +n.toFixed(2);

/**
 * Placeholder 3D planets (toon spheres) until the premium GLB planets land.
 * Each fades in/out by scroll proximity so the rocket passes in front of / behind
 * them. In dev tune mode the selected planet stays fully visible and gets a drag
 * gizmo; its live position + radius is published for the tuner readout.
 */
export function PlanetField({ planets = PLANETS }: { planets?: PlanetDef[] }) {
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const mode = useSyncExternalStore(flight.subscribeTune, flight.getTuneMode, flight.getTuneMode);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useFrame(() => {
    const p = flight.getProgress();
    planets.forEach((pl, i) => {
      const m = meshes.current[i];
      if (!m) return;
      const selected = tune.active && target === i;
      const o = selected ? 1 : falloff(Math.abs(p - pl.slide));
      (m.material as THREE.MeshToonMaterial).opacity = o;
      m.visible = o > 0.01;
      if (selected) {
        flight.setPlanetReadout(
          i,
          [r2(m.position.x), r2(m.position.y), r2(m.position.z)],
          r2(pl.radius * m.scale.x),
        );
      }
    });
  });

  const canvasOnTop = tune.active && !tune.scrollerTop;

  return (
    <group>
      {planets.map((pl, i) => (
        <mesh
          key={pl.slide}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          position={pl.position}
        >
          <sphereGeometry args={[pl.radius, 48, 48]} />
          <meshToonMaterial color={pl.color} gradientMap={gradientMap} transparent opacity={0} />
        </mesh>
      ))}
      {canvasOnTop && mounted && target >= 0 && meshes.current[target] && (
        <TransformControls object={meshes.current[target]!} mode={mode} />
      )}
    </group>
  );
}
