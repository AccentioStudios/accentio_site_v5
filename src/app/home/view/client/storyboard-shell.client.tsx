"use client";

import { type CSSProperties, type ReactNode } from "react";
import type { Lang } from "@/bootstrap/i18n/locale";
import { LanguageSwitcher } from "../../../_components/language-switcher.client";
import dynamic from "next/dynamic";
import type { NavItem } from "@/feature/core/home/domain/entity/home.entity";
import { useStoryboard } from "../../vm/use-storyboard.vm";
import { StoryboardProvider } from "./storyboard-context";
import { CockpitFrame } from "./cockpit-frame";
import { HeroScrollHint } from "./hero-launch.client";
import "../style/storyboard.css";

// 3D space scene is browser-only (WebGL/three) — never render it during SSR.
const SpaceCanvas = dynamic(
  () => import("./space-canvas.client").then((m) => m.SpaceCanvas),
  { ssr: false },
);

// Dev-only rocket-flight tuning panel (leva). Stripped from production bundles.
const FlightTuner =
  process.env.NODE_ENV !== "production"
    ? dynamic(() => import("./flight-tuner.client").then((m) => m.FlightTuner), { ssr: false })
    : () => null;

// Dev-only bottom timeline scrubber (keyframe markers + playhead). Dev only.
const FlightTimeline =
  process.env.NODE_ENV !== "production"
    ? dynamic(() => import("./flight-timeline.client").then((m) => m.FlightTimeline), { ssr: false })
    : () => null;

// Dev-only editor HUD (tool rail + axis/orbit switches + target label + context
// menu). Stripped from production bundles.
const FlightHud =
  process.env.NODE_ENV !== "production"
    ? dynamic(() => import("./flight-hud.client").then((m) => m.FlightHud), { ssr: false })
    : () => null;

interface StoryboardShellProps {
  nav: NavItem[];
  dotLabels: string[];
  /** Active language — drives the switcher and the hero hint copy. */
  lang: Lang;
  /** "Scroll para iniciar" in the active language. */
  scrollHint: string;
  /** The storyboard slides (server-rendered section components). */
  children: ReactNode;
}

/** Top-nav item type (shared by the anchor + button variants). */
const navItemStyle: CSSProperties = {
  background: "none",
  border: "none",
  cursor: "pointer",
  fontFamily: "'Montserrat',sans-serif",
  fontSize: 14,
  fontWeight: 500,
  letterSpacing: "0.03em",
  WebkitFontSmoothing: "antialiased",
  color: "#a7b5c3",
  padding: "6px 10px",
};

/**
 * Interactive shell for the storyboard: owns the snap-scroller + viewmodel and
 * renders the fixed chrome (progressive-blur header, top nav, dot nav). The
 * slides themselves are server components passed as `children` (SSR), keeping
 * interactivity to this island only.
 */
export function StoryboardShell({ nav, dotLabels, lang, scrollHint, children }: StoryboardShellProps) {
  const { setScroller, onScroll, go, goTop, idx } = useStoryboard();

  return (
    <StoryboardProvider value={{ go, goTop }}>
      {/* isolation:isolate makes THIS the backdrop root — it contains both the
          fixed 3D canvas (z0) and the scroller, so cards inside the scroller can
          backdrop-filter (frost) the canvas. Without it Chromium won't sample the
          canvas from inside the scroller's stacking context. */}
      <div style={{ position: "relative", isolation: "isolate", height: "100vh", background: "#0E0B1E", fontFamily: "'Inter',sans-serif" }}>
        {/* ===== 3D SPACE SCENE (fixed background, z0) ===== */}
        <SpaceCanvas />
        <FlightTuner />
        <FlightTimeline />
        <FlightHud />

        {/* ===== GLOBAL COCKPIT FRAME (windshield vignette over every slide) ===== */}
        <CockpitFrame />

        {/* scroll-to-start hint — above the vignette; fades out when leaving S1 */}
        <HeroScrollHint visible={idx === 0} label={scrollHint} />

        {/* ===== HEADER PROGRESSIVE BLUR BACKDROP ===== */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 140, zIndex: 35, pointerEvents: "none" }}>
          <div style={{ position: "absolute", inset: 0, backdropFilter: "blur(1px)", WebkitBackdropFilter: "blur(1px)", WebkitMaskImage: "linear-gradient(to bottom,#000 0%,#000 38%,transparent 70%)", maskImage: "linear-gradient(to bottom,#000 0%,#000 38%,transparent 70%)" }} />
          <div style={{ position: "absolute", inset: 0, backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)", WebkitMaskImage: "linear-gradient(to bottom,#000 0%,#000 22%,transparent 50%)", maskImage: "linear-gradient(to bottom,#000 0%,#000 22%,transparent 50%)" }} />
          <div style={{ position: "absolute", inset: 0, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", WebkitMaskImage: "linear-gradient(to bottom,#000 0%,#000 8%,transparent 30%)", maskImage: "linear-gradient(to bottom,#000 0%,#000 8%,transparent 30%)" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,rgba(14,11,30,.55),transparent 75%)" }} />
        </div>

        {/* ===== FIXED CHROME ===== */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 40, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px clamp(20px,4vw,46px)", pointerEvents: "none" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            onClick={goTop}
            src="/accentio_studios_blue.svg"
            alt="Accentio Studios"
            style={{ height: 24, width: "auto", display: "block", cursor: "pointer", pointerEvents: "auto" }}
          />
          <nav style={{ display: "flex", gap: 8, pointerEvents: "auto" }}>
            {nav.map((n) =>
              n.href ? (
                <a key={n.label} href={n.href} target="_blank" rel="noopener noreferrer" style={{ ...navItemStyle, textDecoration: "none" }}>
                  {n.label}
                </a>
              ) : (
                <button key={n.label} onClick={() => go(n.target ?? 0)} style={navItemStyle}>
                  {n.label}
                </button>
              ),
            )}
            <LanguageSwitcher current={lang} />
          </nav>
        </div>

        {/* dot nav */}
        <div style={{ position: "absolute", top: "50%", right: "clamp(14px,2vw,26px)", transform: "translateY(-50%)", zIndex: 40, display: "flex", flexDirection: "column", gap: 11 }}>
          {dotLabels.map((label, i) => {
            const active = i === idx;
            return (
              <button
                key={i}
                onClick={() => go(i)}
                title={label}
                aria-label={label}
                style={{ width: active ? 11 : 8, height: active ? 11 : 8, borderRadius: "50%", border: "none", cursor: "pointer", padding: 0, transition: "all .2s", background: active ? "#89D4F0" : "rgba(255,255,255,.32)" }}
              />
            );
          })}
        </div>

        {/* ===== SCROLLER (above the canvas, transparent so the scene shows through) ===== */}
        <div
          ref={setScroller}
          onScroll={onScroll}
          className="scroller"
          // NO z-index: staying out of a stacking context lets cards inside frost
          // the z-(-1) fixed canvas via backdrop-filter. The canvas sits behind
          // (z-1); cockpit/header/chrome above all use z≥30, so order is unchanged.
          style={{ position: "relative", height: "100vh", overflowY: "auto", background: "transparent", scrollSnapType: "none", scrollBehavior: "smooth" }}
        >
          {children}
        </div>
      </div>
    </StoryboardProvider>
  );
}
