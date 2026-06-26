"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { RocketModel } from "@/app/_three/rocket-model";
import { flight } from "../../../vm/flight-progress.store";
import { FLIGHT } from "./flight-keyframes";

// Pre-bake per-slide values once (no per-frame allocation).
const POS = FLIGHT.map((k) => new THREE.Vector3(...k.pos));
const QUAT = FLIGHT.map((k) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...k.rot)));
const SCALE = FLIGHT.map((k) => k.scale);
const CAM_BASE: [number, number, number] = [0, 0.6, 6];
const CAM_POS = FLIGHT.map((k) => new THREE.Vector3(...(k.camPos ?? CAM_BASE)));
const CAM_LOOK = FLIGHT.map((k) => new THREE.Vector3(...(k.camLook ?? [0, 0, 0])));

// Scratch objects reused every frame.
const tPos = new THREE.Vector3();
const tQuat = new THREE.Quaternion();
const tCamPos = new THREE.Vector3();
const tCamLook = new THREE.Vector3();
const curLook = new THREE.Vector3(0, 0, 0);

const r2 = (n: number) => +n.toFixed(2);
const r3 = (n: number) => +n.toFixed(3);

/**
 * Drives the 3D rocket (and the camera for cinematic beats) from scroll
 * progress. Reads `flight.getProgress()` inside `useFrame` — no React state, no
 * re-render. Damped catch-up smooths the scroll-snap jitter.
 *
 * In dev tune mode the rocket is authored: sliders apply (version-gated) and a
 * drag gizmo (when the rocket is the target) moves it directly; the live
 * transform is published for the tuner readout.
 */
export function RocketDriver() {
  const group = useRef<THREE.Group>(null);
  const { camera, controls } = useThree();
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const mode = useSyncExternalStore(flight.subscribeTune, flight.getTuneMode, flight.getTuneMode);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const lastV = useRef(-1);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;

    if (tune.active) {
      // apply slider-authored transform only when it changed (gizmo owns it otherwise)
      const v = flight.getTuneVersion();
      if (v !== lastV.current) {
        const t = flight.getTuneTransform();
        g.position.set(t.pos[0], t.pos[1], t.pos[2]);
        g.rotation.set(t.rot[0], t.rot[1], t.rot[2]);
        g.scale.setScalar(t.scale);
        lastV.current = v;
      }
      // publish the live rocket transform for the readout box
      flight.setRocketReadout({
        pos: [r2(g.position.x), r2(g.position.y), r2(g.position.z)],
        rot: [r3(g.rotation.x), r3(g.rotation.y), r3(g.rotation.z)],
        scale: r2(g.scale.x),
      });
      // load-slide camera move (once) + publish live orbit camera
      const c = controls as { target?: THREE.Vector3; update?: () => void } | null;
      const req = flight.consumeCamLoad();
      if (req) {
        camera.position.set(req.pos[0], req.pos[1], req.pos[2]);
        if (c?.target) c.target.set(req.look[0], req.look[1], req.look[2]);
        c?.update?.();
      }
      const tgt = c?.target;
      flight.setCamReadout(
        [r2(camera.position.x), r2(camera.position.y), r2(camera.position.z)],
        tgt ? [r2(tgt.x), r2(tgt.y), r2(tgt.z)] : [0, 0, 0],
      );
      return; // camera is OrbitControls in tune mode
    }

    const p = flight.getProgress();
    const i = Math.max(0, Math.min(Math.floor(p), FLIGHT.length - 1));
    const j = Math.min(i + 1, FLIGHT.length - 1);
    const f = p - i;

    // exponential damping → frame-rate independent smoothing
    const k = 1 - Math.exp(-flight.getDamp() * delta);

    tPos.lerpVectors(POS[i], POS[j], f);
    tQuat.slerpQuaternions(QUAT[i], QUAT[j], f);
    g.position.lerp(tPos, k);
    g.quaternion.slerp(tQuat, k);
    const s = THREE.MathUtils.lerp(SCALE[i], SCALE[j], f);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, s, k));

    tCamPos.lerpVectors(CAM_POS[i], CAM_POS[j], f);
    tCamLook.lerpVectors(CAM_LOOK[i], CAM_LOOK[j], f);
    camera.position.lerp(tCamPos, k);
    curLook.lerp(tCamLook, k);
    camera.lookAt(curLook);
  });

  const showGizmo = tune.active && !tune.scrollerTop && target === -1 && mounted && !!group.current;

  return (
    <>
      <group ref={group}>
        <RocketModel />
      </group>
      {showGizmo && <TransformControls object={group.current!} mode={mode} />}
    </>
  );
}
