import { type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export interface IconProps extends HTMLAttributes<HTMLElement> {
  /** Glyph name without the `ex-`/`-icon` affixes, e.g. "rocket", "check-circle". */
  name: string;
  /** Pixel size (font-size). Defaults to 20. */
  size?: number;
}

/**
 * Excelsior icon — renders a glyph from the custom `Excelsior-Icons` ligature font.
 * The @font-face + glyph classes ship in the Excelsior stylesheet.
 * @example <Icon name="rocket" size={24} />
 */
export function Icon({ name, size = 20, className, style, ...rest }: IconProps) {
  return (
    <i
      aria-hidden="true"
      className={cn(`ex-${name}-icon`, className)}
      style={{ fontSize: size, ...style }}
      {...rest}
    />
  );
}
