/**
 * Excelsior — design tokens as JS values (for consumers that need tokens in
 * JavaScript: charts, canvas, inline styles, animation libs, etc.).
 * The canonical source remains the CSS custom properties in styles/tokens/*.
 * Values mirror the Accentio Brand Manual §3.
 */

export const colors = {
  // Primary — Accentio Blue ramp
  blue50: "#E2F5FB",
  blue100: "#B6E5F6",
  blue200: "#89D4F0", // Accentio Blue Variant
  blue300: "#62C4E9",
  blue400: "#4AB7E6",
  blue500: "#3BAAE2", // Accentio Blue
  blue600: "#359CD4",
  blue700: "#2E8AC0",
  blue800: "#2A79AC",
  blue900: "#20598A",

  // Primary — Accentio Red ramp
  red200: "#F49B9E",
  red400: "#F44848", // Accentio Red Variant
  red700: "#D81926", // Accentio Red

  // Named brand
  accentioBlue: "#3BAAE2",
  accentioBlueVariant: "#89D4F0",
  accentioBlueDeep: "#2A79AC",
  accentioRed: "#D81926",
  accentioRedVariant: "#F44848",

  // Secondary
  creativityPurple: "#8308EC",
  techGreen: "#45D6CE",
  cleanBlue: "#C6C0FC",
  spaceBlue: "#0E0B1E",
  spaceBlue700: "#181B2F",
  spaceBlue600: "#353D4A",
  ink: "#141413",
  white: "#FFFFFF",
} as const;

export const gradients = {
  creative: "linear-gradient(90deg, #B359FF 0%, #FF8C8C 62%, #FFFFFF 113%)",
  indigo: "linear-gradient(351deg, #3BAAE2 23%, #514add 87%)",
  indigoRed: "linear-gradient(207deg, #D81926 23%, #6366f1 87%)",
  teal: "linear-gradient(243deg, #6ce2f2 23%, #45D6CE 87%)",
} as const;

export const fonts = {
  headline: "'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  mono: "'Calling Code', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
} as const;

export const radii = {
  base: "0.8rem",
  pill: "999px",
} as const;

export const motion = {
  easeStandard: "cubic-bezier(0.4, 0, 0.2, 1)",
  easeOut: "cubic-bezier(0.16, 1, 0.3, 1)",
  durationFast: "150ms",
  durationNormal: "250ms",
  durationSlow: "500ms",
  pressScale: 0.98,
  hoverOpacity: 0.9,
} as const;

export type ExcelsiorColors = typeof colors;
