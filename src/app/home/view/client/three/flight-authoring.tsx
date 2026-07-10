"use client";

import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { flight } from "../../../vm/flight-progress.store";
import { BODIES, channelForTarget } from "./flight-keyframes";
import { NullField } from "./null-field";
import { PivotOrbitControls } from "./pivot-orbit-controls";

/**
 * DEV-ONLY authoring layer, mounted INSIDE the Canvas. Sole importer of drei's
 * TransformControls, so a production build (where this chunk's import is dead
 * code) never bundles it.
 *
 * Mounts the custom off-center orbit controller + the transform gizmo (bound to
 * the selected body via the store's body registry) + the selection outline + the
 * null markers. Selection is via the tuner dropdown only — never moves the camera.
 */
export function FlightAuthoring() {
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const tool = useSyncExternalStore(flight.subscribeTune, flight.getTool, flight.getTool);
  const mode = useSyncExternalStore(flight.subscribeTune, flight.getTuneMode, flight.getTuneMode);
  const space = useSyncExternalStore(flight.subscribeTune, flight.getTuneSpace, flight.getTuneSpace);
  // re-render on selection changes (gizmo gating below reads the store directly)
  useSyncExternalStore(flight.subscribeTune, flight.getSelectedKf, flight.getSelectedKf);
  // re-render when a body (re)registers or the null set changes → re-bind gizmo/outline
  useSyncExternalStore(flight.subscribeTune, flight.getBodyRegVersion, flight.getBodyRegVersion);
  useSyncExternalStore(flight.subscribeTune, flight.getNullVersion, flight.getNullVersion);

  // ref to the drei TransformControls (the underlying three controls: has .axis on
  // hover + .dragging) so the orbit controller can yield while a gizmo is grabbed.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tcRef = useRef<any>(null);
  // busy = hovering OR dragging a gizmo handle (used to NOT start an orbit).
  const gizmoBusy = useCallback(() => {
    const t = tcRef.current;
    return !!t && (!!t.dragging || (t.axis ?? null) !== null);
  }, []);
  // dragging = actively moving the gizmo (used to yield the wheel + null read-back).
  const gizmoDragging = useCallback(() => !!tcRef.current?.dragging, []);

  // In canvas-on-top (authoring) the camera is ALWAYS free-orbit — including when
  // the rocket is the target with no keyframe (you can orbit around it). The
  // rocket only previews its POSE there; it no longer drives the camera.
  const canvasOnTop = tune.active && !tune.scrollerTop;
  const orbit = canvasOnTop;

  // The Object3D the gizmo binds to. Rocket AND bodies author INTO the keyframe
  // selected ON THEIR OWN LANE, and the TOOL must match the selected property
  // track — translate/scale write the pos track, rotate writes the rot track.
  // A mismatched tool (or no keyframe) = no gizmo (the drag would fight the
  // per-frame playback and persist nowhere). Nulls aren't keyframed, so their
  // gizmo is always available.
  const targetCh = channelForTarget(target);
  const selProp = targetCh ? flight.getSelectedPropIn(targetCh) : null;
  const toolMatchesProp =
    !!selProp && (mode === "rotate" ? selProp.prop === "rot" : selProp.prop === "pos");
  const gizmoObj =
    target === -3 ? flight.getBody(-3) : toolMatchesProp ? flight.getBody(target) : null;
  const transformTool = tool === "translate" || tool === "rotate" || tool === "scale";
  const showGizmo = canvasOnTop && transformTool && !!gizmoObj;
  // outline shows for whatever is the current target (independent of tool)
  const outlineObj = flight.getBody(target);

  return (
    <>
      {orbit && <PivotOrbitControls gizmoBusy={gizmoBusy} gizmoDragging={gizmoDragging} />}
      {canvasOnTop && <ClickSelect gizmoBusy={gizmoBusy} />}
      {showGizmo && (
        <TransformControls
          ref={tcRef}
          object={gizmoObj!}
          mode={mode}
          space={space}
          // drag ended → tuner reloads its sliders from the persisted keyframe
          // (stale sliders would otherwise write old axes back on the next edit)
          onMouseUp={() => flight.notifyGizmoEnd()}
        />
      )}
      {canvasOnTop && outlineObj && <SelectionOutline object={outlineObj} />}
      <NullField dragging={gizmoDragging} />
    </>
  );
}

/**
 * Click-to-select: a LEFT tap (< 5px of travel, so orbit drags never select) raycasts
 * the registered bodies (rocket / sun / planets, tagged `userData.flightTarget` by
 * `registerBody`) plus every null (tagged `userData.flightNull` by NullField) and
 * makes the nearest hit the tune target. Glow halos (additive billboards) are
 * skipped so clicking "through" an atmosphere selects the body behind it. Empty
 * space keeps the current selection. Never touches the camera.
 */
function ClickSelect({ gizmoBusy }: { gizmoBusy: () => boolean }) {
  const { gl, camera, scene } = useThree();

  useEffect(() => {
    const el = gl.domElement;
    const ray = new THREE.Raycaster();
    // default Line threshold is 1 WORLD unit — way too fat for the nulls' axes
    ray.params.Line = { threshold: 0.05 };
    const ndc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let downOk = false;

    const onDown = (e: PointerEvent) => {
      downOk = e.button === 0 && !gizmoBusy();
      downX = e.clientX;
      downY = e.clientY;
    };

    const onUp = (e: PointerEvent) => {
      if (!downOk || e.button !== 0 || gizmoBusy()) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return; // was an orbit drag
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);

      // candidate roots: registered bodies + all null groups (excludes the
      // starfield Points — no spurious near-hits, no point-cloud raycast cost)
      const roots: THREE.Object3D[] = [];
      for (let id = -2; id < BODIES.length; id++) {
        const o = flight.getBody(id);
        if (o) roots.push(o);
      }
      scene.traverse((o) => {
        if (o.userData.flightNull !== undefined) roots.push(o);
      });

      for (const hit of ray.intersectObjects(roots, true)) {
        const mat = (hit.object as THREE.Mesh).material as THREE.Material | undefined;
        if (mat && mat.blending === THREE.AdditiveBlending) continue; // glow halo → see through
        let o: THREE.Object3D | null = hit.object;
        while (o) {
          if (o.userData.flightNull !== undefined) {
            flight.setSelectedNull(o.userData.flightNull as number);
            flight.setTuneTarget(-3);
            return;
          }
          if (o.userData.flightTarget !== undefined && o.userData.flightTarget !== -3) {
            const tgt = o.userData.flightTarget as number;
            flight.setTuneTarget(tgt);
            // selecting a body must surface its lane — otherwise its keys stay
            // invisible and the gizmo (which needs a selected key) can't bind
            const ch = channelForTarget(tgt);
            if (ch) flight.setLaneHidden(ch, false);
            return;
          }
          o = o.parent;
        }
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
    };
  }, [gl, camera, scene, gizmoBusy]);

  return null;
}

/** Bright-yellow selection highlight (bounding box) that follows the target. */
function SelectionOutline({ object }: { object: THREE.Object3D }) {
  const helper = useMemo(() => {
    const h = new THREE.BoxHelper(object, new THREE.Color("#ffe000"));
    const m = h.material as THREE.LineBasicMaterial;
    m.depthTest = false;
    m.transparent = true;
    h.renderOrder = 1000;
    return h;
  }, [object]);
  // R3F never disposes <primitive> objects → free the BoxHelper's geometry+material
  // ourselves when the target changes (new helper) or on unmount.
  useEffect(
    () => () => {
      helper.geometry.dispose();
      (helper.material as THREE.Material).dispose();
    },
    [helper],
  );
  useFrame(() => helper.update());
  return <primitive object={helper} />;
}
