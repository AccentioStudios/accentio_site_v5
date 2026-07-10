"use client";

import { useCallback, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { flight } from "../../../vm/flight-progress.store";
import { CAM_CH, updateCamKf, nearestPropKf, addCamKfWith } from "./flight-keyframes";

const UP = new THREE.Vector3(0, 1, 0);
// scratch (module-level, no per-event allocation)
const pivotV = new THREE.Vector3();
const off = new THREE.Vector3();
const test = new THREE.Vector3();
const right = new THREE.Vector3();
const up = new THREE.Vector3();
const qYaw = new THREE.Quaternion();
const qPitch = new THREE.Quaternion();
const qTmp = new THREE.Quaternion();
const fwd = new THREE.Vector3();
const look = new THREE.Vector3();

const ROT = 0.005; // rad per pixel
const PAN = 0.0015; // world units per pixel, per unit distance
const DOLLY = 1.0015; // base^(normalized deltaY) — ≈16% per wheel notch
const PAD_DOLLY = 0.0035; // HUD pad: world units per px per unit distance (view axis)
const POLE = 0.05; // keep the orbit this far (rad) from the poles → camera never flips
const LOOK_MIN = 1.5; // clamp the persisted look-point distance so adjacent keyframes'
const LOOK_MAX = 12; // camLook magnitudes stay comparable (smooth interp, no swing)
const FLY_SPEED = 6; // freecam WASD, world units per second
const FLY_FAST = 18; // … holding Shift
const FLY_KEYS = new Set(["w", "a", "s", "d", "q", "e", "shift"]);

interface Props {
  /** hovering OR dragging a gizmo handle → don't START an orbit/pan. */
  gizmoBusy: () => boolean;
  /** actively dragging the gizmo → yield the wheel (dolly) to it. */
  gizmoDragging: () => boolean;
}

/**
 * DEV-ONLY custom camera controller: a Blender-style turntable that orbits around
 * an arbitrary PIVOT (world origin or the selected object's center) WITHOUT ever
 * recentering — rotating both the camera position and its orientation by the same
 * delta, so an off-center pivot stays off-center (its offset is respected). The
 * pivot is read lazily at drag time, so toggling the "Órbita" switch never moves
 * the camera. Pitch is clamped away from the poles so the camera stays upright
 * (playback reproduces the shot via camera.lookAt, which can't encode roll).
 *
 * left-drag = orbit · middle-drag = pan · wheel = dolly. (Right-click is reserved
 * for the "add null" context menu.)
 */
export function PivotOrbitControls({ gizmoBusy, gizmoDragging }: Props) {
  const { camera, gl } = useThree();

  /** Current pivot into `pivotV` (world origin or the selected body's center). */
  const getPivot = useCallback(() => {
    if (flight.getPivotMode() === "world") return pivotV.set(0, 0, 0);
    const o = flight.getBody(flight.getTuneTarget());
    if (o) return o.getWorldPosition(pivotV);
    return pivotV.set(0, 0, 0);
  }, []);

  /** The camera's current SHOT (pos + clamped-distance look point). camLook is a
   * point on the current view ray, so playback reproduces the orientation via
   * camera.lookAt AND adjacent keyframes' look points interpolate smoothly. */
  const computeShot = useCallback((): { pos: [number, number, number]; look: [number, number, number] } => {
    camera.getWorldDirection(fwd);
    const dist = THREE.MathUtils.clamp(camera.position.distanceTo(pivotV) || 6, LOOK_MIN, LOOK_MAX);
    look.copy(camera.position).addScaledVector(fwd, dist);
    return {
      pos: [camera.position.x, camera.position.y, camera.position.z],
      look: [look.x, look.y, look.z],
    };
  }, [camera]);

  /** Freecam AUTO-KEY: make sure a cam keyframe exists at the playhead and is
   * selected, so `publish` persists into it. An existing nearby key is reused
   * (overwritten by publish); a NEW key is created with the LIVE camera shot —
   * never the interpolated curve, which would move the camera away from where
   * the user free-roamed it. Selecting here never snaps the camera: the driver
   * skips its cam-kf seed while the freecam tool is active. */
  const ensureFreecamKey = useCallback(() => {
    const p = flight.getProgress();
    let id = nearestPropKf(CAM_CH, "cam", p);
    if (id < 0) id = addCamKfWith(p, computeShot());
    const sel = flight.getSelectedPropIn(CAM_CH);
    if (!sel || sel.id !== id) flight.setSelectedKf(CAM_CH, "cam", id);
  }, [computeShot]);

  // publish the live camera + (when a CAM-lane keyframe is selected) persist it
  // into that keyframe. Selecting the cam key is the explicit "I'm authoring
  // the camera" switch — with a rocket/body key selected, orbiting is just
  // looking around and persists nothing. In FREECAM the key at the playhead is
  // auto-created/selected first, so every move records itself.
  const publish = useCallback(() => {
    if (flight.getTool() === "freecam") ensureFreecamKey();
    const shot = computeShot();
    flight.setCamReadout(
      [+shot.pos[0].toFixed(2), +shot.pos[1].toFixed(2), +shot.pos[2].toFixed(2)],
      [+shot.look[0].toFixed(2), +shot.look[1].toFixed(2), +shot.look[2].toFixed(2)],
    );
    const camSel = flight.getSelectedPropIn(CAM_CH);
    if (camSel) updateCamKf(camSel.id, shot);
  }, [computeShot, ensureFreecamKey]);

  // Freecam WASD state (Set of held keys; window listeners below feed it).
  const keys = useRef<Set<string>>(new Set());

  useFrame((_, delta) => {
    // HUD move pad (top-left): drain the accumulated drag and translate the
    // camera in VIEW space — x/y pan in the view plane (Blender hand: content
    // follows the pointer), z dollies along the view axis. Distance-scaled so
    // the feel matches the middle-drag pan; persists through `publish`.
    const mv = flight.consumeCamMove();
    if (mv) {
      getPivot();
      const dist = camera.position.distanceTo(pivotV) || 6;
      const s = dist * PAN;
      right.set(1, 0, 0).applyQuaternion(camera.quaternion);
      up.set(0, 1, 0).applyQuaternion(camera.quaternion);
      camera.getWorldDirection(fwd);
      camera.position.addScaledVector(right, -mv.x * s);
      camera.position.addScaledVector(up, mv.y * s);
      // drag up (dz<0) = acercar, drag down = alejar — same polarity as the wheel
      camera.position.addScaledVector(fwd, -mv.z * dist * PAD_DOLLY);
      publish();
    }

    // FREECAM (CS-style fly): WASD moves along the view axes (W flies where you
    // look), Q/E = down/up (world), Shift = fast. Every actual move publishes →
    // auto-keys the cam lane at the playhead.
    const k = keys.current;
    if (k.size === 0 || flight.getTool() !== "freecam") return;
    const step = (k.has("shift") ? FLY_FAST : FLY_SPEED) * delta;
    camera.getWorldDirection(fwd);
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    let moved = false;
    if (k.has("w")) {
      camera.position.addScaledVector(fwd, step);
      moved = true;
    }
    if (k.has("s")) {
      camera.position.addScaledVector(fwd, -step);
      moved = true;
    }
    if (k.has("a")) {
      camera.position.addScaledVector(right, -step);
      moved = true;
    }
    if (k.has("d")) {
      camera.position.addScaledVector(right, step);
      moved = true;
    }
    if (k.has("e")) {
      camera.position.addScaledVector(UP, step); // world up
      moved = true;
    }
    if (k.has("q")) {
      camera.position.addScaledVector(UP, -step);
      moved = true;
    }
    if (moved) {
      getPivot();
      publish();
    }
  });

  // freecam key listeners (window-level; only react while the tool is active,
  // never while typing in an input — leva fields use plain letters too)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (flight.getTool() !== "freecam") return;
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      const key = e.key.toLowerCase();
      if (!FLY_KEYS.has(key)) return;
      keys.current.add(key);
      e.preventDefault();
    };
    const onUp = (e: KeyboardEvent) => {
      keys.current.delete(e.key.toLowerCase());
    };
    const onBlur = () => keys.current.clear();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useEffect(() => {
    // discard any pad drag accumulated while no controller was mounted (e.g. the
    // scroller toggle flipped mid-drag) — it would teleport the camera on mount.
    flight.consumeCamMove();

    const el = gl.domElement;
    let mode: "orbit" | "pan" | "look" | null = null;
    let lastX = 0;
    let lastY = 0;

    const endDrag = (id?: number) => {
      mode = null;
      if (id !== undefined) el.releasePointerCapture?.(id);
    };

    const onDown = (e: PointerEvent) => {
      if (gizmoBusy()) return; // let the gizmo own the drag
      // freecam: left-drag LOOKS (FPS mouse) instead of orbiting
      if (e.button === 0) mode = flight.getTool() === "freecam" ? "look" : "orbit";
      else if (e.button === 1) mode = "pan";
      else return;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture?.(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (!mode) return;
      // self-heal: a missed pointerup (capture unavailable / released off-canvas)
      // or the gizmo grabbing the drag (touch/pen, no hover) must not leave us stuck.
      if (e.buttons === 0 || gizmoBusy()) return endDrag(e.pointerId);

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      getPivot();

      if (mode === "look") {
        // FPS look: rotate IN PLACE — yaw around world up, pitch around the
        // camera's right axis, clamped away from the poles (no roll, no flip).
        qYaw.setFromAxisAngle(UP, -dx * ROT);
        camera.quaternion.premultiply(qYaw);
        right.set(1, 0, 0).applyQuaternion(camera.quaternion);
        qPitch.setFromAxisAngle(right, -dy * ROT);
        qTmp.copy(camera.quaternion).premultiply(qPitch);
        test.set(0, 0, -1).applyQuaternion(qTmp); // candidate forward
        const ang = test.angleTo(UP);
        if (ang > POLE && ang < Math.PI - POLE) camera.quaternion.copy(qTmp);
      } else if (mode === "orbit") {
        off.copy(camera.position).sub(pivotV);
        // yaw around world up (always)
        qYaw.setFromAxisAngle(UP, -dx * ROT);
        off.applyQuaternion(qYaw);
        camera.quaternion.premultiply(qYaw);
        // pitch around the camera's right axis, but ONLY if it doesn't cross a pole
        // (keeps the camera upright → look-point persistence stays WYSIWYG)
        right.set(1, 0, 0).applyQuaternion(camera.quaternion);
        qPitch.setFromAxisAngle(right, -dy * ROT);
        test.copy(off).applyQuaternion(qPitch);
        const ang = test.angleTo(UP);
        if (ang > POLE && ang < Math.PI - POLE) {
          off.copy(test);
          camera.quaternion.premultiply(qPitch);
        }
        camera.position.copy(pivotV).add(off);
      } else {
        const dist = camera.position.distanceTo(pivotV) || 6;
        const s = dist * PAN;
        right.set(1, 0, 0).applyQuaternion(camera.quaternion);
        up.set(0, 1, 0).applyQuaternion(camera.quaternion);
        camera.position.addScaledVector(right, -dx * s);
        camera.position.addScaledVector(up, dy * s);
      }
      publish();
    };

    const onUp = (e: PointerEvent) => endDrag(e.pointerId);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault(); // never let the wheel scroll the page while over the canvas
      if (gizmoDragging()) return; // only YIELD while actively dragging a gizmo (hover is fine)
      // normalize wheel delta across deltaMode (pixel / line / page) so dolly speed
      // is consistent across mice/OS/browsers.
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight || 800 : 1;
      getPivot();
      off.copy(camera.position).sub(pivotV);
      off.multiplyScalar(Math.pow(DOLLY, e.deltaY * unit)); // wheel down = zoom out
      camera.position.copy(pivotV).add(off);
      publish();
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
    };
  }, [camera, gl, gizmoBusy, gizmoDragging, getPivot, publish]);

  return null;
}
