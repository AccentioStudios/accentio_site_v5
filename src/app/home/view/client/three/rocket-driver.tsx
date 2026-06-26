"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { RocketModel } from "@/app/_three/rocket-model";
import { flight } from "../../../vm/flight-progress.store";
import { FLIGHT, getRocketKeyframe } from "./flight-keyframes";

const LAST = FLIGHT.length - 1;
const CAM_BASE: [number, number, number] = [0, 0.6, 6];

// Scratch objects reused every frame (no per-frame allocation).
const aPos = new THREE.Vector3();
const bPos = new THREE.Vector3();
const tPos = new THREE.Vector3();
const eA = new THREE.Euler();
const eB = new THREE.Euler();
const qA = new THREE.Quaternion();
const qB = new THREE.Quaternion();
const tQuat = new THREE.Quaternion();
const aCam = new THREE.Vector3();
const bCam = new THREE.Vector3();
const tCamPos = new THREE.Vector3();
const aLook = new THREE.Vector3();
const bLook = new THREE.Vector3();
const tCamLook = new THREE.Vector3();
const curLook = new THREE.Vector3(0, 0, 0);

const r2 = (n: number) => +n.toFixed(2);
const r3 = (n: number) => +n.toFixed(3);

/**
 * Drives the 3D rocket (and the camera for cinematic beats) from scroll
 * progress. Reads the live (tuner-editable) keyframes via `getRocketKeyframe`
 * inside `useFrame` — no React state, no re-render. Damped catch-up smooths the
 * scroll-snap jitter.
 *
 * Tune mode:
 * - scroller on top (preview/author): the rocket still flies with the scroll;
 *   the tuner edits the live keyframes, so slider changes play back in place.
 * - canvas on top (manual): the rocket is parked + authored directly (numeric
 *   sliders, version-gated, with a drag gizmo) and the camera is OrbitControls.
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
  const prevCanvasOff = useRef(false);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;

    const k = 1 - Math.exp(-flight.getDamp() * delta); // frame-rate independent

    // ---- Manual authoring: canvas on top (orbit camera + drag gizmo) ----
    if (tune.active && !tune.scrollerTop) {
      const c = controls as { target?: THREE.Vector3; update?: () => void } | null;
      // On entering canvas-off, seed the orbit target with the scroll camera's
      // look point (otherwise OrbitControls looks at the origin → the view jumps).
      if (!prevCanvasOff.current && c?.target) {
        c.target.copy(curLook);
        c.update?.();
        prevCanvasOff.current = true;
      }
      // apply slider-authored transform only when it changed (gizmo owns it otherwise)
      const v = flight.getTuneVersion();
      if (v !== lastV.current) {
        const t = flight.getTuneTransform();
        g.position.set(t.pos[0], t.pos[1], t.pos[2]);
        g.rotation.set(t.rot[0], t.rot[1], t.rot[2]);
        g.scale.setScalar(t.scale);
        lastV.current = v;
      }
      flight.setRocketReadout({
        pos: [r2(g.position.x), r2(g.position.y), r2(g.position.z)],
        rot: [r3(g.rotation.x), r3(g.rotation.y), r3(g.rotation.z)],
        scale: r2(g.scale.x),
      });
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
      return; // camera is OrbitControls in manual tune mode
    }
    prevCanvasOff.current = false;

    // ---- Scroll-driven flight (production + scroller-on tune) ----
    const p = flight.getProgress();
    const i = Math.max(0, Math.min(Math.floor(p), LAST));
    const j = Math.min(i + 1, LAST);
    const f = p - i;
    const ka = getRocketKeyframe(i);
    const kb = getRocketKeyframe(j);

    aPos.set(ka.pos[0], ka.pos[1], ka.pos[2]);
    bPos.set(kb.pos[0], kb.pos[1], kb.pos[2]);
    tPos.lerpVectors(aPos, bPos, f);
    qA.setFromEuler(eA.set(ka.rot[0], ka.rot[1], ka.rot[2]));
    qB.setFromEuler(eB.set(kb.rot[0], kb.rot[1], kb.rot[2]));
    tQuat.slerpQuaternions(qA, qB, f);
    g.position.lerp(tPos, k);
    g.quaternion.slerp(tQuat, k);
    const s = THREE.MathUtils.lerp(ka.scale, kb.scale, f);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, s, k));

    aCam.set(...(ka.camPos ?? CAM_BASE));
    bCam.set(...(kb.camPos ?? CAM_BASE));
    tCamPos.lerpVectors(aCam, bCam, f);
    aLook.set(...(ka.camLook ?? [0, 0, 0]));
    bLook.set(...(kb.camLook ?? [0, 0, 0]));
    tCamLook.lerpVectors(aLook, bLook, f);
    camera.position.lerp(tCamPos, k);
    curLook.lerp(tCamLook, k);
    camera.lookAt(curLook);

    // scroller-on tune: publish the live rocket transform so `copy` works
    if (tune.active) {
      flight.setRocketReadout({
        pos: [r2(g.position.x), r2(g.position.y), r2(g.position.z)],
        rot: [r3(g.rotation.x), r3(g.rotation.y), r3(g.rotation.z)],
        scale: r2(g.scale.x),
      });
    }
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
