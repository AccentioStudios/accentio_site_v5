"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SunBody } from "@/app/_three/sun-body";
import { SunBodyFlow } from "@/app/_three/sun-body-flow";
import { SunBodyPlasma } from "@/app/_three/sun-body-plasma";
import { SUN_ID } from "./flight-keyframes";
import { flight } from "../../../vm/flight-progress.store";
import { stepBody } from "./body-authoring";

/**
 * The scene sun: the procedural <SunBody> (emissive + solar activity + glow) AND
 * the scene's key directional light, placed at the sun's position so the light
 * literally comes FROM the sun. Its pose is snapshotted inside every timeline
 * keyframe ("sun") and interpolates with the scroll, like the planets.
 *
 * PROD-lean: no drei gizmo here. In dev tune mode the sun registers its group
 * (`registerBody(-2)`) so the dev-only authoring chunk can hang a gizmo on it;
 * when the gizmo owns it AND a keyframe is selected, this yields (skips
 * interpolation) and persists the dragged transform into that keyframe's
 * snapshot. Clicking the sun selects it.
 */
export function Sun() {
  const light = useRef<THREE.DirectionalLight>(null);
  const body = useRef<THREE.Group>(null);
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const tool = useSyncExternalStore(flight.subscribeTune, flight.getTool, flight.getTool);
  const variant = useSyncExternalStore(flight.subscribeTune, flight.getSunVariant, flight.getSunVariant);
  // re-render when the sun's atmosphere config changes (tuner edits)
  useSyncExternalStore(flight.subscribeTune, flight.getAtmoVersion, flight.getAtmoVersion);
  const atmo = flight.getAtmoProps(-2);

  const authKey = useRef("");

  // stable ref → registers once (not every render)
  const setBody = useCallback((el: THREE.Group | null) => {
    body.current = el;
    flight.registerBody(-2, el);
  }, []);

  useFrame(() => {
    const g = body.current;
    if (!g) return;
    stepBody({
      obj: g,
      owning:
        tune.active &&
        !tune.scrollerTop &&
        (tool === "translate" || tool === "rotate" || tool === "scale") &&
        target === -2,
      sel: flight.getSelectedPropIn(SUN_ID), // keyframe on the sun's lanes
      progress: flight.getProgress(),
      bodyId: SUN_ID,
      authKey,
    });
    // the key light sits at the sun → illumination comes from the sun's direction
    light.current?.position.copy(g.position);
  });

  return (
    <>
      {/* key light — emitted FROM the sun's position (target = origin) */}
      <directionalLight ref={light} color="#fff2d8" intensity={4} />
      <group ref={setBody}>
        {variant === 1 ? (
          <SunBodyFlow atmo={atmo} />
        ) : variant === 2 ? (
          <SunBodyPlasma atmo={atmo} />
        ) : (
          <SunBody atmo={atmo} />
        )}
      </group>
    </>
  );
}
