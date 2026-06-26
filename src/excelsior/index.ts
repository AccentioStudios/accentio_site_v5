/**
 * Excelsior Design System — public API barrel.
 * Accentio Studios · v1.0.0
 *
 * Self-contained & export-ready: depends only on React. To consume the
 * styles, import the stylesheet once at your app root:
 *     import "@accentio/excelsior/styles/excelsior.css";
 * then add class="dark" on <html> for the primary (space-blue) theme.
 */

// Core components
export { Button } from "./components/button/button";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./components/button/button";

export { Badge } from "./components/badge/badge";
export type { BadgeProps, BadgeVariant } from "./components/badge/badge";

export { Card } from "./components/card/card";
export type { CardProps } from "./components/card/card";

export { Avatar } from "./components/avatar/avatar";
export type { AvatarProps } from "./components/avatar/avatar";

export { Icon } from "./components/icon/icon";
export type { IconProps } from "./components/icon/icon";

export { Material } from "./components/material/material";
export type { MaterialProps, MaterialKind, MaterialElevation } from "./components/material/material";

// Tokens (JS values) + utilities
export * as tokens from "./tokens";
export { cn } from "./lib/cn";
