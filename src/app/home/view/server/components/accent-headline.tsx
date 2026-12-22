import type { Headline } from "@/feature/core/home/domain/entity/home.entity";

/** A headline with its one italic word, "el acento" (see docs/brand/narrative.md). */
export function AccentHeadline({ headline, as: Tag = "h2", className = "sb-headline" }: { headline: Headline; as?: "h1" | "h2"; className?: string }) {
  return (
    <Tag className={className}>
      {headline.pre}
      <em className="sb-accent">{headline.accent}</em>
      {headline.post}
    </Tag>
  );
}
