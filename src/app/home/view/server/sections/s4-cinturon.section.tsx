import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S4 · Cinturón / pregunta — asteroid belt + weaving ship + centered question.
 * Server-rendered; no interactivity.
 */
export function S4Cinturon({ copy }: { copy: HomeCopy["belt"] }) {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 clamp(24px,7vw,110px)", background: "transparent", overflow: "hidden" }}
    >
      {/* asteroid belt (kept as subtle DOM env); weaving ship now in the 3D canvas */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: ".6" }}>
        <div style={{ width: "120vw", height: 130, borderTop: "1.5px solid rgba(137,212,240,.4)", borderBottom: "1.5px solid rgba(137,212,240,.25)", transform: "rotate(-12deg)" }} />
      </div>
      <h2 style={{ position: "relative", fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 1.12, fontSize: "clamp(28px,4.4vw,54px)", margin: 0, textAlign: "center", maxWidth: "18ch" }}>
        {copy.headline.pre}<span style={{ fontFamily: "'Montserrat',sans-serif", fontStyle: "italic", fontWeight: 400, color: "#89D4F0" }}>{copy.headline.accent}</span>{copy.headline.post}
      </h2>
    </section>
  );
}
