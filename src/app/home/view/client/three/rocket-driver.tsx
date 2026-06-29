"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { RocketModel } from "@/app/_three/rocket-model";
import { flight } from "../../../vm/flight-progress.store";
import { rocketSegment, getRocketKfById, updateRocketKf } from "./flight-keyframes";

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
 * Drives the rocket + camera from scroll progress along the rocket TIMELINE
 * (`rocketSegment`). No React state, no re-render in the hot path.
 *
 * Tune mode:
 * - scroller on top: rocket flies the timeline with the scroll (live preview).
 * - canvas on top: parked at the scrubbed `t`. If a keyframe is selected, the
 *   gizmo/sliders author it (and it persists); otherwise the rocket previews the
 *   interpolated pose so you can see where a new keyframe would start.
 */
export function RocketDriver() {
  const group = useRef<THREE.Group>(null);
  const { camera, controls } = useThree();
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const mode = useSyncExternalStore(flight.subscribeTune, flight.getTuneMode, flight.getTuneMode);
  const space = useSyncExternalStore(flight.subscribeTune, flight.getTuneSpace, flight.getTuneSpace);
  const selId = useSyncExternalStore(flight.subscribeTune, flight.getSelectedRocketKf, flight.getSelectedRocketKf);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const lastV = useRef(-1);
  const lastSel = useRef(-999);
  const prevCanvasOff = useRef(false);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;

    const k = 1 - Math.exp(-flight.getDamp() * delta); // frame-rate independent

    // ---- Manual authoring: canvas on top (orbit camera + drag gizmo) ----
    if (tune.active && !tune.scrollerTop) {
      const c = controls as { target?: THREE.Vector3; update?: () => void } | null;
      if (!prevCanvasOff.current && c?.target) {
        c.target.copy(curLook);
        c.update?.();
        prevCanvasOff.current = true;
      }

      const selKf = selId >= 0 ? getRocketKfById(selId) : undefined;

      if (selKf) {
        // seed the rocket from the selected keyframe when selection changes
        if (selId !== lastSel.current) {
          g.position.set(selKf.pos[0], selKf.pos[1], selKf.pos[2]);
          g.rotation.set(selKf.rot[0], selKf.rot[1], selKf.rot[2]);
          g.scale.setScalar(selKf.scale);
        }
        // slider-authored transform applies only on change (gizmo owns it otherwise)
        const v = flight.getTuneVersion();
        if (v !== lastV.current) {
          const t = flight.getTuneTransform();
          g.position.set(t.pos[0], t.pos[1], t.pos[2]);
          g.rotation.set(t.rot[0], t.rot[1], t.rot[2]);
          g.scale.setScalar(t.scale);
          lastV.current = v;
        }
      } else {
        // no keyframe selected → preview the interpolated pose at the scrub point
        const { a, b, f } = rocketSegment(flight.getProgress());
        g.position.set(
          a.pos[0] + (b.pos[0] - a.pos[0]) * f,
          a.pos[1] + (b.pos[1] - a.pos[1]) * f,
          a.pos[2] + (b.pos[2] - a.pos[2]) * f,
        );
        qA.setFromEuler(eA.set(a.rot[0], a.rot[1], a.rot[2]));
        qB.setFromEuler(eB.set(b.rot[0], b.rot[1], b.rot[2]));
        g.quaternion.slerpQuaternions(qA, qB, f);
        g.scale.setScalar(a.scale + (b.scale - a.scale) * f);
        lastV.current = flight.getTuneVersion();
      }
      lastSel.current = selId;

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

      // persist edits into the selected keyframe so scrolling reflects them
      if (selKf) {
        const camPos: [number, number, number] = [camera.position.x, camera.position.y, camera.position.z];
        const camLook: [number, number, number] = tgt ? [tgt.x, tgt.y, tgt.z] : [0, 0, 0];
        if (target === -1) {
          updateRocketKf(selId, {
            pos: [g.position.x, g.position.y, g.position.z],
            rot: [g.rotation.x, g.rotation.y, g.rotation.z],
            scale: g.scale.x,
            camPos,
            camLook,
          });
        } else {
          updateRocketKf(selId, { camPos, camLook });
        }
      }
      return; // camera is OrbitControls in manual tune mode
    }
    prevCanvasOff.current = false;

    // ---- Scroll-driven flight (production + scroller-on tune) ----
    const { a, b, f } = rocketSegment(flight.getProgress());

    aPos.set(a.pos[0], a.pos[1], a.pos[2]);
    bPos.set(b.pos[0], b.pos[1], b.pos[2]);
    tPos.lerpVectors(aPos, bPos, f);
    qA.setFromEuler(eA.set(a.rot[0], a.rot[1], a.rot[2]));
    qB.setFromEuler(eB.set(b.rot[0], b.rot[1], b.rot[2]));
    tQuat.slerpQuaternions(qA, qB, f);
    g.position.lerp(tPos, k);
    g.quaternion.slerp(tQuat, k);
    const s = THREE.MathUtils.lerp(a.scale, b.scale, f);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, s, k));

    aCam.set(...(a.camPos ?? CAM_BASE));
    bCam.set(...(b.camPos ?? CAM_BASE));
    tCamPos.lerpVectors(aCam, bCam, f);
    aLook.set(...(a.camLook ?? [0, 0, 0]));
    bLook.set(...(b.camLook ?? [0, 0, 0]));
    tCamLook.lerpVectors(aLook, bLook, f);
    camera.position.lerp(tCamPos, k);
    curLook.lerp(tCamLook, k);
    camera.lookAt(curLook);

    if (tune.active) {
      flight.setRocketReadout({
        pos: [r2(g.position.x), r2(g.position.y), r2(g.position.z)],
        rot: [r3(g.rotation.x), r3(g.rotation.y), r3(g.rotation.z)],
        scale: r2(g.scale.x),
      });
    }
  });

  const showGizmo =
    tune.active && !tune.scrollerTop && target === -1 && selId >= 0 && mounted && !!group.current;

  return (
    <>
      <group ref={group}>
        <RocketModel />
      </group>
      {showGizmo && <TransformControls object={group.current!} mode={mode} space={space} />}
    </>
  );
}
