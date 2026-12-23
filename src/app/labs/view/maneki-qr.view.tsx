import { encode } from "uqr";

/** A real QR code, drawn in the text color. It opens `value`. */
export function QrCode({ value, label, ...box }: { value: string; label?: string; x?: number; y?: number; width?: number; height?: number }) {
  const { data, size } = encode(value, { ecc: "M", border: 0 });
  const path = data
    .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");
  return (
    <svg {...box} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" role={label ? "img" : undefined} aria-label={label}>
      <path d={path} fill="currentColor" />
    </svg>
  );
}
