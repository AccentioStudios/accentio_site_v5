import type { HomeCopy, Stat } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S10 · Planeta con anillos · Números — "Y los números lo prueban".
 * Server-rendered; the headline stats are data-driven from the stats prop.
 */
export function S10Numeros({ stats, copy }: { stats: Stat[]; copy: HomeCopy["numbers"] }) {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 38, padding: "0 clamp(24px,7vw,110px)", background: "transparent", overflow: "hidden" }}
    >
      {/* ringed planet now lives in the 3D <SpaceCanvas> behind the page */}
      <h3 style={{ position: "relative", fontFamily: "'Inter',sans-serif", color: "#89D4F0", fontSize: 15, letterSpacing: "2px", textTransform: "uppercase", margin: 0 }}>{copy.title}</h3>
      <div style={{ position: "relative", display: "flex", gap: "clamp(24px,5vw,72px)", flexWrap: "wrap", justifyContent: "center", textAlign: "center", maxWidth: 1000 }}>
        {stats.map((stat) => (
          <div key={stat.label}>
            <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, fontSize: "clamp(40px,6vw,78px)", color: "#fff", lineHeight: 1 }}>{stat.value}</div>
            <div style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.7)", fontSize: 16, marginTop: 6 }}>{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
