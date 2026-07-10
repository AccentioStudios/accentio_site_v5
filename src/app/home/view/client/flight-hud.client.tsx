"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flight, type Tool } from "../../vm/flight-progress.store";
import { BODIES } from "./three/flight-keyframes";

const ACCENT = "#89D4F0";

type Vec3 = [number, number, number];

/** Center of the currently-selected target (for spawning a null at it) — the
 * LIVE rendered position (registry object; bodies/rocket are scene-root groups,
 * so local position == world position). */
function targetCenter(target: number, sel: number): Vec3 {
  if (target === -3) {
    const n = flight.getNull(sel);
    if (n) return n.pos;
  }
  const o = flight.getBody(target);
  if (o) return [o.position.x, o.position.y, o.position.z];
  if (target === -1) return flight.getRocketReadout().pos;
  return flight.getCamReadout().look; // fallback: where the camera is looking
}

function targetName(target: number, sel: number): string {
  if (target === -1) return "Cohete";
  if (target === -2) return "Sol";
  if (target === -3) {
    const n = flight.getNull(sel);
    return n ? `Nulo #${n.id}` : "Nulo (ninguno)";
  }
  const def = BODIES[target];
  return def ? `${def.id}${def.model ? ` (${def.model})` : ""}` : `Cuerpo ${target}`;
}

const TOOLS: { key: Tool; glyph: string; label: string }[] = [
  { key: "select", glyph: "▣", label: "Seleccionar (Q)" },
  { key: "translate", glyph: "✥", label: "Mover (W)" },
  { key: "rotate", glyph: "⟳", label: "Rotar (E)" },
  { key: "scale", glyph: "⤢", label: "Escalar (R)" },
  { key: "freecam", glyph: "✈", label: "Cámara libre (F) — WASD vuela (Q/E baja/sube, Shift rápido), arrastrar mira; auto-crea keyframe de cámara en el playhead" },
];

/** Every binding in the suite — the '?' overlay renders this. */
const SHORTCUTS: [string, string][] = [
  ["Q / W / E / R", "seleccionar · mover · rotar · escalar"],
  ["F", "cámara libre on/off (WASD + Q/E vuelan, Shift rápido, arrastrar mira)"],
  ["espacio", "play / pausa (loopea dentro de la ventana de zoom)"],
  ["click ruler", "mover el playhead (arrastrá para scrubbear)"],
  ["click rombo", "seleccionar keyframe (mantené 500ms para moverlo en tiempo)"],
  ["click derecho rombo", "plantillas de interpolación (spline/ease/linear/bezier)"],
  ["⌃C / ⌃V", "copiar / pegar keyframe (sobre otro key o en el playhead)"],
  ["Supr", "borrar keyframe seleccionado"],
  ["rueda", "zoom del timeline (⇧rueda = pan)"],
  ["📈", "graph editor — arrastrar puntos edita t/valor; Σ vel = curva de velocidad"],
  ["click en cuerpo", "seleccionar target (muestra su carril)"],
  ["?", "esta ayuda"],
];

/**
 * DEV-ONLY editor HUD (Blender-style chrome): a left tool rail, top switches
 * (axis space + orbit pivot), a bottom-right target label, and the right-click
 * context menu (add a null at the selected target's center). Mounted dev-only in
 * the storyboard shell, so it never ships to production.
 */
export function FlightHud() {
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const tool = useSyncExternalStore(flight.subscribeTune, flight.getTool, flight.getTool);
  const space = useSyncExternalStore(flight.subscribeTune, flight.getTuneSpace, flight.getTuneSpace);
  const pivot = useSyncExternalStore(flight.subscribeTune, flight.getPivotMode, flight.getPivotMode);
  const target = useSyncExternalStore(flight.subscribeTune, flight.getTuneTarget, flight.getTuneTarget);
  const sel = useSyncExternalStore(flight.subscribeTune, flight.getSelectedNull, flight.getSelectedNull);
  useSyncExternalStore(flight.subscribeTune, flight.getNullVersion, flight.getNullVersion);
  const ctx = useSyncExternalStore(flight.subscribeTune, flight.getCtxMenu, flight.getCtxMenu);

  // close the context menu on outside-click / Esc
  useEffect(() => {
    if (!ctx.open) return;
    const close = () => flight.closeCtxMenu();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") flight.closeCtxMenu();
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [ctx.open]);

  // tool hotkeys (Q/W/E/R/F) + '?' help overlay. Freecam owns WASD/Q/E while
  // active, so only F (exit) works there — never steal its fly keys.
  const [showHelp, setShowHelp] = useState(false);
  useEffect(() => {
    if (!tune.active) return;
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const typing =
        !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "?") {
        setShowHelp((h) => !h);
        return;
      }
      if (e.key === "Escape") {
        setShowHelp(false);
        return;
      }
      const k = e.key.toLowerCase();
      const cur = flight.getTool();
      if (k === "f") {
        flight.setTool(cur === "freecam" ? "select" : "freecam");
        return;
      }
      if (cur === "freecam") return; // Q/W/E belong to flying
      const map: Partial<Record<string, Tool>> = { q: "select", w: "translate", e: "rotate", r: "scale" };
      const next = map[k];
      if (next) flight.setTool(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tune.active]);

  if (!tune.active) return null;

  const addNullAtTarget = () => {
    const c = targetCenter(target, sel);
    flight.addNull([c[0], c[1], c[2]]);
    flight.setTuneTarget(-3);
    flight.setTool("translate"); // ready to move it immediately
    flight.closeCtxMenu();
  };

  return (
    <>
      {/* ── left tool rail ───────────────────────────────────────────── */}
      <div style={railStyle}>
        {TOOLS.map((t) => (
          <button
            key={t.key}
            title={t.label}
            onClick={() => flight.setTool(t.key)}
            style={toolBtn(tool === t.key)}
          >
            <span style={{ fontSize: 16, lineHeight: 1 }}>{t.glyph}</span>
          </button>
        ))}
        <button title="atajos de teclado (?)" onClick={() => setShowHelp((h) => !h)} style={toolBtn(showHelp)}>
          <span style={{ fontSize: 14, lineHeight: 1 }}>?</span>
        </button>
      </div>

      {/* ── '?' shortcuts overlay ────────────────────────────────────── */}
      {showHelp && (
        <div
          onPointerDown={() => setShowHelp(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 70,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(7,6,15,.55)",
          }}
        >
          <div
            onPointerDown={(e) => e.stopPropagation()}
            style={{
              background: "rgba(7,6,15,.96)",
              border: `1px solid ${ACCENT}66`,
              borderRadius: 10,
              padding: "16px 20px",
              maxWidth: 520,
              maxHeight: "70vh",
              overflowY: "auto",
              font: "12px/1.6 ui-monospace,monospace",
              color: "#cfe8f5",
              boxShadow: "0 12px 40px rgba(0,0,0,.5)",
            }}
          >
            <div style={{ color: ACCENT, fontWeight: 700, marginBottom: 8 }}>Atajos — suite de animación</div>
            <table style={{ borderCollapse: "collapse" }}>
              <tbody>
                {SHORTCUTS.map(([keys, desc]) => (
                  <tr key={keys}>
                    <td style={{ padding: "2px 14px 2px 0", color: ACCENT, whiteSpace: "nowrap", verticalAlign: "top" }}>{keys}</td>
                    <td style={{ padding: "2px 0", color: "#9fc7d8" }}>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 10, color: "#5f8ca0", fontSize: 10 }}>Esc o click afuera para cerrar</div>
          </div>
        </div>
      )}

      {/* ── top-left camera move pad (only when the camera is free) ──── */}
      {!tune.scrollerTop && <CameraMovePad />}

      {/* ── top switches ─────────────────────────────────────────────── */}
      <div style={topBarStyle}>
        <Segmented
          label="Ejes"
          value={space}
          options={[
            ["world", "World"],
            ["local", "Local"],
          ]}
          onPick={(v) => flight.setTuneSpace(v as "world" | "local")}
        />
        <Segmented
          label="Órbita"
          value={pivot}
          options={[
            ["world", "World"],
            ["object", "Object"],
          ]}
          onPick={(v) => flight.setPivotMode(v as "world" | "object")}
        />
      </div>

      {/* ── bottom-right target label ────────────────────────────────── */}
      <div style={targetBoxStyle}>
        <div style={{ color: ACCENT, fontWeight: 700 }}>{targetName(target, sel)}</div>
        <div style={{ color: "#7fb8cf", fontSize: 10, marginTop: 2 }}>
          tool: {tool} · ejes: {space} · órbita: {pivot}
        </div>
      </div>

      {/* ── right-click context menu ─────────────────────────────────── */}
      {ctx.open && (
        <div
          style={{
            ...ctxMenuStyle,
            // keep the menu inside the viewport when opened near an edge
            left: Math.min(ctx.x, window.innerWidth - 250),
            top: Math.min(ctx.y, window.innerHeight - 48),
          }}
          // don't let the click that opens/uses the menu bubble to the outside-closer
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button style={ctxItem} onClick={addNullAtTarget}>
            ＋ Agregar nulo (centro del target)
          </button>
        </div>
      )}
    </>
  );
}

/**
 * Blender-style camera mover (the "hand"/zoom cluster, here top-left): drag the
 * pad to truck the camera in the view plane (content follows the pointer, like
 * Blender's hand tool); drag the vertical strip to dolly along the view axis.
 * The pad only accumulates px deltas into the store — the dev orbit controller
 * (inside the Canvas) drains and applies them per frame, and persists the shot
 * into the selected rocket keyframe exactly like an orbit drag.
 */
function CameraMovePad() {
  const drag = useRef<{ id: number; kind: "pan" | "dolly"; x: number; y: number } | null>(null);

  const onDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const kind = el.dataset.kind === "dolly" ? "dolly" : "pan";
    drag.current = { id: e.pointerId, kind, x: e.clientX, y: e.clientY };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    if (d.kind === "pan") flight.nudgeCam(dx, dy, 0);
    else flight.nudgeCam(0, 0, dy);
  };
  const onUp = (e: React.PointerEvent) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };

  return (
    <div style={camPadStyle}>
      <div
        title="Mover cámara (arrastrar: plano de vista)"
        data-kind="pan"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={camPadCircle}
      >
        ✥
      </div>
      <div
        title="Acercar / alejar (arrastrar vertical)"
        data-kind="dolly"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={camDollyStrip}
      >
        ⇕
      </div>
    </div>
  );
}

function Segmented({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onPick: (v: string) => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ color: "#7fb8cf", fontSize: 11 }}>{label}</span>
      <div style={{ display: "flex", border: `1px solid ${ACCENT}55`, borderRadius: 6, overflow: "hidden" }}>
        {options.map(([v, txt]) => (
          <button key={v} onClick={() => onPick(v)} style={segBtn(value === v)}>
            {txt}
          </button>
        ))}
      </div>
    </div>
  );
}

const panel: React.CSSProperties = {
  position: "fixed",
  zIndex: 60,
  background: "rgba(7,6,15,.9)",
  border: `1px solid ${ACCENT}66`,
  borderRadius: 8,
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)",
  pointerEvents: "auto",
  color: "#cfe8f5",
  font: "12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace",
  userSelect: "none",
};

const railStyle: React.CSSProperties = {
  ...panel,
  left: 12,
  top: "50%",
  transform: "translateY(-50%)",
  display: "flex",
  flexDirection: "column",
  gap: 6,
  padding: 6,
};

const topBarStyle: React.CSSProperties = {
  ...panel,
  top: 12,
  left: "50%",
  transform: "translateX(-50%)",
  display: "flex",
  gap: 16,
  padding: "8px 12px",
};

const targetBoxStyle: React.CSSProperties = {
  ...panel,
  right: 16,
  // sit right ABOVE the timeline bar, whatever its current height
  bottom: "calc(var(--fl-timeline-h, 70px) + 12px)",
  padding: "8px 12px",
  minWidth: 160,
  textAlign: "right",
};

const ctxMenuStyle: React.CSSProperties = {
  ...panel,
  padding: 4,
};

const camPadStyle: React.CSSProperties = {
  ...panel,
  left: 12,
  top: 12,
  display: "flex",
  alignItems: "stretch",
  gap: 6,
  padding: 6,
};

const camPadCircle: React.CSSProperties = {
  width: 46,
  height: 46,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "50%",
  border: `1px solid ${ACCENT}66`,
  background: `${ACCENT}14`,
  color: "#cfe8f5",
  fontSize: 18,
  cursor: "grab",
  touchAction: "none",
  userSelect: "none",
};

const camDollyStrip: React.CSSProperties = {
  width: 20,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 10,
  border: `1px solid ${ACCENT}66`,
  background: `${ACCENT}0d`,
  color: "#9fc7d8",
  fontSize: 13,
  cursor: "ns-resize",
  touchAction: "none",
  userSelect: "none",
};

function toolBtn(active: boolean): React.CSSProperties {
  return {
    width: 34,
    height: 34,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    border: `1px solid ${active ? ACCENT : ACCENT + "40"}`,
    background: active ? ACCENT + "22" : "transparent",
    color: active ? "#eaf7ff" : "#9fc7d8",
    cursor: "pointer",
  };
}

function segBtn(active: boolean): React.CSSProperties {
  return {
    padding: "4px 10px",
    border: "none",
    background: active ? ACCENT + "33" : "transparent",
    color: active ? "#eaf7ff" : "#9fc7d8",
    font: "11px/1 ui-monospace,monospace",
    cursor: "pointer",
  };
}

const ctxItem: React.CSSProperties = {
  display: "block",
  width: "100%",
  textAlign: "left",
  padding: "8px 12px",
  border: "none",
  background: "transparent",
  color: "#cfe8f5",
  font: "12px/1.3 ui-monospace,monospace",
  cursor: "pointer",
  borderRadius: 6,
  whiteSpace: "nowrap",
};
