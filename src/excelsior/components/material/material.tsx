import { type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export type MaterialKind = "topaz" | "crystal" | "metal";
export type MaterialElevation = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 | 24;

export interface MaterialProps extends HTMLAttributes<HTMLDivElement> {
  /** topaz = frosted (blur), crystal = translucent (no blur), metal = opaque. */
  kind?: MaterialKind;
  /** Elevation in dp — drives overlay + shadow. Defaults to 6. */
  dp?: MaterialElevation;
  /** Light-theme surface variant. */
  light?: boolean;
  /** Drop the elevation shadow (keep the inset border). */
  flat?: boolean;
}

/**
 * Excelsior Material surface — Topaz / Crystal / Metal with dp-based elevation.
 * Use on dark backgrounds by default (the primary theme).
 * @example <Material kind="topaz" dp={16}>…</Material>
 */
export function Material({
  kind = "topaz",
  dp = 6,
  light = false,
  flat = false,
  className,
  ...rest
}: MaterialProps) {
  return (
    <div
      className={cn(
        `ex-${kind}`,
        `ex-dp-${dp}`,
        light && "ex-light",
        flat && "ex-flat",
        className,
      )}
      {...rest}
    />
  );
}
