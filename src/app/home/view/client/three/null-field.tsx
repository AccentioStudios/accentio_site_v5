"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { flight } from "../../../vm/flight-progress.store";

/**
 * DEV-ONLY. Renders the "nulls" — Blender-style empties: movable 3D points with
 * no real geometry (a wireframe octahedron + axes, drawn on top so they're always
 * visible). Rendered inside the authoring chunk, so it never ships to prod.
 *
 * The active null registers its Object3D as body id -3 so the authoring chunk can
 * hang a TransformControls on it; while that gizmo owns it this persists the
 * dragged position back into the store. Clicking a null selects it as the target.
 */
export function NullField({ dragging }: { dragging?: () => boolean }) {
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const tool = useSyncExternalStore(flight.subscribeTune, flight.getTool, flight.getTool);
  const sel = useSyncExternalStore(flight.subscribeTune, flight.getSelectedNull, flight.getSelectedNull);
  useSyncExternalStore(flight.subscribeTune, flight.getNullVersion, flight.getNullVersion);

  const groups = useRef<(THREE.Group | null)[]>([]);
  const nulls = flight.getNulls();

  // Register the active null's Object3D as body -3 so the gizmo can bind to it.
  useEffect(() => {
    flight.registerBody(-3, groups.current[sel] ?? null);
  }, [sel, nulls.length]);

  useFrame(() => {
    // Only read the gizmo back into the store while it is ACTIVELY dragging the
    // active null; otherwise the store is authoritative (slider edits, creation,
    // idle) and we push it to the group — else slider edits would be reverted every
    // frame by the stale group position.
    const gizmoDrag =
      tune.active && !tune.scrollerTop && target === -3 && tool !== "select" && !!dragging?.();
    flight.getNulls().forEach((n, idx) => {
      const gp = groups.current[idx];
      if (!gp) return;
      if (idx === sel && gizmoDrag) {
        flight.setNullPos(idx, [gp.position.x, gp.position.y, gp.position.z]);
      } else {
        gp.position.set(n.pos[0], n.pos[1], n.pos[2]);
      }
    });
  });

  groups.current = [];
  return (
    <>
      {nulls.map((n, idx) => {
        const active = idx === sel;
        const color = active ? "#89D4F0" : "#4a6b7a";
        const s = active ? 1.4 : 1;
        return (
          <group
            key={n.id}
            ref={(el) => {
              groups.current[idx] = el;
              // tag for the click-select raycast (index shifts on removal → retag)
              if (el) el.userData.flightNull = idx;
            }}
          >
            <mesh scale={s} renderOrder={999}>
              <octahedronGeometry args={[0.15, 0]} />
              <meshBasicMaterial
                color={color}
                wireframe
                depthTest={false}
                transparent
                toneMapped={false}
              />
            </mesh>
            <axesHelper args={[active ? 0.5 : 0.32]} />
          </group>
        );
      })}
    </>
  );
}
