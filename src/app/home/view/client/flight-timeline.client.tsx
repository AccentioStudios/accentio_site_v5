"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flight } from "../../vm/flight-progress.store";
import {
  SLIDE_COUNT,
  getRocketTimeline,
  getRocketKfById,
  nearestRocketKf,
  addRocketKf,
  removeRocketKf,
  updateRocketKf,
  sampleRocket,
} from "./three/flight-keyframes";

/** Timeline domain: slide-space 0 .. SLIDE_COUNT-1 (one tick per slide). */
const MAXT = SLIDE_COUNT - 1;
const pct = (t: number) => {
  const p = (t / MAXT) * 100;
  return p < 0 ? 0 : p > 100 ? 100 : p;
};

type Drag = { kind: "scrub" } | { kind: "marker"; id: number } | null;

/**
 * Dev-only flight timeline — a fixed scrubber pinned to the bottom of the page.
 *
 * It IS the timeline: the playhead tracks live scroll progress, and dragging the
 * track seeks (which moves the scroller, since the page is a free-scrolling
 * timeline now — no snap). Diamonds mark rocket keyframes: click to select (so
 * the gizmo authors it), drag to move it in time. ＋ adds a keyframe at the
 * playhead from the live pose; 🗑 removes the selected one.
 */
export function FlightTimeline() {
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const selId = useSyncExternalStore(
    flight.subscribeTune,
    flight.getSelectedRocketKf,
    flight.getSelectedRocketKf,
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const tLabelRef = useRef<HTMLSpanElement>(null);
  const dragRef = useRef<Drag>(null);

  // keyframe markers as plain {id,t} — refreshed on structural change / drag
  const [kfs, setKfs] = useState<{ id: number; t: number }[]>([]);
  const refresh = () => setKfs(getRocketTimeline().map((k) => ({ id: k.id, t: k.t })));
  useEffect(refresh, []);

  // live playhead from scroll/park progress — DOM writes only, no re-render
  useEffect(() => {
    if (!tune.active) return;
    let raf = 0;
    const loop = () => {
      const p = flight.getProgress();
      if (playheadRef.current) playheadRef.current.style.left = `${pct(p)}%`;
      if (tLabelRef.current) tLabelRef.current.textContent = p.toFixed(2);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tune.active]);

  if (!tune.active) return null;

  const tFromEvent = (e: { clientX: number }) => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    let x = (e.clientX - rect.left) / rect.width;
    x = x < 0 ? 0 : x > 1 ? 1 : x;
    return x * MAXT;
  };

  const onTrackDown = (e: React.PointerEvent) => {
    // clicking empty track scrubs and deselects → see the interpolated motion
    flight.setSelectedRocketKf(-1);
    const t = tFromEvent(e);
    flight.seek(t);
    dragRef.current = { kind: "scrub" };
    trackRef.current?.setPointerCapture(e.pointerId);
  };

  const onMarkerDown = (e: React.PointerEvent, id: number) => {
    e.stopPropagation();
    flight.setSelectedRocketKf(id);
    const kf = getRocketKfById(id);
    if (kf) flight.seek(kf.t);
    dragRef.current = { kind: "marker", id };
    trackRef.current?.setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const t = tFromEvent(e);
    if (d.kind === "marker") {
      updateRocketKf(d.id, { t });
      refresh();
    }
    flight.seek(t);
  };

  const onUp = (e: React.PointerEvent) => {
    if (dragRef.current) trackRef.current?.releasePointerCapture(e.pointerId);
    dragRef.current = null;
  };

  const addKf = () => {
    const p = flight.getProgress();
    const near = nearestRocketKf(p);
    if (near >= 0) {
      flight.setSelectedRocketKf(near);
    } else {
      // deterministic on-curve pose at `p` (independent of the damped readout)
      const s = sampleRocket(p);
      const id = addRocketKf(p, {
        pos: s.pos,
        rot: s.rot,
        scale: s.scale,
        camPos: s.camPos,
        camLook: s.camLook,
      });
      flight.setSelectedRocketKf(id);
    }
    refresh();
  };

  const delKf = () => {
    const id = flight.getSelectedRocketKf();
    if (id < 0) return;
    removeRocketKf(id);
    flight.setSelectedRocketKf(-1);
    refresh();
  };

  return (
    <div
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 55,
        display: "flex",
        alignItems: "stretch",
        gap: 12,
        height: 64,
        padding: "0 16px",
        background: "rgba(7,6,15,.94)",
        borderTop: "1px solid rgba(137,212,240,.35)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        pointerEvents: "auto",
        userSelect: "none",
        touchAction: "none",
      }}
    >
      {/* toolbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flex: "0 0 auto" }}>
        <button onClick={addKf} style={btn}>＋ kf</button>
        <button onClick={delKf} disabled={selId < 0} style={{ ...btn, opacity: selId < 0 ? 0.4 : 1 }}>
          🗑 del
        </button>
        <span style={{ font: "11px/1.2 ui-monospace,monospace", color: "#7fb8cf", whiteSpace: "nowrap" }}>
          t&nbsp;<span ref={tLabelRef} style={{ color: "#cfe8f5" }}>0.00</span>
          <br />
          {kfs.length} kf{selId >= 0 ? ` · #${selId}` : ""}
        </span>
      </div>

      {/* track */}
      <div
        ref={trackRef}
        onPointerDown={onTrackDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{
          position: "relative",
          flex: "1 1 auto",
          alignSelf: "center",
          height: 34,
          cursor: "pointer",
        }}
      >
        {/* baseline */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: 2,
            transform: "translateY(-50%)",
            background: "rgba(137,212,240,.22)",
          }}
        />
        {/* slide ticks + labels */}
        {Array.from({ length: SLIDE_COUNT }, (_, s) => (
          <div key={s} style={{ position: "absolute", left: `${pct(s)}%`, top: 0, bottom: 0, transform: "translateX(-50%)", pointerEvents: "none" }}>
            <div style={{ position: "absolute", top: 4, bottom: 4, left: "50%", width: 1, background: "rgba(255,255,255,.12)" }} />
            <span style={{ position: "absolute", bottom: -2, left: "50%", transform: "translateX(-50%)", font: "9px/1 ui-monospace,monospace", color: "rgba(255,255,255,.4)" }}>
              S{s + 1}
            </span>
          </div>
        ))}
        {/* keyframe diamonds */}
        {kfs.map((k) => {
          const on = k.id === selId;
          return (
            <div
              key={k.id}
              onPointerDown={(e) => onMarkerDown(e, k.id)}
              title={`kf #${k.id} @ t=${k.t.toFixed(2)} (arrastrar = mover en el tiempo)`}
              style={{
                position: "absolute",
                left: `${pct(k.t)}%`,
                top: "50%",
                width: 13,
                height: 13,
                transform: "translate(-50%,-50%) rotate(45deg)",
                background: on ? "#89D4F0" : "#23344a",
                border: `1.5px solid ${on ? "#cfe8f5" : "#89D4F0"}`,
                boxShadow: on ? "0 0 8px rgba(137,212,240,.9)" : "none",
                cursor: "grab",
              }}
            />
          );
        })}
        {/* playhead */}
        <div
          ref={playheadRef}
          style={{
            position: "absolute",
            left: "0%",
            top: -3,
            bottom: -3,
            width: 2,
            transform: "translateX(-50%)",
            background: "#ff7a4d",
            boxShadow: "0 0 6px rgba(255,122,77,.9)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
}

const btn: React.CSSProperties = {
  background: "rgba(137,212,240,.12)",
  border: "1px solid rgba(137,212,240,.45)",
  borderRadius: 6,
  color: "#cfe8f5",
  font: "11px/1 ui-monospace,monospace",
  padding: "7px 9px",
  cursor: "pointer",
  whiteSpace: "nowrap",
};
