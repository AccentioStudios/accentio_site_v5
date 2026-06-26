import { type ImgHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import "./avatar.css";

export interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  /** Diameter in px. Defaults to 50. */
  size?: number;
  alt: string;
}

/**
 * Excelsior Avatar — round, ringed user image.
 * Framework-agnostic (plain <img>) so the kit stays portable. In Next.js you
 * may wrap a next/image in your app if you prefer optimization.
 */
export function Avatar({ size = 50, className, style, alt, ...rest }: AvatarProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      className={cn("ex-avatar", className)}
      style={{ width: size, height: size, ...style }}
      {...rest}
    />
  );
}
