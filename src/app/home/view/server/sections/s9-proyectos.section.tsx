import { Badge } from "@/excelsior";
import type { HomeCopy, Project } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S9 · Planetas visitados · Proyectos — "Planetas que ya visitamos".
 * Server-rendered; the project grid is data-driven from the `projects` prop.
 */
export function S9Proyectos({ projects, copy }: { projects: Project[]; copy: HomeCopy["projects"] }) {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "clamp(36px,6vh,58px)", padding: "0 clamp(24px,7vw,110px)", background: "transparent", overflow: "hidden" }}
    >
      <div style={{ position: "relative", textAlign: "center" }}>
        <div style={{ fontFamily: "'Inter',sans-serif", color: "#89D4F0", fontSize: 13, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 12 }}>{copy.eyebrow}</div>
        <h2 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 1.08, fontSize: "clamp(26px,3.8vw,48px)", margin: 0, maxWidth: "20ch" }}>{copy.headline.pre}<span style={{ fontFamily: "'Montserrat',sans-serif", fontStyle: "italic", fontWeight: 400, color: "#89D4F0" }}>{copy.headline.accent}</span>{copy.headline.post}</h2>
      </div>
      <div style={{ position: "relative", width: "100%", maxWidth: 1080 }}>
        {/* solid trail through the planet centers (ship now in the 3D canvas) */}
        <div style={{ position: "absolute", top: "clamp(35px,4.5vw,52px)", left: "7%", right: "7%", height: 0, borderTop: "1.5px solid rgba(137,212,240,.4)" }} />
        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "clamp(12px,3vw,38px)" }}>
          {projects.map((p) => (
            <div key={p.name} style={{ textAlign: "center" }}>
              <div style={{ width: "clamp(68px,8.5vw,100px)", height: "clamp(68px,8.5vw,100px)", borderRadius: "50%", background: p.planet, border: "1.5px solid " + p.border, margin: "0 auto 16px", position: "relative", zIndex: 2 }} />
              <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", fontSize: "clamp(16px,1.5vw,19px)" }}>{p.name}</div>
              <div style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.68)", fontSize: "clamp(12px,1vw,14px)", lineHeight: 1.4, marginTop: 4, maxWidth: "18ch", marginInline: "auto" }}>{p.description}</div>
              <div style={{ display: "inline-block", marginTop: 11 }}>
                <Badge color={p.badgeColor}>{p.badge}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
