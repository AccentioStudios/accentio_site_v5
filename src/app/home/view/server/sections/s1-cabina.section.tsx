import { HeroCta, HeroScrollHint } from "../../client/hero-launch.client";

/**
 * S1 · Cabina · pre-despegue (HUD cockpit hero) — the < 4s read.
 * Server-rendered; the two interactive launchers are client islands.
 */
export function S1Cabina() {
  return (
    <section
      data-slide
      style={{ height: "100vh", minHeight: 540, scrollSnapAlign: "start", position: "relative", display: "flex", flexDirection: "column", padding: 0, background: "transparent", overflow: "hidden" }}
    >
      {/* WINDSHIELD (fills remaining space; the 3D space scene shows through) */}
      <div style={{ position: "relative", flex: 1, minHeight: 0, overflow: "hidden" }}>
        {/* cockpit canopy frame */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "clamp(18px,4vw,52px)", background: "linear-gradient(90deg,#161b32,rgba(22,27,50,0))", borderRight: "1.5px solid rgba(137,212,240,.3)" }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "clamp(18px,4vw,52px)", background: "linear-gradient(270deg,#161b32,rgba(22,27,50,0))", borderLeft: "1.5px solid rgba(137,212,240,.3)" }} />
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 42, background: "linear-gradient(180deg,#11152a,rgba(17,21,42,0))" }} />
          <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 140px 26px rgba(7,6,15,.7)" }} />
        </div>

        {/* HUD · telemetry (top-left, dim) */}
        <div style={{ position: "absolute", top: 66, left: "clamp(30px,6vw,76px)", whiteSpace: "nowrap", fontFamily: "'Inter',sans-serif", fontSize: 10.5, letterSpacing: 1, color: "rgba(69,214,206,.7)", lineHeight: 1.95, zIndex: 5 }}>
          <div>ALT{"  "}00.0 KM</div>
          <div>VEL{"  "}0000 M/S</div>
          <div>FUEL{" "}<span style={{ color: "rgba(255,255,255,.85)" }}>██████</span>░░ 86%</div>
        </div>
        {/* HUD · checklist (top-right, dim) */}
        <div style={{ position: "absolute", top: 66, right: "clamp(30px,6vw,76px)", whiteSpace: "nowrap", textAlign: "right", fontFamily: "'Inter',sans-serif", fontSize: 10.5, letterSpacing: 0.7, color: "rgba(255,255,255,.62)", lineHeight: 1.95, zIndex: 5 }}>
          <div style={{ color: "rgba(69,214,206,.85)", letterSpacing: 1.4, marginBottom: 2 }}>PRE-DESPEGUE</div>
          <div>NAVEGACIÓN <span style={{ color: "#45D6CE" }}>✓</span></div>
          <div>PROPULSIÓN <span style={{ color: "#45D6CE" }}>✓</span></div>
          <div style={{ color: "#ffd9a0" }}>IGNICIÓN <span style={{ animation: "hudblink 1s steps(1) infinite" }}>▣</span></div>
        </div>

        {/* ★ CENTERED HERO ★ */}
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 24px", zIndex: 6 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "'Inter',sans-serif", color: "#89D4F0", fontSize: 13, letterSpacing: 3, textTransform: "uppercase", marginBottom: 18 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#45D6CE", boxShadow: "0 0 10px #45D6CE", animation: "hudblink 1.8s ease-in-out infinite" }} />
            Accentio Studios
          </div>
          <h1 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 0.98, fontSize: "clamp(40px,7vw,92px)", margin: "0 0 18px", letterSpacing: "-1px", textShadow: "0 4px 40px rgba(11,10,28,.8)" }}>
            El viaje de <span style={{ fontStyle: "italic", fontWeight: 400, background: "linear-gradient(90deg,#89D4F0,#45D6CE)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>crear</span>
          </h1>
          <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.82)", fontSize: "clamp(15px,1.7vw,20px)", lineHeight: 1.5, margin: "0 0 30px", maxWidth: "46ch" }}>
            Diseñamos y construimos productos digitales con UX al centro. Sube a bordo — el despegue empieza con un scroll.
          </p>
          <HeroCta />
        </div>

        {/* scroll-to-start indicator near horizon */}
        <HeroScrollHint />
      </div>
    </section>
  );
}
