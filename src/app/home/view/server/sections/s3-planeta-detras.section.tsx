import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S3 · Planeta 2 · por detrás (oclusión).
 * Server-rendered; pure literal markup, no interactivity.
 */
export function S3PlanetaDetras({ copy }: { copy: HomeCopy["planetBehind"] }) {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "0 clamp(24px,7vw,110px)", background: "transparent", overflow: "hidden" }}
    >
      {/* planet + ship (occlusion) now live in the 3D <SpaceCanvas> behind the page */}
      <div style={{ position: "relative", width: "min(42vw,540px)", textAlign: "right", overflowWrap: "break-word" }}>
        <div style={{ fontFamily: "'Inter',sans-serif", color: "#f48a8a", fontSize: 13, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 12 }}>{copy.eyebrow}</div>
        <h2 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 1.1, fontSize: "clamp(28px,4.4vw,54px)", margin: 0 }}>{copy.headline.pre}<span style={{ fontFamily: "'Montserrat',sans-serif", fontStyle: "italic", fontWeight: 400, color: "#f48a8a" }}>{copy.headline.accent}</span>{copy.headline.post}</h2>
      </div>
    </section>
  );
}
