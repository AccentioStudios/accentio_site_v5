"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { flight } from "../../vm/flight-progress.store";
import {
  SLIDE_COUNT,
  isCamChannel,
  getPosTrack,
  getRotTrack,
  getCamTrack,
  getPosKf,
  getRotKf,
  getCamKf,
  getKfInterp,
  setKfInterp,
  samplePos,
  sampleRot,
  sampleCam,
  movePropKf,
  updatePosKf,
  updateRotKf,
  updateCamKf,
  type Prop,
  type Interp,
  type Bez,
} from "./three/flight-keyframes";

const MAXT = SLIDE_COUNT - 1;
const W = 1000; // svg viewBox width (preserveAspectRatio=none stretches to fit)
const H = 100; // svg viewBox height
const N = 200; // curve samples across the visible window

const RGB = ["#ff6b6b", "#51cf66", "#4dabf7"]; // x / y / z, AE-style

interface View {
  start: number;
  end: number;
}

/** One plotted curve: its samples, its keyframes and how to write a value. */
interface Series {
  key: string;
  label: string;
  color: string;
  dashed?: boolean;
  thin?: boolean;
  prop: Prop;
  /** Unified (speed) curves: value is derived, vertical drag is meaningless. */
  fixedV?: boolean;
  values: number[]; // sampled at the shared ts
  keys: { id: number; t: number; v: number; interp: Interp }[];
  setValue: (id: number, v: number) => void;
}

const setComp = (arr: readonly number[], i: number, v: number): [number, number, number] => {
  const out: [number, number, number] = [arr[0], arr[1], arr[2]];
  out[i] = v;
  return out;
};

/**
 * AE-style GRAPH EDITOR for one channel: real value curves (sampled through the
 * same eval core that drives playback — whatever the interp, you see exactly
 * what plays), keyframes as draggable dots (horizontal = move in time,
 * vertical = edit that component's value), legend chips to hide components,
 * auto-fit Y, right-click on a dot = interp templates, and a bezier inset with
 * draggable handles when the selected key's segment is `bezier`.
 */
export function FlightGraph({
  ch,
  view,
  onRefresh,
  onCtx,
}: {
  ch: string;
  view: View;
  onRefresh: () => void;
  onCtx: (e: React.MouseEvent, ch: string, prop: Prop, id: number) => void;
}) {
  const selKf = useSyncExternalStore(flight.subscribeTune, flight.getSelectedKf, flight.getSelectedKf);
  const svgRef = useRef<SVGSVGElement>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  // unified mode: collapse xyz into ONE speed curve per track (AE speed-graph
  // style) — read the easing shape + edit interp/bezier without xyz clutter
  const [unified, setUnified] = useState(false);
  // local invalidation for drags (parent refresh also re-renders us)
  const [, setRev] = useState(0);
  const bump = () => setRev((r) => r + 1);

  const dragRef = useRef<{
    sKey: string;
    prop: Prop;
    id: number;
    x0: number;
    y0: number;
    t0: number;
    v0: number;
    tPerPx: number;
    vPerPx: number;
    moved: boolean;
    fixedV: boolean;
    setValue: (id: number, v: number) => void;
  } | null>(null);

  const span = view.end - view.start;
  const ts: number[] = [];
  for (let i = 0; i <= N; i++) ts.push(view.start + (i / N) * span);

  // central-difference |velocity| of a sampled vector path (one scalar curve)
  const speedOf = (pts: number[][]): number[] => {
    const out: number[] = [];
    for (let i = 0; i <= N; i++) {
      const lo = Math.max(0, i - 1);
      const hi = Math.min(N, i + 1);
      const dt = ts[hi] - ts[lo] || 1;
      let s = 0;
      for (let j = 0; j < pts[lo].length; j++) s += (pts[hi][j] - pts[lo][j]) ** 2;
      out.push(Math.sqrt(s) / dt);
    }
    return out;
  };
  // curve value nearest to t (to pin key dots ONTO the derived speed curve)
  const valAt = (values: number[], t: number): number => {
    const i = Math.round(((t - view.start) / span) * N);
    return values[Math.max(0, Math.min(N, i))];
  };

  // ---- build the channel's series (samples + keys) ----
  const series: Series[] = [];
  if (unified && isCamChannel(ch)) {
    const cams = ts.map((t) => sampleCam(t));
    const track = getCamTrack();
    const posV = speedOf(cams.map((c) => [c.pos[0], c.pos[1], c.pos[2]]));
    const lookV = speedOf(cams.map((c) => [c.look[0], c.look[1], c.look[2]]));
    series.push({
      key: "vel.pos",
      label: "vel pos",
      color: "#89D4F0",
      prop: "cam",
      fixedV: true,
      values: posV,
      keys: track.map((k) => ({ id: k.id, t: k.t, v: valAt(posV, k.t), interp: k.interp ?? "spline" })),
      setValue: () => {},
    });
    series.push({
      key: "vel.look",
      label: "vel look",
      color: "#b197fc",
      dashed: true,
      thin: true,
      prop: "cam",
      fixedV: true,
      values: lookV,
      keys: [], // dots live on vel pos only (single cam track — no dup handles)
      setValue: () => {},
    });
  } else if (unified) {
    const poss = ts.map((t) => samplePos(ch, t));
    const rots = ts.map((t) => sampleRot(ch, t));
    const posV = speedOf(poss.map((p) => [p.pos[0], p.pos[1], p.pos[2]]));
    const rotV = speedOf(rots.map((r) => [r[0], r[1], r[2]]));
    series.push({
      key: "vel.pos",
      label: "vel pos",
      color: "#89D4F0",
      prop: "pos",
      fixedV: true,
      values: posV,
      keys: getPosTrack(ch).map((k) => ({ id: k.id, t: k.t, v: valAt(posV, k.t), interp: k.interp ?? "spline" })),
      setValue: () => {},
    });
    series.push({
      key: "vel.rot",
      label: "vel rot",
      color: "#b197fc",
      dashed: true,
      prop: "rot",
      fixedV: true,
      values: rotV,
      keys: getRotTrack(ch).map((k) => ({ id: k.id, t: k.t, v: valAt(rotV, k.t), interp: k.interp ?? "spline" })),
      setValue: () => {},
    });
  } else if (isCamChannel(ch)) {
    const cams = ts.map((t) => sampleCam(t));
    const track = getCamTrack();
    for (let i = 0; i < 3; i++) {
      series.push({
        key: `pos.${"xyz"[i]}`,
        label: `pos ${"xyz"[i]}`,
        color: RGB[i],
        prop: "cam",
        values: cams.map((c) => c.pos[i]),
        keys: track.map((k) => ({ id: k.id, t: k.t, v: k.pos[i], interp: k.interp ?? "spline" })),
        setValue: (id, v) => {
          const k = getCamKf(id);
          if (k) updateCamKf(id, { pos: setComp(k.pos, i, v) });
        },
      });
      series.push({
        key: `look.${"xyz"[i]}`,
        label: `look ${"xyz"[i]}`,
        color: RGB[i],
        dashed: true,
        prop: "cam",
        values: cams.map((c) => c.look[i]),
        keys: track.map((k) => ({ id: k.id, t: k.t, v: k.look[i], interp: k.interp ?? "spline" })),
        setValue: (id, v) => {
          const k = getCamKf(id);
          if (k) updateCamKf(id, { look: setComp(k.look, i, v) });
        },
      });
    }
  } else {
    const poss = ts.map((t) => samplePos(ch, t));
    const rots = ts.map((t) => sampleRot(ch, t));
    const posTrack = getPosTrack(ch);
    const rotTrack = getRotTrack(ch);
    for (let i = 0; i < 3; i++) {
      series.push({
        key: `pos.${"xyz"[i]}`,
        label: `pos ${"xyz"[i]}`,
        color: RGB[i],
        prop: "pos",
        values: poss.map((p) => p.pos[i]),
        keys: posTrack.map((k) => ({ id: k.id, t: k.t, v: k.pos[i], interp: k.interp ?? "spline" })),
        setValue: (id, v) => {
          const k = getPosKf(ch, id);
          if (k) updatePosKf(ch, id, { pos: setComp(k.pos, i, v) });
        },
      });
    }
    series.push({
      key: "scale",
      label: "scale",
      color: "#cfd4da",
      thin: true,
      prop: "pos",
      values: poss.map((p) => p.scale),
      keys: posTrack.map((k) => ({ id: k.id, t: k.t, v: k.scale, interp: k.interp ?? "spline" })),
      setValue: (id, v) => updatePosKf(ch, id, { scale: v }),
    });
    for (let i = 0; i < 3; i++) {
      series.push({
        key: `rot.${"xyz"[i]}`,
        label: `rot ${"xyz"[i]}`,
        color: RGB[i],
        dashed: true,
        prop: "rot",
        values: rots.map((r) => r[i]),
        keys: rotTrack.map((k) => ({ id: k.id, t: k.t, v: k.rot[i], interp: k.interp ?? "spline" })),
        setValue: (id, v) => {
          const k = getRotKf(ch, id);
          if (k) updateRotKf(ch, id, { rot: setComp(k.rot, i, v) });
        },
      });
    }
  }

  const visible = series.filter((s) => !hidden.has(s.key));

  // ---- auto-fit Y over the visible curves + their keys (AE-style) ----
  let min = Infinity;
  let max = -Infinity;
  for (const s of visible) {
    for (const v of s.values) {
      if (v < min) min = v;
      if (v > max) max = v;
    }
    for (const k of s.keys) {
      if (k.t >= view.start && k.t <= view.end) {
        if (k.v < min) min = k.v;
        if (k.v > max) max = k.v;
      }
    }
  }
  if (unified && min > 0) min = 0; // speed reads from an absolute 0 baseline
  if (!isFinite(min)) {
    min = 0;
    max = 1;
  }
  if (max - min < 1e-6) {
    min -= 1;
    max += 1;
  }
  const pad = (max - min) * 0.08;
  min -= pad;
  max += pad;

  const xTo = (t: number) => ((t - view.start) / span) * W;
  const yTo = (v: number) => H - ((v - min) / (max - min)) * H;

  // ---- drag (dots): horizontal = t, vertical = value ----
  const onDotDown = (e: React.PointerEvent, s: Series, k: { id: number; t: number; v: number }) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    svgRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = {
      sKey: s.key,
      prop: s.prop,
      id: k.id,
      x0: e.clientX,
      y0: e.clientY,
      t0: k.t,
      v0: k.v,
      tPerPx: span / rect.width,
      vPerPx: (max - min) / rect.height, // frozen at drag start (no autofit feedback)
      moved: false,
      fixedV: !!s.fixedV,
      setValue: s.setValue,
    };
  };

  const onMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (Math.hypot(dx, dy) > 3) d.moved = true;
    if (!d.moved) return;
    let t = d.t0 + dx * d.tPerPx;
    t = t < 0 ? 0 : t > MAXT ? MAXT : t;
    movePropKf(ch, d.prop, d.id, t);
    if (!d.fixedV) d.setValue(d.id, d.v0 - dy * d.vPerPx); // unified: t only
    flight.touchBody(); // drivers re-seed from the edited key (don't clobber it)
    bump();
    onRefresh();
  };

  const onUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    if (svgRef.current?.hasPointerCapture(e.pointerId)) {
      svgRef.current.releasePointerCapture(e.pointerId);
    }
    if (!d.moved) flight.setSelectedKf(ch, d.prop, d.id); // tap = select
    dragRef.current = null;
  };

  // ---- bezier inset for the selected key ----
  const selInterp =
    selKf && selKf.ch === ch ? getKfInterp(selKf.ch, selKf.prop, selKf.id) : null;
  const showInset = !!selKf && selKf.ch === ch && selInterp?.interp === "bezier";

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* legend chips (click to hide/show a component) */}
      <div style={{ position: "absolute", top: 2, left: 4, zIndex: 2, display: "flex", gap: 4, flexWrap: "wrap" }}>
        <button
          onClick={() => setUnified((u) => !u)}
          title={
            unified
              ? "vista unificada (velocidad): una curva por track — arrastrá keys en tiempo, click derecho = interp, bezier en el inset. Click para volver a x/y/z"
              : "click para colapsar x/y/z en UNA curva de velocidad (estilo speed graph de AE)"
          }
          style={{
            border: "1px solid rgba(137,212,240,.55)",
            borderRadius: 4,
            background: unified ? "rgba(137,212,240,.25)" : "transparent",
            color: "#89D4F0",
            font: "9px/1 ui-monospace,monospace",
            fontWeight: 700,
            padding: "3px 6px",
            cursor: "pointer",
          }}
        >
          {unified ? "Σ vel" : "xyz"}
        </button>
        {series.map((s) => (
          <button
            key={s.key}
            onClick={() =>
              setHidden((h) => {
                const n = new Set(h);
                if (n.has(s.key)) n.delete(s.key);
                else n.add(s.key);
                return n;
              })
            }
            title={`${s.label} — click para ${hidden.has(s.key) ? "mostrar" : "ocultar"}`}
            style={{
              border: `1px solid ${s.color}66`,
              borderRadius: 4,
              background: hidden.has(s.key) ? "transparent" : `${s.color}22`,
              color: hidden.has(s.key) ? "#5f8ca0" : s.color,
              font: "9px/1 ui-monospace,monospace",
              padding: "3px 5px",
              cursor: "pointer",
              textDecoration: hidden.has(s.key) ? "line-through" : "none",
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* value range labels */}
      <span style={rangeLabel(2)}>{max.toFixed(2)}</span>
      <span style={rangeLabel(undefined, 2)}>{min.toFixed(2)}</span>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
      >
        {/* curves */}
        {visible.map((s) => (
          <polyline
            key={s.key}
            points={s.values.map((v, i) => `${((i / N) * W).toFixed(1)},${yTo(v).toFixed(2)}`).join(" ")}
            fill="none"
            stroke={s.color}
            strokeWidth={s.thin ? 1 : 1.6}
            strokeDasharray={s.dashed ? "5 4" : undefined}
            vectorEffect="non-scaling-stroke"
            opacity={0.9}
          />
        ))}
        {/* keyframe dots */}
        {visible.map((s) =>
          s.keys
            .filter((k) => k.t >= view.start - 1e-6 && k.t <= view.end + 1e-6)
            .map((k) => {
              const on = selKf?.ch === ch && selKf.prop === s.prop && selKf.id === k.id;
              return (
                <g key={`${s.key}:${k.id}`}>
                  {/* fat invisible hit area */}
                  <circle
                    cx={xTo(k.t)}
                    cy={yTo(k.v)}
                    r={9}
                    fill="transparent"
                    style={{ cursor: "grab" }}
                    onPointerDown={(e) => onDotDown(e, s, k)}
                    onContextMenu={(e) => onCtx(e, ch, s.prop, k.id)}
                  >
                    <title>{`${s.label} kf #${k.id} @ t=${k.t.toFixed(2)}${s.fixedV ? "" : ` = ${k.v.toFixed(2)}`} · interp: ${k.interp} (arrastrar: ${s.fixedV ? "tiempo" : "tiempo/valor"} · click derecho: interp)`}</title>
                  </circle>
                  <circle
                    cx={xTo(k.t)}
                    cy={yTo(k.v)}
                    r={on ? 4.5 : 3.2}
                    fill={on ? "#fff" : s.color}
                    stroke={on ? s.color : "#0e0b1e"}
                    strokeWidth={1.2}
                    pointerEvents="none"
                  />
                </g>
              );
            }),
        )}
      </svg>

      {showInset && selKf && selInterp && (
        <BezierInset
          bez={selInterp.bez}
          onChange={(bez) => {
            setKfInterp(selKf.ch, selKf.prop, selKf.id, "bezier", bez);
            bump();
            onRefresh();
          }}
        />
      )}
    </div>
  );
}

/** Mini normalized (0..1 × 0..1) cubic-bezier editor — the two yellow handles,
 * AE-style, editing the selected key's segment TIMING. */
function BezierInset({ bez, onChange }: { bez: Bez; onChange: (b: Bez) => void }) {
  const ref = useRef<SVGSVGElement>(null);
  const dragging = useRef<0 | 1 | null>(null);

  // y range drawn: -0.25 .. 1.25 (overshoot room)
  const X = (u: number) => u * 100;
  const Y = (v: number) => 100 - ((v + 0.25) / 1.5) * 100;

  const onDown = (e: React.PointerEvent, h: 0 | 1) => {
    e.stopPropagation();
    ref.current?.setPointerCapture(e.pointerId);
    dragging.current = h;
  };
  const onMove = (e: React.PointerEvent) => {
    const h = dragging.current;
    if (h === null) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    let u = (e.clientX - rect.left) / rect.width;
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    let v = 1.25 - ((e.clientY - rect.top) / rect.height) * 1.5;
    v = v < -0.25 ? -0.25 : v > 1.25 ? 1.25 : v;
    const next: Bez = [...bez] as Bez;
    next[h * 2] = +u.toFixed(3);
    next[h * 2 + 1] = +v.toFixed(3);
    onChange(next);
  };
  const onUp = (e: React.PointerEvent) => {
    if (ref.current?.hasPointerCapture(e.pointerId)) ref.current.releasePointerCapture(e.pointerId);
    dragging.current = null;
  };

  // parametric curve points
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = 3 * u * (1 - u) * (1 - u) * bez[0] + 3 * u * u * (1 - u) * bez[2] + u * u * u;
    const y = 3 * u * (1 - u) * (1 - u) * bez[1] + 3 * u * u * (1 - u) * bez[3] + u * u * u;
    pts.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`);
  }

  return (
    <div
      style={{
        position: "absolute",
        right: 8,
        bottom: 8,
        width: 116,
        height: 116,
        zIndex: 3,
        background: "rgba(7,6,15,.92)",
        border: "1px solid rgba(137,212,240,.4)",
        borderRadius: 8,
        padding: 6,
      }}
      title="timing bezier del segmento seleccionado (arrastrá los handles)"
    >
      <svg
        ref={ref}
        viewBox="0 0 100 100"
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ width: "100%", height: "100%", overflow: "visible", touchAction: "none" }}
      >
        {/* unit box */}
        <rect x={0} y={Y(1)} width={100} height={Y(0) - Y(1)} fill="none" stroke="rgba(137,212,240,.25)" />
        <polyline points={pts.join(" ")} fill="none" stroke="#89D4F0" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
        {/* handle arms */}
        <line x1={X(0)} y1={Y(0)} x2={X(bez[0])} y2={Y(bez[1])} stroke="#ffd43b" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <line x1={X(1)} y1={Y(1)} x2={X(bez[2])} y2={Y(bez[3])} stroke="#ffd43b" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <circle cx={X(bez[0])} cy={Y(bez[1])} r={5} fill="#ffd43b" style={{ cursor: "grab" }} onPointerDown={(e) => onDown(e, 0)} />
        <circle cx={X(bez[2])} cy={Y(bez[3])} r={5} fill="#ffd43b" style={{ cursor: "grab" }} onPointerDown={(e) => onDown(e, 1)} />
      </svg>
    </div>
  );
}

const rangeLabel = (top?: number, bottom?: number): React.CSSProperties => ({
  position: "absolute",
  ...(top !== undefined ? { top } : {}),
  ...(bottom !== undefined ? { bottom } : {}),
  right: 4,
  zIndex: 2,
  font: "9px/1 ui-monospace,monospace",
  color: "#5f8ca0",
  pointerEvents: "none",
});
