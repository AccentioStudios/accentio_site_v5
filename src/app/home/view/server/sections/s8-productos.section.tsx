import type { HomeCopy, Product } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S8 · Sistema de productos — "un sistema de 3 mundos" (data-driven product spheres).
 * Server-rendered; the planet circles map the `products` prop.
 */
export function S8Productos({ products, copy }: { products: Product[]; copy: HomeCopy["products"] }) {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 clamp(24px,7vw,110px)", background: "transparent", overflow: "hidden" }}
    >
      <div style={{ position: "relative", textAlign: "center", marginBottom: 36 }}>
        <div style={{ fontFamily: "'Inter',sans-serif", color: "#89D4F0", fontSize: 13, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 12 }}>{copy.eyebrow}</div>
        <h2 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 1.08, fontSize: "clamp(26px,3.8vw,48px)", margin: 0, maxWidth: "22ch", marginInline: "auto" }}>{copy.headline.pre}<span style={{ fontFamily: "'Montserrat',sans-serif", fontStyle: "italic", fontWeight: 400, color: "#89D4F0" }}>{copy.headline.accent}</span>{copy.headline.post}</h2>
      </div>
      <div style={{ position: "relative", display: "flex", gap: "clamp(18px,4vw,56px)", justifyContent: "center", flexWrap: "wrap" }}>
        {products.map((p, i) => (
          <div key={p.name} style={{ textAlign: "center", marginTop: i === 1 ? 30 : undefined }}>
            <div style={{ width: "clamp(90px,12vw,140px)", height: "clamp(90px,12vw,140px)", borderRadius: "50%", background: p.planet, border: "1.5px solid " + p.border, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", fontSize: 19 }}>{p.name}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
