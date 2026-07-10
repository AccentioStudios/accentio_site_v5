/**
 * S5 · ÓRBITA · PRINCIPIO A — orbit planet with ring + ship, "Empezamos con claridad".
 * Pure server-rendered literal markup.
 */
export function S5Claridad() {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", alignItems: "center", padding: "0 clamp(24px,7vw,110px)", background: "transparent", overflow: "hidden" }}
    >
      {/* orbit planet + ship now live in the 3D <SpaceCanvas> behind the page */}
      <div style={{ position: "relative", marginLeft: "auto", maxWidth: "min(44ch, 100%)" }}>
        <h3 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", fontSize: "clamp(26px,3.4vw,44px)", margin: "0 0 16px", borderBottom: "1.4px solid rgba(255,255,255,.2)", paddingBottom: 14 }}>
          Empezamos con <span style={{ fontFamily: "'Montserrat',sans-serif", fontStyle: "italic", fontWeight: 400, color: "#89D4F0" }}>claridad</span>
        </h3>
        <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.8)", fontSize: "clamp(16px,1.5vw,20px)", lineHeight: 1.55, margin: 0 }}>
          Antes de diseñar, entendemos qué quieres lograr. Sea lanzar un producto o crecer tu negocio, el objetivo debe ser claro.
        </p>
      </div>
    </section>
  );
}
