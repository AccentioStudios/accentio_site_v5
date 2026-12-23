"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RocketModel } from "@/app/_three/rocket-model";
import { flight } from "../../../vm/flight-progress.store";
import { RocketFire } from "./rocket-fire";
import {
  ROCKET_CH,
  CAM_CH,
  evalPos,
  evalRotSeg,
  evalCam,
  getPosKf,
  getRotKf,
  getCamKf,
  samplePos,
  sampleRot,
  updatePosKf,
  updateRotKf,
} from "./flight-keyframes";

// Scratch objects reused every frame (no per-frame allocation).
const tPos = new THREE.Vector3();
const eA = new THREE.Euler();
const eB = new THREE.Euler();
const qA = new THREE.Quaternion();
const qB = new THREE.Quaternion();
const tQuat = new THREE.Quaternion();
const tCamPos = new THREE.Vector3();
const tCamLook = new THREE.Vector3();
const curLook = new THREE.Vector3(0, 0, 0);

const r2 = (n: number) => +n.toFixed(2);
const r3 = (n: number) => +n.toFixed(3);

/** Evaluate the rocket's pos/rot tracks at `p` straight into the group
 * (interp-aware: spline/bezier path + timing handled inside the eval core). */
function applyRocketAt(p: number, g: THREE.Group, lerpK: number | null) {
  const ep = evalPos(ROCKET_CH, p);
  if (ep) {
    tPos.set(ep.pos[0], ep.pos[1], ep.pos[2]);
    if (lerpK === null) {
      g.position.copy(tPos);
      g.scale.setScalar(ep.scale);
    } else {
      g.position.lerp(tPos, lerpK);
      g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, ep.scale, lerpK));
    }
  }
  const sr = evalRotSeg(ROCKET_CH, p);
  if (sr) {
    qA.setFromEuler(eA.set(sr.a[0], sr.a[1], sr.a[2]));
    qB.setFromEuler(eB.set(sr.b[0], sr.b[1], sr.b[2]));
    tQuat.slerpQuaternions(qA, qB, sr.f);
    if (lerpK === null) g.quaternion.copy(tQuat);
    else g.quaternion.slerp(tQuat, lerpK);
  }
}

/** Evaluate the CAM track at `p` and drive `camera` (+ module `curLook`). */
function applyCamAt(p: number, camera: THREE.Camera, lerpK: number | null) {
  const ec = evalCam(p);
  tCamPos.set(ec.pos[0], ec.pos[1], ec.pos[2]);
  tCamLook.set(ec.look[0], ec.look[1], ec.look[2]);
  if (lerpK === null) {
    camera.position.copy(tCamPos);
    curLook.copy(tCamLook);
  } else {
    camera.position.lerp(tCamPos, lerpK);
    curLook.lerp(tCamLook, lerpK);
  }
  camera.lookAt(curLook);
}

/**
 * Drives the rocket + camera from scroll progress along their PROPERTY tracks
 * (rocket pos/rot + cam). No React state, no re-render in the hot path.
 *
 * PROD-lean: this owns the rocket pose/camera for the scroll flight and (in
 * dev) for authoring the ROCKET channel's keyframes — per property: a selected
 * pos-key persists position+scale, a selected rot-key persists rotation; the
 * OTHER property is frozen at the key's t (sampled) so what you see is the pose
 * the timeline will play there. The drei gizmo lives in the dev-only authoring
 * chunk; when a NON-rocket body is the target, this only previews the rocket
 * pose and leaves the camera/orbit to that chunk.
 */
export function RocketDriver() {
  const group = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);

  const lastV = useRef(-1);
  const lastSel = useRef("?"); // `${prop}:${id}` of the last rocket selection
  const lastCamSel = useRef(-999);
  const prevCanvasOff = useRef(true); // true from the start, so that the first frame snaps
  const lastProg = useRef(-999); // last scrub progress (to detect active scrubbing)

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;

    const k = 1 - Math.exp(-flight.getDamp() * delta); // frame-rate independent

    // ---- Manual tune: canvas on top ----
    if (tune.active && !tune.scrollerTop) {
      // Selecting a CAM-lane keyframe SEEDS the camera from that keyframe once
      // (whatever the target), so orbit edits start from the authored shot —
      // never from wherever the camera happened to be (WYSIWYG persist).
      // EXCEPT in freecam: its auto-key selects keys as you fly, and seeding
      // would yank the camera away from where you free-roamed it.
      const selCamId = flight.getSelectedPropIn(CAM_CH)?.id ?? -1;
      if (selCamId !== lastCamSel.current) {
        lastCamSel.current = selCamId;
        if (selCamId >= 0 && flight.getTool() !== "freecam") {
          const ck = getCamKf(selCamId);
          if (ck) {
            camera.position.set(ck.pos[0], ck.pos[1], ck.pos[2]);
            curLook.set(ck.look[0], ck.look[1], ck.look[2]);
            camera.lookAt(curLook);
            flight.setCamReadout(
              [r2(ck.pos[0]), r2(ck.pos[1]), r2(ck.pos[2])],
              [r2(ck.look[0]), r2(ck.look[1]), r2(ck.look[2])],
            );
          }
        }
      }

      const selR = flight.getSelectedPropIn(ROCKET_CH);
      // bodyVersion in the key: external writers (graph value-drags, Ctrl+V,
      // t-input, timeline drags) bump it so we RE-SEED from the edited keyframe
      // instead of persisting the stale on-screen pose right back over it.
      const selKey = selR ? `${selR.prop}:${selR.id}:${flight.getBodyVersion()}` : "";

      if (target === -1 && !selR) {
        // Rocket target, no rocket keyframe selected: preview the pose at the
        // scrub point.
        const p = flight.getProgress();
        applyRocketAt(p, g, null);

        // Camera FOLLOWS the timeline while you actively scrub (progress moving).
        // When the scrub is still, the camera is left free so you can orbit.
        if (Math.abs(p - lastProg.current) > 1e-5) {
          applyCamAt(p, camera, null);
          flight.setCamReadout(
            [r2(camera.position.x), r2(camera.position.y), r2(camera.position.z)],
            [r2(curLook.x), r2(curLook.y), r2(curLook.z)],
          );
        }
        lastProg.current = p;

        flight.setRocketReadout({
          pos: [r2(g.position.x), r2(g.position.y), r2(g.position.z)],
          rot: [r3(g.rotation.x), r3(g.rotation.y), r3(g.rotation.z)],
          scale: r2(g.scale.x),
        });

        lastV.current = flight.getTuneVersion();
        lastSel.current = selKey;
        prevCanvasOff.current = true; // orbit active → snap camera when leaving
        return;
      }

      if (target !== -1) {
        // Editing a planet / sun / null: the rocket just previews its
        // interpolated pose; the authoring chunk owns the camera + orbit.
        applyRocketAt(flight.getProgress(), g, null);
        lastSel.current = selKey;
        lastV.current = flight.getTuneVersion();
        // keep lastProg current so switching back to the rocket target doesn't
        // fire a spurious camera-follow (camera stays where you orbited it).
        lastProg.current = flight.getProgress();
        prevCanvasOff.current = true; // orbit active → snap camera when leaving
        return;
      }

      // ---- Authoring a ROCKET keyframe (target === -1, selR set): persist the
      // SELECTED property only; the other property is frozen at the key's t so
      // the on-screen pose is exactly what plays back there. Camera belongs to
      // the orbit controller (cam channel). ----
      if (!selR) return; // unreachable — narrows TS
      const selChanged = selKey !== lastSel.current;
      const enteredCanvas = !prevCanvasOff.current;
      if (selChanged) {
        // Restore the pose the key describes so the gizmo lands on it.
        if (selR.prop === "pos") {
          const kf = getPosKf(ROCKET_CH, selR.id);
          if (kf) {
            g.position.set(kf.pos[0], kf.pos[1], kf.pos[2]);
            g.scale.setScalar(kf.scale);
            const rot = sampleRot(ROCKET_CH, kf.t);
            g.rotation.set(rot[0], rot[1], rot[2]);
          }
        } else {
          const kf = getRotKf(ROCKET_CH, selR.id);
          if (kf) {
            g.rotation.set(kf.rot[0], kf.rot[1], kf.rot[2]);
            const ps = samplePos(ROCKET_CH, kf.t);
            g.position.set(ps.pos[0], ps.pos[1], ps.pos[2]);
            g.scale.setScalar(ps.scale);
          }
        }
      }
      lastSel.current = selKey;
      prevCanvasOff.current = true;

      // Camera FOLLOWS the timeline only while actively seeking/scrubbing.
      {
        const p = flight.getProgress();
        if (Math.abs(p - lastProg.current) > 1e-5) {
          applyCamAt(p, camera, null);
          flight.setCamReadout(
            [r2(camera.position.x), r2(camera.position.y), r2(camera.position.z)],
            [r2(curLook.x), r2(curLook.y), r2(curLook.z)],
          );
        }
        lastProg.current = p;
      }

      // slider-authored transform applies only on change (gizmo owns it otherwise).
      // On (re)entering canvas-on or switching keyframes, DISCARD any pending bump:
      // it's stale (authored against another kf / while the scroller was on).
      const v = flight.getTuneVersion();
      if (selChanged || enteredCanvas) {
        lastV.current = v;
      } else if (v !== lastV.current) {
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

      // persist ONLY the selected property into its track
      if (selR.prop === "pos") {
        updatePosKf(ROCKET_CH, selR.id, {
          pos: [g.position.x, g.position.y, g.position.z],
          scale: g.scale.x,
        });
      } else {
        updateRotKf(ROCKET_CH, selR.id, {
          rot: [g.rotation.x, g.rotation.y, g.rotation.z],
        });
      }
      return;
    }

    // First scroll-driven frame right after leaving canvas-authoring: SNAP to the
    // target instead of easing (avoids ~0.5s drift from the stale authoring pose +
    // module-level `curLook`). In prod the scroller is always on → only the first frame
    // snaps. Easing it would show the rocket at scale 1, over the whole screen, for as long
    // as the shaders take to get ready.
    const justLeftCanvas = prevCanvasOff.current;
    prevCanvasOff.current = false;

    // ---- Scroll-driven flight (production + scroller-on tune) ----
    const p = flight.getProgress();
    applyRocketAt(p, g, justLeftCanvas ? null : k);
    applyCamAt(p, camera, justLeftCanvas ? null : k);

    if (tune.active) {
      flight.setRocketReadout({
        pos: [r2(g.position.x), r2(g.position.y), r2(g.position.z)],
        rot: [r3(g.rotation.x), r3(g.rotation.y), r3(g.rotation.z)],
        scale: r2(g.scale.x),
      });
    }
  });

  // stable ref → registers once on mount / unmount, not every render
  const setGroup = useCallback((el: THREE.Group | null) => {
    group.current = el;
    flight.registerBody(-1, el);
  }, []);

  return (
    <group ref={setGroup}>
      <RocketModel />
      <RocketFire />
    </group>
  );
}
