/**
 * S3 · Planeta 2 · por detrás (oclusión).
 * Server-rendered; pure literal markup, no interactivity.
 */
export function S3PlanetaDetras() {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "0 clamp(24px,7vw,110px)", background: "transparent", overflow: "hidden" }}
    >
      {/* planet + ship (occlusion) now live in the 3D <SpaceCanvas> behind the page */}
      <div style={{ position: "relative", width: "min(42vw,540px)", textAlign: "right", overflowWrap: "break-word" }}>
        <div style={{ fontFamily: "'Inter',sans-serif", color: "#f48a8a", fontSize: 13, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 12 }}>Planeta 02 · nave por detrás</div>
        <h2 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 1.1, fontSize: "clamp(28px,4.4vw,54px)", margin: 0 }}>La tecnología de punta solo la tienen <span style={{ fontFamily: "'Montserrat',sans-serif", fontStyle: "italic", fontWeight: 400, color: "#f48a8a" }}>los grandes.</span></h2>
      </div>
    </section>
  );
}
