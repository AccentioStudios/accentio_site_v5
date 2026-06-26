import { type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import "./badge.css";

export type BadgeVariant = "outline" | "solid" | "soft";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  /** Brand color to tint text/border (outline) or fill (solid). */
  color?: string;
}

/**
 * Excelsior Badge — small pill label / metric tag.
 * @example <Badge color="#89D4F0">1ª en LatAm</Badge>
 */
export function Badge({ variant = "outline", color, className, style, ...rest }: BadgeProps) {
  const tint =
    variant === "solid"
      ? { background: color, ...style }
      : { color, borderColor: color, ...style };
  return (
    <span className={cn("ex-badge", `ex-badge--${variant}`, className)} style={tint} {...rest} />
  );
}
