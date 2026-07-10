/**
 * S6 · Órbita · principio B — "el problema guía el diseño".
 * Server-rendered; pure literal markup, no interactivity.
 */
export function S6Problema() {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", alignItems: "center", justifyContent: "flex-start", padding: "0 clamp(24px,7vw,110px)", background: "transparent", overflow: "hidden" }}
    >
      {/* orbit planet + ship now live in the 3D <SpaceCanvas> behind the page */}
      <div style={{ position: "relative", maxWidth: "min(44ch, 100%)" }}>
        <h3 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", fontSize: "clamp(26px,3.4vw,44px)", margin: "0 0 16px", borderBottom: "1.4px solid rgba(255,255,255,.2)", paddingBottom: 14 }}>
          El problema <span style={{ fontFamily: "'Montserrat',sans-serif", fontStyle: "italic", fontWeight: 400, color: "#45D6CE" }}>guía</span> el diseño
        </h3>
        <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.8)", fontSize: "clamp(16px,1.5vw,20px)", lineHeight: 1.55, margin: 0 }}>
          Cada pantalla, interacción y animación sirve a la solución. Si no ayuda a resolver el problema real, no va.
        </p>
      </div>
    </section>
  );
}
