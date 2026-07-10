"use client";

import { useMemo, useRef, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PlanetRed } from "@/app/_three/planet-red";
import { PlanetBlue } from "@/app/_three/planet-blue";
import { flight } from "../../../vm/flight-progress.store";
import { BODIES, type BodyDef } from "./flight-keyframes";
import { stepBody } from "./body-authoring";

// Shared 3-step toon ramp (same idea as the rocket body material).
const gradientMap = (() => {
  const t = new THREE.DataTexture(new Uint8Array([0, 128, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

/**
 * The keyframed bodies other than the sun (placeholder 3D planets today;
 * asteroids/rocks tomorrow — they render from the `BODIES` registry, so adding
 * a body there makes it appear, animate, and become editable). Each body's pose
 * is snapshotted INSIDE every timeline keyframe and interpolates with the
 * scroll, exactly like the rocket. Always fully visible — the moving camera
 * does the fly-by.
 *
 * PROD-lean: no drei gizmo here. In dev tune mode each body registers its
 * Object3D (`registerBody`) so the dev-only authoring chunk can hang a
 * TransformControls on it; when that gizmo owns the mesh AND a keyframe is
 * selected, this yields (skips the scroll interpolation) and persists the
 * dragged transform into that keyframe's snapshot. Clicking a body in tune
 * mode selects it as the target.
 */
export function PlanetField({ bodies = BODIES }: { bodies?: BodyDef[] }) {
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const tool = useSyncExternalStore(flight.subscribeTune, flight.getTool, flight.getTool);
  // re-render when any atmosphere config changes (tuner edits)
  useSyncExternalStore(flight.subscribeTune, flight.getAtmoVersion, flight.getAtmoVersion);

  // shared seed key (only one body is ever the gizmo target; `stepBody`
  // namespaces it per body via its id)
  const authKey = useRef("");

  useFrame(() => {
    const p = flight.getProgress();
    const ownable =
      tune.active && !tune.scrollerTop && (tool === "translate" || tool === "rotate" || tool === "scale");
    bodies.forEach((def, idx) => {
      const m = flight.getBody(idx);
      if (!m) return;
      stepBody({
        obj: m,
        owning: ownable && target === idx,
        sel: flight.getSelectedPropIn(def.id), // keyframe on THIS body's lanes
        progress: p,
        bodyId: def.id,
        authKey,
      });
    });
  });

  // stable per-index ref callbacks → each body registers once (not every render)
  const setBodyRefs = useMemo(
    () => bodies.map((_, idx) => (el: THREE.Object3D | null) => flight.registerBody(idx, el)),
    [bodies],
  );

  return (
    <group>
      {bodies.map((def, idx) =>
        def.model ? (
          // procedural planet (animated via the wrapping group's transform)
          <group key={def.id} ref={setBodyRefs[idx]}>
            {def.model === "red" ? (
              <PlanetRed atmo={flight.getAtmoProps(idx)} />
            ) : (
              <PlanetBlue atmo={flight.getAtmoProps(idx)} />
            )}
          </group>
        ) : (
          <mesh key={def.id} ref={setBodyRefs[idx]}>
            <sphereGeometry args={[1, 48, 48]} />
            <meshToonMaterial color={def.color} gradientMap={gradientMap} />
          </mesh>
        ),
      )}
    </group>
  );
}
