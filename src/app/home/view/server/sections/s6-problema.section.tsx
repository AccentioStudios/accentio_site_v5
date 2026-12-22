import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** S6 · Órbita · principio B — "El problema guía el diseño". */
export function S6Problema({ copy }: { copy: HomeCopy["problem"] }) {
  return (
    <section data-slide className="sb-slide">
      <div className="sb-principle">
        <AccentHeadline headline={copy.headline} />
        <p className="sb-lead">{copy.body}</p>
      </div>
    </section>
  );
}
