import type { CSSProperties } from "react";
import { Button } from "@/excelsior";
import type { FooterColumn, ContactInfo, HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** Footer nav link — compact Montserrat, antialiased (shared by <a>/<span>). */
const footerLinkStyle: CSSProperties = {
  fontFamily: "'Montserrat',sans-serif",
  fontWeight: 500,
  color: "rgba(255,255,255,.82)",
  fontSize: 14,
  lineHeight: 1.25,
  cursor: "pointer",
  WebkitFontSmoothing: "antialiased",
};

/**
 * S12 · CONTACTO · footer (estilo Noomo) — the landing / contact close.
 * Server-rendered.
 */
export function S12Contacto({
  budgetOptions,
  footerColumns,
  contact,
  copyright,
  copy,
  privacyHref,
}: {
  budgetOptions: string[];
  footerColumns: FooterColumn[];
  contact: ContactInfo;
  copyright: string;
  copy: HomeCopy["contact"];
  /** Locale-aware privacy URL (e.g. /es/company/privacy). */
  privacyHref: string;
}) {
  return (
    <section
      data-slide
      style={{ minHeight: "100vh", scrollSnapAlign: "start", position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", gap: "clamp(26px,4.5vh,48px)", padding: "130px clamp(24px,7vw,90px) 44px", background: "transparent", overflow: "hidden" }}
    >
      {/* faint landing planet now lives in the 3D <SpaceCanvas> behind the page */}
      {/* headline */}
      <div style={{ position: "relative" }}>
        <div style={{ fontFamily: "'Inter',sans-serif", color: "#89D4F0", fontSize: 13, letterSpacing: 3, textTransform: "uppercase", marginBottom: 14 }}>{copy.eyebrow}</div>
        <h2 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", lineHeight: 1.04, fontSize: "clamp(30px,4.6vw,58px)", margin: 0, maxWidth: "18ch" }}>{copy.headline.pre}<span style={{ fontStyle: "italic", fontWeight: 400, color: "#89D4F0" }}>{copy.headline.accent}</span>{copy.headline.post}</h2>
      </div>
      {/* budget + send */}
      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18, borderTop: "1px solid rgba(255,255,255,.12)", borderBottom: "1px solid rgba(255,255,255,.12)", padding: "22px 0" }}>
        <div style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.55)", fontSize: 12, letterSpacing: 1.6, textTransform: "uppercase" }}>{copy.budgetLabel}</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {budgetOptions.map((b) => (
            <span key={b} style={{ padding: "8px 18px", border: "1px solid rgba(255,255,255,.25)", borderRadius: 999, fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.85)", fontSize: 14, cursor: "pointer" }}>{b}</span>
          ))}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <Button variant="brand" pill>{copy.send}</Button>
        </div>
      </div>
      {/* columns */}
      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: "clamp(28px,5vw,64px)" }}>
        {footerColumns.map((col) => (
          <div key={col.title} style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 130 }}>
            <div style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.4)", fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 4 }}>{col.title}</div>
            {col.links.map((l) =>
              l.href ? (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ ...footerLinkStyle, textDecoration: "none" }}
                >
                  {l.label}
                </a>
              ) : (
                <span key={l.label} style={footerLinkStyle}>{l.label}</span>
              ),
            )}
          </div>
        ))}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 240, maxWidth: 340 }}>
          <div style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.4)", fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 3 }}>{copy.contactLabel}</div>
          <a href={`mailto:${contact.email}`} style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 600, color: "#fff", fontSize: "clamp(18px,2vw,24px)", textDecoration: "none", borderBottom: "1.5px solid rgba(137,212,240,.5)", paddingBottom: 3, alignSelf: "flex-start" }}>{contact.email}</a>
          <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.6)", fontSize: 14, lineHeight: 1.5, margin: "8px 0 0" }}>{contact.note}</p>
        </div>
      </div>
      {/* bottom: logo + copyright */}
      <div style={{ position: "relative", zIndex: 5, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginTop: "auto", paddingTop: 20, borderTop: "1px solid rgba(255,255,255,.1)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/accentio_studios_blue.svg" alt="Accentio Studios" style={{ height: 22, width: "auto", opacity: ".9" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
          <a href={privacyHref} style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.92)", fontSize: 12.5, textDecoration: "none", textShadow: "0 0 16px rgba(7,6,15,.5)" }}>{copy.privacy}</a>
          <div style={{ fontFamily: "'Inter',sans-serif", color: "rgba(255,255,255,.8)", fontSize: 12.5, textShadow: "0 0 16px rgba(7,6,15,.5)" }}>{copyright}</div>
        </div>
      </div>
    </section>
  );
}
