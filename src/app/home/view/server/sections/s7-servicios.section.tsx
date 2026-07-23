import type { HomeCopy, Service } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S7 · SERVICIOS · pinned · cohete fijo (apunta abajo), servicios suben a los
 * lados → transición a naranja. Pinned-rocket and clímax block are literal markup.
 */
export function S7Servicios({ services, copy }: { services: Service[]; copy: HomeCopy["services"] }) {
  return (
    <section
      data-slide
      style={{ scrollSnapAlign: "start", position: "relative", background: "transparent" }}
    >
      {/* "Lo que hacemos" label pinned center; the descending rocket now lives in the 3D canvas */}
      <div style={{ position: "sticky", top: 0, height: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "100vh", display: "flex", alignItems: "flex-start", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ position: "absolute", top: 92, left: "50%", transform: "translateX(-50%)", fontFamily: "'Inter',sans-serif", color: "#89D4F0", fontSize: 13, letterSpacing: "3px", textTransform: "uppercase" }}>{copy.label}</div>
        </div>
      </div>
      {/* service steps flow past the pinned rocket */}
      <div style={{ position: "relative", zIndex: 3 }}>
        {services.map((s, i) => {
          const justify = i % 2 ? "flex-start" : "flex-end";
          const align = i % 2 ? "left" : "right";
          return (
            <div key={s.num} style={{ minHeight: "86vh", display: "flex", alignItems: "center", justifyContent: justify, padding: "0 clamp(24px,7vw,120px)" }}>
              <div data-svc style={{ width: "min(34ch,40%)", textAlign: align }}>
                <div style={{ fontFamily: "'Inter',sans-serif", color: "#89D4F0", fontSize: 13, letterSpacing: "2.5px", textTransform: "uppercase", marginBottom: 14 }}>{copy.itemPrefix} {s.num}</div>
                <h3 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 1.08, fontSize: "clamp(26px,3.6vw,46px)", margin: "0 0 16px" }}>{s.name}</h3>
                <div style={{ height: "1px", background: "linear-gradient(90deg,rgba(137,212,240,.5),transparent)", margin: "0 0 16px" }} />
                <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.78)", fontSize: "clamp(15px,1.5vw,19px)", lineHeight: 1.55, margin: 0 }}>{s.description}</p>
              </div>
            </div>
          );
        })}
        {/* clímax · transición suave a naranja; el cohete sticky queda encima de este texto. Snap-stop aquí. */}
        <div style={{ minHeight: "100vh", position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", textAlign: "center", gap: 16, padding: "0 clamp(24px,7vw,110px) 9vh", scrollSnapAlign: "end" }}>
          {/* warm "hoguera" bloom — wide, low-opacity, heavily blurred so it reads
              as ambient firelight, not a hard brown oval over the navy */}
          <div style={{ position: "absolute", left: "50%", bottom: "-4vh", transform: "translateX(-50%)", width: "min(94vw,940px)", height: "min(54vw,470px)", background: "radial-gradient(ellipse at center, rgba(255,156,82,.16), rgba(255,112,52,.05) 46%, transparent 72%)", filter: "blur(30px)", pointerEvents: "none" }} />
          <p style={{ position: "relative", fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.85)", fontSize: "clamp(17px,1.9vw,24px)", margin: 0 }}>{copy.climaxLead}</p>
          <h2 style={{ position: "relative", fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 1.04, fontSize: "clamp(28px,4.4vw,54px)", margin: 0, maxWidth: "22ch" }}>{copy.climaxHeadline.pre}<span style={{ fontStyle: "italic", fontWeight: 400, color: "#ffd9a0" }}>{copy.climaxHeadline.accent}</span>{copy.climaxHeadline.post}</h2>
        </div>
      </div>
    </section>
  );
}
