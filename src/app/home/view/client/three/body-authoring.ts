import type * as THREE from "three";
import { flight, type SelKf } from "../../../vm/flight-progress.store";
import {
  evalPos,
  evalRotSeg,
  getPosKf,
  getRotKf,
  samplePos,
  sampleRot,
  updatePosKf,
  updateRotKf,
  getBodyDef,
} from "./flight-keyframes";

/**
 * Keyframed-body step — the ONE place that reconciles playback vs authoring for
 * a body channel (sun / planets / future bodies). Call it once per body inside
 * a `useFrame`. It guarantees the seed-guard that keeps selection from
 * corrupting a keyframe, so a new body cannot get it wrong.
 *
 * - `owning` (canvas-on, this body is the gizmo target, a transform tool
 *   active, AND `sel` is a keyframe on one of THIS body's property lanes): the
 *   FIRST frame we enter authoring for a (body, key, bodyVersion) we SEED the
 *   object — the selected property from its keyframe, the OTHER property
 *   sampled at that keyframe's t (so the on-screen pose is exactly what plays
 *   back there) — THEN persist ONLY the selected property back into its track.
 *   Seeding first is critical: otherwise the first persist would write the
 *   interpolated pose the object was showing into the keyframe — corrupting it
 *   just by selecting.
 * - otherwise: interpolate the body's pos/rot tracks with the scroll — exactly
 *   like production playback — and drop the seed key so re-entry reseeds.
 *
 * Body rotation interpolates as component-wise euler (fine for the small
 * decorative spins bodies get; the rocket keeps its quaternion slerp).
 */
export function stepBody(params: {
  obj: THREE.Object3D;
  owning: boolean;
  /** Selected keyframe IF it sits on this body's channel (else null). */
  sel: SelKf | null;
  progress: number;
  bodyId: string;
  authKey: { current: string };
}): void {
  const { obj, owning, sel, progress, bodyId, authKey } = params;

  if (owning && sel && sel.prop !== "cam") {
    const key = `${bodyId}:${sel.prop}:${sel.id}:${flight.getBodyVersion()}`;
    if (authKey.current !== key) {
      if (sel.prop === "pos") {
        const kf = getPosKf(bodyId, sel.id);
        if (kf) {
          obj.position.set(kf.pos[0], kf.pos[1], kf.pos[2]);
          obj.scale.setScalar(kf.scale);
          const rot = sampleRot(bodyId, kf.t);
          obj.rotation.set(rot[0], rot[1], rot[2]);
        }
      } else {
        const kf = getRotKf(bodyId, sel.id);
        if (kf) {
          obj.rotation.set(kf.rot[0], kf.rot[1], kf.rot[2]);
          const ps = samplePos(bodyId, kf.t);
          obj.position.set(ps.pos[0], ps.pos[1], ps.pos[2]);
          obj.scale.setScalar(ps.scale);
        }
      }
      authKey.current = key;
    }
    if (sel.prop === "pos") {
      updatePosKf(bodyId, sel.id, {
        pos: [obj.position.x, obj.position.y, obj.position.z],
        scale: obj.scale.x,
      });
    } else {
      updateRotKf(bodyId, sel.id, {
        rot: [obj.rotation.x, obj.rotation.y, obj.rotation.z],
      });
    }
    return;
  }

  if (authKey.current.startsWith(`${bodyId}:`)) authKey.current = ""; // left authoring
  const lerp = (x: number, y: number, f: number) => x + (y - x) * f;
  const ep = evalPos(bodyId, progress); // interp-aware (spline/bezier/ease/linear)
  if (ep) {
    obj.position.set(ep.pos[0], ep.pos[1], ep.pos[2]);
    obj.scale.setScalar(ep.scale);
  } else {
    const base = getBodyDef(bodyId)?.base;
    if (base) {
      obj.position.set(base.pos[0], base.pos[1], base.pos[2]);
      obj.scale.setScalar(base.scale);
    }
  }
  const sr = evalRotSeg(bodyId, progress);
  if (sr) {
    obj.rotation.set(
      lerp(sr.a[0], sr.b[0], sr.f),
      lerp(sr.a[1], sr.b[1], sr.f),
      lerp(sr.a[2], sr.b[2], sr.f),
    );
  }
}
