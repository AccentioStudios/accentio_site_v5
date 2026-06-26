/**
 * Cockpit canopy frame — the "inside the rocket" windshield vignette. Rendered
 * GLOBALLY over every slide (fixed, pointer-events:none) so the visitor always
 * reads as being inside the ship. Pure presentational markup.
 *
 * The slide-specific HUD (ALT/VEL/FUEL telemetry + PRE-DESPEGUE checklist) is
 * NOT here — that stays inside S1.
 */
export function CockpitFrame() {
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 30 }}>
      {/* left / right canopy pillars */}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "clamp(18px,4vw,52px)", background: "linear-gradient(90deg,#161b32,rgba(22,27,50,0))", borderRight: "1.5px solid rgba(137,212,240,.3)" }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "clamp(18px,4vw,52px)", background: "linear-gradient(270deg,#161b32,rgba(22,27,50,0))", borderLeft: "1.5px solid rgba(137,212,240,.3)" }} />
      {/* top brow */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 42, background: "linear-gradient(180deg,#11152a,rgba(17,21,42,0))" }} />
      {/* windshield vignette */}
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 140px 26px rgba(7,6,15,.7)" }} />
    </div>
  );
}
