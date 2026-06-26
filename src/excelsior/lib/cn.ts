/**
 * Tiny className joiner — no external dependency, keeps the kit self-contained.
 * Falsy values are dropped so you can write `cn('a', cond && 'b')`.
 */
export type ClassValue = string | number | false | null | undefined;

export function cn(...parts: ClassValue[]): string {
  return parts.filter(Boolean).join(" ");
}
