"use client";

import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "../../lib/cn";
import "./button.css";

export type ButtonVariant = "brand" | "outline" | "ghost" | "solid";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. `brand` is the default marketing/primary CTA. */
  variant?: ButtonVariant;
  /** Control height/padding. Defaults to `md`. */
  size?: ButtonSize;
  /** Fully-rounded (pill) — the marketing CTA shape. */
  pill?: boolean;
}

/**
 * Excelsior Button — the studio's primary action.
 * @example <Button variant="brand" size="lg" pill onClick={...}>Iniciar el viaje ↓</Button>
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "brand", size = "md", pill = false, className, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "ex-btn",
        `ex-btn--${variant}`,
        `ex-btn--${size}`,
        pill && "ex-btn--pill",
        className,
      )}
      {...rest}
    />
  );
});
