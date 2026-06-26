import { type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import "./card.css";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Drop the shadow for a flat card. */
  flat?: boolean;
}

/**
 * Excelsior Card — calm surface with soft border + low-contrast shadow.
 * For frosted/translucent surfaces on dark imagery use <Material kind="topaz" />.
 */
export function Card({ flat = false, className, ...rest }: CardProps) {
  return <div className={cn("ex-card", flat && "ex-card--flat", className)} {...rest} />;
}
