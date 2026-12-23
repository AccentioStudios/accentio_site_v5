/** The red of Maneki. The patterns are darker than it, so white text reads over them. */
const BASE = "#D4442E";
const LINE = "#C03A25";
/** A filled shape weighs more than a line, so its tone is softer. */
const FILL = "#C73E29";

/** Radius of a scale, and the gap between two of them. */
const R = 200;
const GAP = 10;

type Pattern = "signal" | "waves" | "checks" | "rings" | "plain";

/**
 * The scales, from the back to the front. `x` is the centre, from the axis of the cat, and `top` is
 * the height over the lower edge, both in radii. The plain one stays behind the face: the eyes of
 * the cat are cut out, so what is behind them shows.
 */
const SCALES: { x: number; top: number; pattern: Pattern }[] = [
  { x: 0, top: 2.1, pattern: "signal" },
  { x: -1, top: 1.6, pattern: "checks" },
  { x: 1, top: 1.6, pattern: "rings" },
  { x: -2, top: 1.1, pattern: "rings" },
  { x: 2, top: 1.1, pattern: "checks" },
  { x: 0, top: 1.35, pattern: "plain" },
  { x: -3, top: 0.6, pattern: "waves" },
  { x: -1, top: 0.6, pattern: "waves" },
  { x: 1, top: 0.6, pattern: "waves" },
  { x: 3, top: 0.6, pattern: "waves" },
];

/** Centres of every circle that touches one tile, in radii of the circle. */
const WAVE_CENTRES = [[0, 0], [2, 0], [1, 0.5], [0, 1], [2, 1], [1, 1.5], [0, 2], [2, 2]];
const RING_CENTRES = [[0, 0], [2, 0], [0, 2], [2, 2], [1, 1], [1, -1], [-1, 1], [3, 1], [1, 3]];

/**
 * The patterns behind the cat of Maneki: Japanese ones that also tell what a piece does. The waves
 * (seigaiha) are the NFC signal, the checks (ichimatsu) the QR code and the rings (shippo) the links.
 */
export function ManekiPatterns() {
  return (
    <svg className="maneki-patterns" viewBox="-1000 -440 2000 440">
      <defs>
        <pattern id="maneki-waves" width="64" height="32" patternUnits="userSpaceOnUse">
          <g fill={BASE} stroke={LINE} strokeWidth="4">
            {WAVE_CENTRES.map(([x, y]) =>
              [29, 19, 9].map((r) => <circle key={`${x} ${y} ${r}`} cx={x * 32} cy={y * 32} r={r} />),
            )}
          </g>
        </pattern>
        <pattern id="maneki-checks" width="34" height="34" patternUnits="userSpaceOnUse">
          <path fill={FILL} d="M0 0h17v17H0zM17 17h17v17H17z" />
        </pattern>
        <pattern id="maneki-rings" width="56" height="56" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={LINE} strokeWidth="4">
            {RING_CENTRES.map(([x, y]) => (
              <circle key={`${x} ${y}`} cx={x * 28} cy={y * 28} r="28" />
            ))}
          </g>
        </pattern>
      </defs>
      {SCALES.map(({ x, top, pattern }) => (
        <g key={`${x} ${top}`} transform={`translate(${x * R} ${(1 - top) * R})`}>
          <circle r={R + GAP} fill={BASE} />
          {pattern === "signal" &&
            [188, 142, 96].map((r) => <circle key={r} r={r} fill="none" stroke={LINE} strokeWidth="23" />)}
          {pattern !== "signal" && pattern !== "plain" && (
            <circle r={R - 2} fill={`url(#maneki-${pattern})`} stroke={pattern === "checks" ? FILL : LINE} strokeWidth="4" />
          )}
        </g>
      ))}
    </svg>
  );
}
