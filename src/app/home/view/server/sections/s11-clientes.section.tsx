import { Avatar, Button, Material } from "@/excelsior";
import type { HomeCopy, Testimonial } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S11 · Clientes · #SuccessStories — testimonial card + trust strip.
 */
export function S11Clientes({ testimonial, clientCount, copy }: { testimonial: Testimonial; clientCount: number; copy: HomeCopy["clients"] }) {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "clamp(26px,4vh,44px)", padding: "96px clamp(24px,7vw,110px) 120px", background: "transparent" }}
    >
      {/* faint planet now lives in the 3D <SpaceCanvas> behind the page */}
      <div style={{ position: "relative", textAlign: "center" }}>
        <div style={{ fontFamily: "'Inter',sans-serif", color: "#89D4F0", fontSize: 13, letterSpacing: "2.5px", textTransform: "uppercase", marginBottom: 12 }}>{copy.eyebrow}</div>
        <h2 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: "1.05", fontSize: "clamp(28px,4.2vw,52px)", margin: 0 }}>{copy.headline.pre}<span style={{ background: "linear-gradient(90deg,#89D4F0,#45D6CE)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{copy.headline.accent}</span>{copy.headline.post}</h2>
      </div>

      {/* testimonial card — Excelsior Topaz material (frosted: brand-blue overlay
          over a dark base + blur + inset border + dp shadow) instead of a flat wash */}
      <Material kind="topaz" dp={16} style={{ position: "relative", width: "min(820px,100%)", borderRadius: 20, padding: "clamp(24px,3.4vw,40px)" }}>
        <div style={{ fontFamily: "'Montserrat',sans-serif", color: "#45D6CE", fontSize: 46, lineHeight: ".5" }}>“</div>
        <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.9)", fontSize: "clamp(16px,1.7vw,20px)", lineHeight: "1.6", margin: "6px 0 24px" }}>{testimonial.quote}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <Avatar src={testimonial.avatar} alt="" size={50} />
          <div style={{ flex: 1, minWidth: 160 }}>
            <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", fontSize: 16 }}>{testimonial.author}</div>
            <div style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.6)", fontSize: 13 }}>{testimonial.role}</div>
          </div>
          <div>
            <Button variant="outline" size="sm" pill>{copy.cta}</Button>
          </div>
        </div>
      </Material>

      {/* trust strip: logos + stats */}
      <div style={{ position: "relative", width: "min(900px,100%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.5)", fontSize: 12, letterSpacing: "1.5px", textTransform: "uppercase" }}>{copy.trust}</div>
        <div style={{ display: "flex", gap: "clamp(10px,1.6vw,16px)", flexWrap: "wrap", justifyContent: "center" }}>
          {Array.from({ length: clientCount }).map((_, i) => (
            <div key={i} style={{ width: 84, height: 34, border: "1px solid rgba(255,255,255,.14)", background: "rgba(255,255,255,.04)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.35)", fontSize: 11 }}>logo</div>
          ))}
        </div>
      </div>
    </section>
  );
}
