"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flight } from "../../vm/flight-progress.store";
import {
  SLIDE_COUNT,
  CAM_CH,
  ROCKET_CH,
  listChannels,
  channelForTarget,
  getPropKfs,
  getSummaryKfs,
  getPosKf,
  getRotKf,
  getCamKf,
  getKfInterp,
  setKfInterp,
  nearestPropKf,
  addPosKf,
  addRotKf,
  addCamKf,
  addPoseKfs,
  removePropKf,
  movePropKf,
  updatePosKf,
  updateRotKf,
  updateCamKf,
  type Prop,
  type Interp,
  type Bez,
} from "./three/flight-keyframes";
import { FlightGraph } from "./flight-graph.client";

/** Timeline domain: slide-space 0 .. SLIDE_COUNT-1 (one tick per slide). */
const MAXT = SLIDE_COUNT - 1;

/** Zoom view window, in slide-space. Wheel zooms around the cursor (After
 * Effects style), Shift+wheel pans, the navigator strip pans/resizes. */
interface View {
  start: number;
  end: number;
}
const FULL_VIEW: View = { start: 0, end: MAXT };
const MIN_SPAN = 0.2; // max zoom-in: a fifth of a slide across the whole track

const clampView = (start: number, end: number): View => {
  let s = start;
  let e = end;
  if (e - s < MIN_SPAN) e = s + MIN_SPAN;
  if (e - s > MAXT) {
    s = 0;
    e = MAXT;
  }
  if (s < 0) {
    e -= s;
    s = 0;
  }
  if (e > MAXT) {
    s -= e - MAXT;
    e = MAXT;
    if (s < 0) s = 0;
  }
  return { start: s, end: e };
};

const LANE_H = 22; // px per lane row
const HEAD_H = 14; // px for the slide-tick header row
const NAV_H = 9; // px for the zoom navigator strip
const GRAPH_H = 170; // px for the AE-style graph editor area
const ACCENT = "#89D4F0";
const CAM_ACCENT = "#ffb86b"; // cam keys
const ROT_ACCENT = "#c792ea"; // rot keys (pos keys use ACCENT)

const INTERP_OPTIONS: { key: Interp; label: string; hint: string }[] = [
  { key: "spline", label: "Spline", hint: "curva Catmull-Rom, fluido entre keys (default)" },
  { key: "ease", label: "Ease", hint: "frena y arranca en cada key (smoothstep)" },
  { key: "linear", label: "Linear", hint: "recto, velocidad constante" },
  { key: "bezier", label: "Bezier…", hint: "timing custom — editá los handles en el graph 📈" },
];

/** One visible dope-sheet row. */
type Row =
  | { key: string; ch: string; kind: "summary"; label: string }
  | { key: string; ch: string; kind: "cam"; label: string }
  | { key: string; ch: string; kind: "prop"; prop: "pos" | "rot" };

type Drag =
  | { kind: "handle" }
  | { kind: "kf"; ch: string; prop: Prop; id: number }
  | { kind: "group"; ch: string; posId: number; rotId: number }
  | null;
type NavDrag = { kind: "pan"; grabT: number } | { kind: "left" } | { kind: "right" } | null;

/** Clipboard: one keyframe's VALUE (+ its interp) + where it came from. */
type ClipMeta = { ch: string; srcId: number; interp?: Interp; bez?: Bez };
type Clip =
  | (ClipMeta & { prop: "pos"; pos: [number, number, number]; scale: number })
  | (ClipMeta & { prop: "rot"; rot: [number, number, number] })
  | (ClipMeta & { prop: "cam"; pos: [number, number, number]; look: [number, number, number] });

/**
 * Dev-only flight timeline — a fixed dope-sheet pinned to the bottom of the
 * page, one LANE per channel, Blender-style. Object lanes are SUMMARY rows
 * (union of their property keys); the ▶ arrow expands the pos / rot sub-lanes
 * so position and rotation are keyed/moved/deleted separately (AE-style).
 *
 * Playhead tracks live scroll progress; scrubbing is handle-only. Diamonds:
 * click selects (+ jumps the playhead), hold 500ms drags in time (a summary
 * diamond drags its whole group). ＋ keys the dropdown's channel at the
 * playhead (both properties for objects) and un-hides its lane; each sub-lane
 * label has its own ＋ for single-property keys. The eye hides a lane (never
 * the camera). Publishes its real height as --fl-timeline-h so the HUD boxes
 * anchor ABOVE the bar instead of underneath it.
 */
export function FlightTimeline() {
  const tune = useSyncExternalStore(flight.subscribeTune, flight.getTune, flight.getTune);
  const selKf = useSyncExternalStore(flight.subscribeTune, flight.getSelectedKf, flight.getSelectedKf);
  useSyncExternalStore(flight.subscribeTune, flight.getLaneVersion, flight.getLaneVersion);

  const barRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const tLabelRef = useRef<HTMLSpanElement>(null);
  const dragRef = useRef<Drag>(null);
  const navDragRef = useRef<NavDrag>(null);
  const clipRef = useRef<Clip | null>(null);
  const armTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const armStartRef = useRef<{ x: number; y: number } | null>(null); // pointerdown spot of a pending hold
  const [armedKey, setArmedKey] = useState<string | null>(null); // rowKey:id armed for time-drag
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [addCh, setAddCh] = useState<string>(ROCKET_CH); // channel the ＋ button targets
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [graphMode, setGraphMode] = useState(false); // AE-style graph editor toggle
  // play ▶ (space): advances progress at `speed` slides/s inside the zoom
  // window (loops at its end) — refs so the RAF loop reads them without deps
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  const [speed, setSpeed] = useState(0.5);
  const speedRef = useRef(0.5);
  const lastTsRef = useRef<number | null>(null);
  const togglePlay = () => {
    playingRef.current = !playingRef.current;
    lastTsRef.current = null; // fresh dt on resume
    setPlaying(playingRef.current);
  };
  // right-click interp menu (templates); targets = the group's keys on summary
  const [interpMenu, setInterpMenu] = useState<{
    x: number;
    y: number;
    targets: { ch: string; prop: Prop; id: number }[];
    current: Interp;
  } | null>(null);
  // markers are read straight from the tracks at render; this just invalidates
  const [, setRev] = useState(0);
  const refresh = () => setRev((r) => r + 1);

  // zoom view window (AE-style). Mirrored into a ref for the RAF playhead loop.
  const [view, setView] = useState<View>(FULL_VIEW);
  const viewRef = useRef<View>(FULL_VIEW);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  /** t (slide-space) → % inside the current zoom window. */
  const pct = (t: number) => {
    const p = ((t - view.start) / (view.end - view.start)) * 100;
    return p < 0 ? 0 : p > 100 ? 100 : p;
  };
  const inView = (t: number) => t >= view.start - 1e-6 && t <= view.end + 1e-6;

  // the ＋ dropdown follows the tuner/click-select target (rocket→rocket,
  // sun→sun, planet→its lane; nulls aren't keyframed → keep the last channel)
  // and the FREECAM tool (picking it targets the camera automatically).
  // Subscribed directly (setState in the subscription callback) and guarded on
  // ACTUAL changes so unrelated notifies never stomp a manual pick.
  useEffect(() => {
    let prevTarget = flight.getTuneTarget();
    let prevTool = flight.getTool();
    return flight.subscribeTune(() => {
      const tool = flight.getTool();
      if (tool !== prevTool) {
        prevTool = tool;
        if (tool === "freecam") {
          setAddCh(CAM_CH);
          prevTarget = flight.getTuneTarget();
          return;
        }
      }
      const t = flight.getTuneTarget();
      if (t === prevTarget) return;
      prevTarget = t;
      const ch = channelForTarget(t);
      if (ch) setAddCh(ch);
    });
  }, []);

  // visible dope-sheet rows: summary per channel (+ its sub-lanes when expanded)
  const rows: Row[] = [];
  for (const c of listChannels()) {
    if (flight.isLaneHidden(c.id)) continue;
    if (c.kind === "cam") {
      rows.push({ key: c.id, ch: c.id, kind: "cam", label: c.label });
    } else {
      rows.push({ key: c.id, ch: c.id, kind: "summary", label: c.label });
      if (expanded[c.id]) {
        rows.push({ key: `${c.id}/pos`, ch: c.id, kind: "prop", prop: "pos" });
        rows.push({ key: `${c.id}/rot`, ch: c.id, kind: "prop", prop: "rot" });
      }
    }
  }

  const canDelete = !!selKf && getPropKfs(selKf.ch, selKf.prop).length > 1;

  const doDelete = () => {
    const s = flight.getSelectedKf();
    if (s && removePropKf(s.ch, s.prop, s.id)) {
      flight.clearSelectedKf();
      refresh();
    }
    setConfirmOpen(false);
  };

  // publish the bar's real height so HUD boxes can sit ABOVE the timeline
  useEffect(() => {
    if (!tune.active) return;
    const el = barRef.current;
    if (!el) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty("--fl-timeline-h", `${el.offsetHeight}px`);
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--fl-timeline-h");
    };
  }, [tune.active]);

  // live playhead from scroll/park progress — DOM writes only, no re-render.
  // Reads the zoom window via viewRef; outside it the playhead goes off-screen.
  useEffect(() => {
    if (!tune.active) return;
    let raf = 0;
    const loop = (ts: number) => {
      // play ▶: advance progress at speed slides/s, looping the zoom window
      if (playingRef.current) {
        const last = lastTsRef.current;
        lastTsRef.current = ts;
        if (last !== null) {
          const dt = Math.min(0.1, (ts - last) / 1000); // clamp tab-switch jumps
          const v = viewRef.current;
          let t = flight.getProgress() + dt * speedRef.current;
          if (t > v.end || t < v.start) t = v.start; // wrap inside the window
          // seek clamps to the measured range — never wrap ABOVE it (deadlock)
          t = Math.min(t, flight.getMaxProgress());
          flight.seek(t);
        }
      }
      const p = flight.getProgress();
      const el = playheadRef.current;
      if (el) {
        const v = viewRef.current;
        const frac = (p - v.start) / (v.end - v.start);
        if (frac < 0 || frac > 1) {
          el.style.display = "none";
        } else {
          el.style.display = "block";
          el.style.left = `${frac * 100}%`;
        }
      }
      if (tLabelRef.current) tLabelRef.current.textContent = p.toFixed(2);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      playingRef.current = false; // leaving tune mode stops playback
      setPlaying(false);
    };
  }, [tune.active]);

  // AE-style zoom: wheel zooms around the cursor's t, Shift+wheel pans. Native
  // listener (passive: false) — React's synthetic wheel can't preventDefault,
  // and Ctrl+wheel must not browser-zoom while over the timeline.
  useEffect(() => {
    if (!tune.active) return;
    const el = trackRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1;
      const d = e.deltaY * unit;
      setView((prev) => {
        const span = prev.end - prev.start;
        if (e.shiftKey) {
          const move = span * 0.0012 * d;
          return clampView(prev.start + move, prev.end + move);
        }
        const rect = el.getBoundingClientRect();
        let x = (e.clientX - rect.left) / rect.width;
        x = x < 0 ? 0 : x > 1 ? 1 : x;
        const anchor = prev.start + x * span; // t under the cursor stays put
        const factor = Math.exp(d * 0.0015); // wheel down = zoom out
        const newSpan = Math.min(MAXT, Math.max(MIN_SPAN, span * factor));
        return clampView(anchor - x * newSpan, anchor + (1 - x) * newSpan);
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [tune.active]);

  // Ctrl/Cmd + C/V : copy the selected keyframe's VALUE / paste it (onto a
  // selected keyframe of the same property, or into the clip's own track at
  // the playhead when nothing matching is selected).
  useEffect(() => {
    if (!tune.active) return;
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const typing =
        !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
      if ((e.key === "Delete" || e.key === "Backspace") && !typing) {
        const s = flight.getSelectedKf();
        if (s && getPropKfs(s.ch, s.prop).length > 1) {
          e.preventDefault();
          setConfirmOpen(true);
        }
        return;
      }
      if (e.key === " " && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault(); // don't let space click a focused button / scroll
        togglePlay();
        return;
      }
      if (!(e.ctrlKey || e.metaKey)) return;
      // Only bail on genuine multi-line/rich text editing — NOT leva's number
      // <input>s (which would otherwise swallow every Ctrl+C/V in tune mode).
      if (el && (el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      const key = e.key.toLowerCase();

      if (key === "c") {
        if (window.getSelection()?.toString()) return; // real text selection
        const s = flight.getSelectedKf();
        if (!s) return;
        const meta = (kf: { interp?: Interp; bez?: Bez }) => ({
          srcId: s.id,
          interp: kf.interp,
          bez: kf.bez ? ([...kf.bez] as Bez) : undefined,
        });
        if (s.prop === "cam") {
          const kf = getCamKf(s.id);
          if (kf) clipRef.current = { ch: s.ch, prop: "cam", pos: [...kf.pos], look: [...kf.look], ...meta(kf) };
        } else if (s.prop === "pos") {
          const kf = getPosKf(s.ch, s.id);
          if (kf) clipRef.current = { ch: s.ch, prop: "pos", pos: [...kf.pos], scale: kf.scale, ...meta(kf) };
        } else {
          const kf = getRotKf(s.ch, s.id);
          if (kf) clipRef.current = { ch: s.ch, prop: "rot", rot: [...kf.rot], ...meta(kf) };
        }
        e.preventDefault();
      } else if (key === "v") {
        const clip = clipRef.current;
        if (!clip) return;
        // interp travels with the paste (overwrites the target's — AE-like)
        const applyTo = (ch: string, id: number) => {
          const m = { interp: clip.interp, bez: clip.bez ? ([...clip.bez] as Bez) : undefined };
          if (clip.prop === "cam") updateCamKf(id, { pos: [...clip.pos], look: [...clip.look], ...m });
          else if (clip.prop === "pos") updatePosKf(ch, id, { pos: [...clip.pos], scale: clip.scale, ...m });
          else updateRotKf(ch, id, { rot: [...clip.rot], ...m });
          flight.touchBody(); // drivers re-seed from the pasted values
        };
        const s = flight.getSelectedKf();
        // Paste onto a selected key of the same prop — UNLESS it's the very key
        // we copied from (the usual copy → scrub → paste flow leaves the source
        // selected; pasting onto itself would be an invisible no-op). In that
        // case fall through to the playhead paste.
        const ontoSource = !!s && s.ch === clip.ch && s.prop === clip.prop && s.id === clip.srcId;
        if (s && s.prop === clip.prop && !ontoSource) {
          applyTo(s.ch, s.id); // paste onto the selected key (value only, keeps t)
        } else {
          const t = flight.getProgress();
          const near = nearestPropKf(clip.ch, clip.prop, t);
          const id =
            near >= 0
              ? near
              : clip.prop === "cam"
                ? addCamKf(t)
                : clip.prop === "pos"
                  ? addPosKf(clip.ch, t)
                  : addRotKf(clip.ch, t);
          applyTo(clip.ch, id);
          flight.setLaneHidden(clip.ch, false);
          flight.setSelectedKf(clip.ch, clip.prop, id);
        }
        refresh();
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tune.active]);

  // clear a pending hold-timer on unmount
  useEffect(() => () => {
    if (armTimerRef.current) clearTimeout(armTimerRef.current);
  }, []);

  // interp menu: close on outside-click / Esc
  useEffect(() => {
    if (!interpMenu) return;
    const close = () => setInterpMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInterpMenu(null);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [interpMenu]);

  // delete-confirmation modal: Enter = delete, Esc = cancel
  useEffect(() => {
    if (!confirmOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        doDelete();
      } else if (e.key === "Escape") {
        e.preventDefault();
        setConfirmOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmOpen]);

  if (!tune.active) return null;

  /** Pointer x → t inside the CURRENT zoom window (track region). */
  const tFromEvent = (e: { clientX: number }) => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    let x = (e.clientX - rect.left) / rect.width;
    x = x < 0 ? 0 : x > 1 ? 1 : x;
    return view.start + x * (view.end - view.start);
  };

  /** Pointer x → t over the FULL domain (navigator strip). */
  const tFromNav = (e: { clientX: number }) => {
    const el = navRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    let x = (e.clientX - rect.left) / rect.width;
    x = x < 0 ? 0 : x > 1 ? 1 : x;
    return x * MAXT;
  };

  const onNavDown = (e: React.PointerEvent, kind: "pan" | "left" | "right") => {
    e.stopPropagation();
    navRef.current?.setPointerCapture(e.pointerId);
    navDragRef.current = kind === "pan" ? { kind, grabT: tFromNav(e) - view.start } : { kind };
  };

  const onNavMove = (e: React.PointerEvent) => {
    const d = navDragRef.current;
    if (!d) return;
    const t = tFromNav(e);
    setView((prev) => {
      const span = prev.end - prev.start;
      if (d.kind === "pan") return clampView(t - d.grabT, t - d.grabT + span);
      if (d.kind === "left") return clampView(Math.min(t, prev.end - MIN_SPAN), prev.end);
      return clampView(prev.start, Math.max(t, prev.start + MIN_SPAN));
    });
  };

  const onNavUp = (e: React.PointerEvent) => {
    if (navRef.current?.hasPointerCapture(e.pointerId)) {
      navRef.current.releasePointerCapture(e.pointerId);
    }
    navDragRef.current = null;
  };

  const onHandleDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    // grab the handle to scrub; deselect so the preview camera follows the timeline
    flight.clearSelectedKf();
    dragRef.current = { kind: "handle" };
    trackRef.current?.setPointerCapture(e.pointerId);
  };

  /** Shared select + arm-for-time-drag for any diamond. */
  const armMarker = (e: React.PointerEvent, t: number, drag: Drag, armKey: string) => {
    e.stopPropagation();
    flight.seek(t);
    trackRef.current?.setPointerCapture(e.pointerId);
    if (armTimerRef.current) clearTimeout(armTimerRef.current);
    armStartRef.current = { x: e.clientX, y: e.clientY };
    armTimerRef.current = setTimeout(() => {
      dragRef.current = drag;
      setArmedKey(armKey);
    }, 500);
  };

  const onPropDown = (e: React.PointerEvent, ch: string, prop: Prop, id: number, t: number) => {
    if (e.button !== 0) return; // right-click = interp menu (onContextMenu)
    flight.setSelectedKf(ch, prop, id);
    armMarker(e, t, { kind: "kf", ch, prop, id }, `${ch}/${prop}:${id}`);
  };

  const onSummaryDown = (e: React.PointerEvent, ch: string, g: { t: number; posId: number; rotId: number }) => {
    if (e.button !== 0) return; // right-click = interp menu (onContextMenu)
    // summary tap selects the pos key when present (translate is the common
    // edit), else the rot key; the 500ms hold drags the WHOLE group in time.
    if (g.posId >= 0) flight.setSelectedKf(ch, "pos", g.posId);
    else flight.setSelectedKf(ch, "rot", g.rotId);
    armMarker(e, g.t, { kind: "group", ch, posId: g.posId, rotId: g.rotId }, `${ch}:g${g.posId}:${g.rotId}`);
  };

  const onMove = (e: React.PointerEvent) => {
    // a pending 500ms hold CANCELS if the pointer wanders first — otherwise the
    // arm fires mid-gesture and the next 1px move teleports the key here
    if (armTimerRef.current && armStartRef.current) {
      const a = armStartRef.current;
      if (Math.hypot(e.clientX - a.x, e.clientY - a.y) > 4) {
        clearTimeout(armTimerRef.current);
        armTimerRef.current = null;
        armStartRef.current = null;
      }
    }
    const d = dragRef.current;
    if (!d) return; // not dragging yet (handle not grabbed, or hold not armed)
    const t = tFromEvent(e);
    if (d.kind === "kf") {
      movePropKf(d.ch, d.prop, d.id, t);
      flight.touchBody(); // drivers re-seed at the moving t
      refresh();
    } else if (d.kind === "group") {
      if (d.posId >= 0) movePropKf(d.ch, "pos", d.posId, t);
      if (d.rotId >= 0) movePropKf(d.ch, "rot", d.rotId, t);
      flight.touchBody();
      refresh();
    }
    flight.seek(t);
  };

  const onUp = (e: React.PointerEvent) => {
    if (armTimerRef.current) {
      clearTimeout(armTimerRef.current);
      armTimerRef.current = null;
    }
    if (trackRef.current?.hasPointerCapture(e.pointerId)) {
      trackRef.current.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    if (armedKey) setArmedKey(null);
  };

  /** ＋ toolbar button: whole-pose key (objects) / cam key at the playhead. */
  const addKf = () => {
    const p = flight.getProgress();
    if (addCh === CAM_CH) {
      const near = nearestPropKf(CAM_CH, "cam", p);
      flight.setSelectedKf(CAM_CH, "cam", near >= 0 ? near : addCamKf(p));
    } else {
      const { posId } = addPoseKfs(addCh, p); // keys BOTH props (reuses existing)
      flight.setSelectedKf(addCh, "pos", posId);
    }
    flight.setLaneHidden(addCh, false); // a hidden lane pops back on add
    refresh();
  };

  /** ＋ on a sub-lane label: single-property key at the playhead. */
  const addPropKf = (ch: string, prop: "pos" | "rot") => {
    const p = flight.getProgress();
    const near = nearestPropKf(ch, prop, p);
    const id = near >= 0 ? near : prop === "pos" ? addPosKf(ch, p) : addRotKf(ch, p);
    flight.setSelectedKf(ch, prop, id);
    refresh();
  };

  const hideLane = (ch: string) => {
    if (flight.getSelectedKf()?.ch === ch) flight.clearSelectedKf();
    flight.setLaneHidden(ch, true);
  };

  /** Right-click on a key → interp template menu for that key (or key GROUP). */
  const openInterpMenu = (e: React.MouseEvent, targets: { ch: string; prop: Prop; id: number }[]) => {
    e.preventDefault();
    e.stopPropagation();
    if (targets.length === 0) return;
    const first = targets[0];
    setInterpMenu({
      x: Math.min(e.clientX, window.innerWidth - 200),
      y: Math.max(12, Math.min(e.clientY, window.innerHeight - 170) - 150),
      targets,
      current: getKfInterp(first.ch, first.prop, first.id).interp,
    });
  };

  const applyInterp = (interp: Interp) => {
    interpMenu?.targets.forEach((t) => setKfInterp(t.ch, t.prop, t.id, interp));
    setInterpMenu(null);
    refresh();
  };

  const lanesH = HEAD_H + (graphMode ? GRAPH_H : rows.length * LANE_H);

  // selected key's t (for the numeric entry in the toolbar)
  const selT = selKf
    ? (selKf.prop === "cam"
        ? getCamKf(selKf.id)?.t
        : selKf.prop === "pos"
          ? getPosKf(selKf.ch, selKf.id)?.t
          : getRotKf(selKf.ch, selKf.id)?.t) ?? null
    : null;

  const commitSelT = (raw: string) => {
    const s = flight.getSelectedKf();
    if (!s || raw.trim() === "") return; // empty field ≠ t=0
    const v = Number(raw);
    if (!Number.isFinite(v)) return;
    const t = Math.max(0, Math.min(MAXT, v));
    // no-op guard: a focus+blur must NOT quantize an authored t (the field
    // shows 2 decimals; the real t can have more)
    if (selT !== null && Math.abs(t - selT) < 0.005) return;
    movePropKf(s.ch, s.prop, s.id, t);
    flight.touchBody(); // drivers re-seed (other prop resampled at the new t)
    flight.seek(t); // keep the playhead (and the preview) on the key
    refresh();
  };

  return (
    <>
    <div
      ref={barRef}
      // touching the bar drops focus off any leva <input>, so the Ctrl+C/V
      // keyframe shortcuts aren't swallowed by the "ignore inputs" guard above.
      onPointerDownCapture={() => {
        const a = document.activeElement as HTMLElement | null;
        if (a && a !== document.body) a.blur();
      }}
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 55,
        display: "flex",
        alignItems: "stretch",
        gap: 10,
        padding: "8px 16px",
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
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 6, flex: "0 0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button
            onClick={togglePlay}
            title="play / pausa (espacio) — reproduce a velocidad constante y loopea dentro de la ventana de zoom"
            style={{ ...btn, background: playing ? "rgba(137,212,240,.35)" : btn.background }}
          >
            {playing ? "⏸" : "▶"}
          </button>
          <select
            value={speed}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSpeed(v);
              speedRef.current = v;
            }}
            title="velocidad de reproducción (slides por segundo)"
            style={selStyle}
          >
            {[0.25, 0.5, 1, 2].map((v) => (
              <option key={v} value={v}>{v}/s</option>
            ))}
          </select>
          <button onClick={addKf} style={btn} title={`agregar keyframe (pos+rot) al carril "${addCh}" en el playhead`}>＋ kf</button>
          <select
            value={addCh}
            onChange={(e) => setAddCh(e.target.value)}
            title="canal destino del ＋ (agregar des-oculta su carril)"
            style={selStyle}
          >
            {listChannels().map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}{flight.isLaneHidden(c.id) ? " (oculto)" : ""}
              </option>
            ))}
          </select>
          <button
            onClick={() => setConfirmOpen(true)}
            disabled={!canDelete}
            title={selKf && !canDelete ? "cada track necesita al menos 1 keyframe" : undefined}
            style={{ ...btn, opacity: canDelete ? 1 : 0.4 }}
          >
            🗑
          </button>
          <button
            onClick={() => setView(FULL_VIEW)}
            title="ver todo (reset zoom) · rueda = zoom · ⇧rueda = pan"
            style={{ ...btn, opacity: view.start === 0 && view.end === MAXT ? 0.4 : 1 }}
          >
            ⛶
          </button>
          <button
            onClick={() => setGraphMode((g) => !g)}
            title="graph editor (curvas de valor, estilo AE)"
            style={{ ...btn, background: graphMode ? "rgba(137,212,240,.35)" : btn.background }}
          >
            📈
          </button>
        </div>
        <span style={{ font: "11px/1.3 ui-monospace,monospace", color: "#7fb8cf", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4 }}>
          t&nbsp;<span ref={tLabelRef} style={{ color: "#cfe8f5" }}>0.00</span>
          {selKf ? ` · ${selKf.ch}·${selKf.prop} #${selKf.id} @` : " · sin kf"}
          {selKf && selT !== null && (
            <input
              // remount on selection/drag so the uncontrolled value stays fresh
              key={`${selKf.ch}:${selKf.prop}:${selKf.id}:${selT.toFixed(3)}`}
              type="number"
              step={0.01}
              min={0}
              max={MAXT}
              defaultValue={selT.toFixed(2)}
              onKeyDown={(e) => {
                if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              }}
              onBlur={(e) => commitSelT(e.target.value)}
              title="t exacto del keyframe seleccionado (Enter aplica)"
              style={{
                width: 52,
                background: "rgba(137,212,240,.10)",
                border: "1px solid rgba(137,212,240,.35)",
                borderRadius: 4,
                color: "#cfe8f5",
                font: "11px/1.2 ui-monospace,monospace",
                padding: "1px 3px",
              }}
            />
          )}
          <span>· ⌃C/⌃V</span>
        </span>
      </div>

      {/* lane labels column (the graph editor brings its own legend) */}
      {!graphMode && (
      <div style={{ display: "flex", flexDirection: "column", flex: "0 0 auto", width: 112 }}>
        <div style={{ height: HEAD_H }} />
        {rows.map((r) => {
          if (r.kind === "prop") {
            const selected = selKf?.ch === r.ch && selKf.prop === r.prop;
            return (
              <div key={r.key} style={{ ...laneLabel, paddingLeft: 22, color: selected ? "#eaf7ff" : "#7fa7b8" }}>
                <span style={{ color: r.prop === "rot" ? ROT_ACCENT : ACCENT }}>
                  {r.prop === "pos" ? "◆ pos" : "◆ rot"}
                </span>
                <button
                  onClick={() => addPropKf(r.ch, r.prop)}
                  title={`keyframe de ${r.prop} en el playhead`}
                  style={eyeBtn}
                >
                  ＋
                </button>
              </div>
            );
          }
          const selected = selKf?.ch === r.ch;
          return (
            <div key={r.key} style={{ ...laneLabel, color: selected ? "#eaf7ff" : "#9fc7d8" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 3, overflow: "hidden" }}>
                {r.kind === "summary" ? (
                  <button
                    onClick={() => setExpanded((x) => ({ ...x, [r.ch]: !x[r.ch] }))}
                    title={expanded[r.ch] ? "colapsar propiedades" : "expandir pos / rot"}
                    style={{ ...eyeBtn, width: 12 }}
                  >
                    {expanded[r.ch] ? "▼" : "▶"}
                  </button>
                ) : (
                  <span style={{ width: 12 }} />
                )}
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {r.kind === "cam" ? "🎥" : r.ch === ROCKET_CH ? "🚀" : "🪐"} {r.label}
                </span>
              </span>
              {r.ch !== CAM_CH && (
                <button onClick={() => hideLane(r.ch)} title="ocultar carril (vuelve al agregar un keyframe)" style={eyeBtn}>
                  👁
                </button>
              )}
            </div>
          );
        })}
      </div>
      )}

      {/* track column: zoomable lanes + the AE-style zoom navigator strip */}
      <div style={{ display: "flex", flexDirection: "column", flex: "1 1 auto", gap: 3 }}>
      {/* track region — the RULER row (top strip) seeks on click/drag; empty
          lane space still does nothing (diamonds keep their own handlers) */}
      <div
        ref={trackRef}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ position: "relative", flex: "0 0 auto", height: lanesH, cursor: "default" }}
      >
        {/* ruler seek strip — AE/Blender-style click/drag anywhere in the header */}
        <div
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.stopPropagation();
            flight.clearSelectedKf(); // preview camera follows the timeline
            flight.seek(tFromEvent(e));
            dragRef.current = { kind: "handle" };
            trackRef.current?.setPointerCapture(e.pointerId);
          }}
          title="click / arrastrá para mover el playhead"
          style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD_H, cursor: "col-resize", zIndex: 1 }}
        />
        {/* ticks + labels — integer slides always; fractional subdivisions
            appear as the zoom window narrows (else deep zoom shows NO ruler) */}
        {(() => {
          const span = view.end - view.start;
          const step = span > 6 ? 1 : span > 3 ? 0.5 : span > 1.2 ? 0.25 : span > 0.5 ? 0.1 : 0.05;
          const ticks: number[] = [];
          for (let t = Math.ceil(view.start / step - 1e-9) * step; t <= view.end + 1e-9; t += step) {
            ticks.push(+t.toFixed(4));
          }
          return ticks.map((t) => {
            const isInt = Math.abs(t - Math.round(t)) < 1e-6;
            return (
              <div key={t} style={{ position: "absolute", left: `${pct(t)}%`, top: 0, bottom: 0, transform: "translateX(-50%)", pointerEvents: "none" }}>
                <div style={{ position: "absolute", top: HEAD_H, bottom: 0, left: "50%", width: 1, background: isInt ? "rgba(255,255,255,.10)" : "rgba(255,255,255,.05)" }} />
                <span style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", font: "9px/1 ui-monospace,monospace", color: isInt ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.22)" }}>
                  {isInt ? `S${Math.round(t) + 1}` : step < 1 ? t.toFixed(2).replace(/0+$/, "").replace(/\.$/, "") : ""}
                </span>
              </div>
            );
          });
        })()}

        {/* AE-style graph editor (value curves) — replaces the lanes */}
        {graphMode && (
          <div style={{ position: "absolute", left: 0, right: 0, top: HEAD_H, bottom: 0 }}>
            <FlightGraph
              ch={addCh}
              view={view}
              onRefresh={refresh}
              onCtx={(e, gch, prop, id) => openInterpMenu(e, [{ ch: gch, prop, id }])}
            />
          </div>
        )}

        {/* lanes */}
        {!graphMode && rows.map((r, li) => {
          const laneSelected =
            r.kind === "prop"
              ? selKf?.ch === r.ch && selKf.prop === r.prop
              : selKf?.ch === r.ch;
          return (
            <div
              key={r.key}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: HEAD_H + li * LANE_H,
                height: LANE_H,
                borderTop: "1px solid rgba(137,212,240,.10)",
                background: laneSelected ? "rgba(137,212,240,.05)" : "transparent",
              }}
            >
              <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, transform: "translateY(-50%)", background: "rgba(137,212,240,.14)" }} />

              {r.kind === "summary" &&
                getSummaryKfs(r.ch).filter((g) => inView(g.t)).map((g) => {
                  const on =
                    selKf?.ch === r.ch &&
                    ((selKf.prop === "pos" && selKf.id === g.posId) ||
                      (selKf.prop === "rot" && selKf.id === g.rotId));
                  const partial = g.posId < 0 || g.rotId < 0; // only one prop keyed here
                  return (
                    <Diamond
                      key={`${g.posId}:${g.rotId}`}
                      leftPct={pct(g.t)}
                      color={partial ? (g.posId >= 0 ? ACCENT : ROT_ACCENT) : "#cfe8f5"}
                      on={on}
                      isArmed={armedKey === `${r.ch}:g${g.posId}:${g.rotId}`}
                      size={12}
                      title={`${r.ch} @ t=${g.t.toFixed(2)} (${g.posId >= 0 ? "pos" : ""}${g.posId >= 0 && g.rotId >= 0 ? "+" : ""}${g.rotId >= 0 ? "rot" : ""}) · mantené 500ms para mover el grupo`}
                      interp={g.posId >= 0 ? getKfInterp(r.ch, "pos", g.posId).interp : getKfInterp(r.ch, "rot", g.rotId).interp}
                      // handlers only touch refs at EVENT time (rule false positive)
                      // eslint-disable-next-line react-hooks/refs
                      onDown={(e) => onSummaryDown(e, r.ch, g)}
                      onCtx={(e) =>
                        openInterpMenu(e, [
                          ...(g.posId >= 0 ? [{ ch: r.ch, prop: "pos" as Prop, id: g.posId }] : []),
                          ...(g.rotId >= 0 ? [{ ch: r.ch, prop: "rot" as Prop, id: g.rotId }] : []),
                        ])
                      }
                    />
                  );
                })}

              {r.kind === "prop" &&
                getPropKfs(r.ch, r.prop).filter((k) => inView(k.t)).map((k) => (
                  <Diamond
                    key={k.id}
                    leftPct={pct(k.t)}
                    color={r.prop === "rot" ? ROT_ACCENT : ACCENT}
                    on={selKf?.ch === r.ch && selKf.prop === r.prop && selKf.id === k.id}
                    isArmed={armedKey === `${r.ch}/${r.prop}:${k.id}`}
                    title={`${r.ch}·${r.prop} kf #${k.id} @ t=${k.t.toFixed(2)} (mantené 500ms para mover)`}
                    interp={k.interp}
                    // handlers only touch refs at EVENT time (rule false positive)
                    // eslint-disable-next-line react-hooks/refs
                    onDown={(e) => onPropDown(e, r.ch, r.prop, k.id, k.t)}
                    onCtx={(e) => openInterpMenu(e, [{ ch: r.ch, prop: r.prop, id: k.id }])}
                  />
                ))}

              {r.kind === "cam" &&
                getPropKfs(r.ch, "cam").filter((k) => inView(k.t)).map((k) => (
                  <Diamond
                    key={k.id}
                    leftPct={pct(k.t)}
                    color={CAM_ACCENT}
                    on={selKf?.ch === r.ch && selKf.id === k.id}
                    isArmed={armedKey === `${r.ch}/cam:${k.id}`}
                    title={`cámara kf #${k.id} @ t=${k.t.toFixed(2)} (mantené 500ms para mover)`}
                    interp={k.interp}
                    onDown={(e) => onPropDown(e, r.ch, "cam", k.id, k.t)}
                    onCtx={(e) => openInterpMenu(e, [{ ch: r.ch, prop: "cam" as Prop, id: k.id }])}
                  />
                ))}
            </div>
          );
        })}

        {/* playhead line + grab handle — scrubbing is ONLY via this handle */}
        <div
          ref={playheadRef}
          style={{
            position: "absolute",
            left: "0%",
            top: 0,
            bottom: -3,
            width: 2,
            transform: "translateX(-50%)",
            background: "#ff7a4d",
            boxShadow: "0 0 6px rgba(255,122,77,.9)",
            pointerEvents: "none",
          }}
        >
          <div
            onPointerDown={onHandleDown}
            title="arrastrar para mover el timeline"
            style={{
              position: "absolute",
              left: "50%",
              top: -7,
              width: 15,
              height: 15,
              transform: "translateX(-50%)",
              borderRadius: "50%",
              background: "#ff7a4d",
              border: "2px solid #ffd9c8",
              boxShadow: "0 0 8px rgba(255,122,77,.95)",
              cursor: "grab",
              pointerEvents: "auto",
              touchAction: "none",
            }}
          />
        </div>
      </div>

      {/* zoom navigator (AE time navigator): the bright window = visible range.
          Drag it to pan, drag its edges to zoom, double-click to fit all. */}
      <div
        ref={navRef}
        onPointerMove={onNavMove}
        onPointerUp={onNavUp}
        onPointerCancel={onNavUp}
        onDoubleClick={() => setView(FULL_VIEW)}
        style={{
          position: "relative",
          height: NAV_H,
          borderRadius: 5,
          background: "rgba(137,212,240,.08)",
          overflow: "hidden",
        }}
      >
        <div
          onPointerDown={(e) => onNavDown(e, "pan")}
          title="ventana visible — arrastrar para desplazar (doble click: ver todo)"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${(view.start / MAXT) * 100}%`,
            width: `${((view.end - view.start) / MAXT) * 100}%`,
            background: "rgba(137,212,240,.28)",
            border: "1px solid rgba(137,212,240,.55)",
            borderRadius: 5,
            cursor: "grab",
            touchAction: "none",
          }}
        >
          <div
            onPointerDown={(e) => onNavDown(e, "left")}
            style={{ position: "absolute", left: -2, top: 0, bottom: 0, width: 7, cursor: "ew-resize" }}
          />
          <div
            onPointerDown={(e) => onNavDown(e, "right")}
            style={{ position: "absolute", right: -2, top: 0, bottom: 0, width: 7, cursor: "ew-resize" }}
          />
        </div>
      </div>
      </div>
    </div>

    {/* right-click interp templates */}
    {interpMenu && (
      <div
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: "fixed",
          left: interpMenu.x,
          top: interpMenu.y,
          zIndex: 85,
          background: "rgba(7,6,15,.96)",
          border: "1px solid rgba(137,212,240,.5)",
          borderRadius: 8,
          padding: 4,
          pointerEvents: "auto",
          font: "12px/1.3 ui-monospace,monospace",
        }}
      >
        <div style={{ padding: "4px 10px", color: "#5f8ca0", fontSize: 10 }}>
          interpolación ({interpMenu.targets.map((t) => `${t.ch}·${t.prop}`).join(" + ")})
        </div>
        {INTERP_OPTIONS.map((o) => (
          <button
            key={o.key}
            onClick={() => applyInterp(o.key)}
            title={o.hint}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "7px 10px",
              border: "none",
              borderRadius: 6,
              background: interpMenu.current === o.key ? "rgba(137,212,240,.2)" : "transparent",
              color: interpMenu.current === o.key ? "#eaf7ff" : "#cfe8f5",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {interpMenu.current === o.key ? "✓ " : "　"}{o.label}
            <span style={{ color: "#5f8ca0", marginLeft: 8, fontSize: 10 }}>{o.hint}</span>
          </button>
        ))}
      </div>
    )}

    {confirmOpen && (
      <div
        onPointerDown={() => setConfirmOpen(false)}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 80,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(3,2,8,.55)",
          pointerEvents: "auto",
        }}
      >
        <div
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            background: "rgba(10,8,20,.98)",
            border: "1px solid rgba(137,212,240,.5)",
            borderRadius: 10,
            padding: "18px 20px",
            color: "#cfe8f5",
            font: "13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace",
            textAlign: "center",
            boxShadow: "0 10px 40px rgba(0,0,0,.6)",
          }}
        >
          <div style={{ marginBottom: 14 }}>
            ¿Eliminar keyframe <b style={{ color: "#89D4F0" }}>#{selKf?.id}</b> de{" "}
            <b style={{ color: "#89D4F0" }}>{selKf?.ch}·{selKf?.prop}</b>?
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button onClick={doDelete} style={{ ...btn, borderColor: "#ff7a4d", color: "#ffd9c8" }}>
              Eliminar (⏎)
            </button>
            <button onClick={() => setConfirmOpen(false)} style={btn}>
              Cancelar (Esc)
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}

/** One keyframe marker in a lane. Its SHAPE codes the outgoing segment's
 * interp: diamond = spline (default), circle = ease, square = linear,
 * dashed diamond = bezier (custom). */
function Diamond({
  leftPct,
  color,
  on,
  isArmed,
  size = 10,
  title,
  interp = "spline",
  onDown,
  onCtx,
}: {
  leftPct: number;
  color: string;
  on: boolean;
  isArmed: boolean;
  size?: number;
  title: string;
  interp?: Interp;
  onDown: (e: React.PointerEvent) => void;
  onCtx?: (e: React.MouseEvent) => void;
}) {
  const rotate = interp === "ease" || interp === "linear" ? "" : " rotate(45deg)";
  return (
    <div
      onPointerDown={onDown}
      onContextMenu={onCtx}
      title={`${title} · interp: ${interp} (click derecho para cambiar)`}
      style={{
        position: "absolute",
        left: `${leftPct}%`,
        top: "50%",
        width: size,
        height: size,
        transform: `translate(-50%,-50%)${rotate} scale(${isArmed ? 1.35 : 1})`,
        borderRadius: interp === "ease" ? "50%" : 0,
        background: on ? color : "#23344a",
        border: `1.5px ${interp === "bezier" ? "dashed" : "solid"} ${isArmed ? "#ffd27f" : on ? "#fff" : color}`,
        boxShadow: isArmed
          ? "0 0 12px 3px rgba(255,200,120,.95)"
          : on
            ? `0 0 8px ${color}`
            : "none",
        cursor: isArmed ? "grabbing" : "grab",
        transition: "transform .1s, box-shadow .1s",
      }}
    />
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

const selStyle: React.CSSProperties = {
  background: "rgba(137,212,240,.12)",
  border: "1px solid rgba(137,212,240,.45)",
  borderRadius: 6,
  color: "#cfe8f5",
  font: "11px/1.2 ui-monospace,monospace",
  padding: "6px 6px",
  cursor: "pointer",
  maxWidth: 110,
};

const laneLabel: React.CSSProperties = {
  height: LANE_H,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 4,
  font: "11px/1 ui-monospace,monospace",
};

const eyeBtn: React.CSSProperties = {
  background: "transparent",
  border: "none",
  color: "#5f8ca0",
  cursor: "pointer",
  fontSize: 11,
  padding: "0 2px",
  lineHeight: 1,
};
