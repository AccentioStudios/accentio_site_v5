import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S2 · Planeta 1 · por delante — the ship crosses in front of the first planet.
 * Server-rendered; pure literal markup, no interactivity.
 */
export function S2PlanetaDelante({ copy }: { copy: HomeCopy["planetFront"] }) {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", alignItems: "center", padding: "0 clamp(24px,7vw,110px)", background: "transparent", overflow: "hidden" }}
    >
      {/* planet + ship now live in the 3D <SpaceCanvas> behind the page */}
      <div style={{ position: "relative", maxWidth: "22ch" }}>
        <div style={{ fontFamily: "'Inter',sans-serif", color: "#89D4F0", fontSize: 13, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 12 }}>{copy.eyebrow}</div>
        <h2 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 1.08, fontSize: "clamp(30px,4.6vw,58px)", margin: 0 }}>{copy.headline.pre}<span style={{ fontFamily: "'Montserrat',sans-serif", fontStyle: "italic", fontWeight: 400, color: "#89D4F0" }}>{copy.headline.accent}</span>{copy.headline.post}</h2>
      </div>
    </section>
  );
}
