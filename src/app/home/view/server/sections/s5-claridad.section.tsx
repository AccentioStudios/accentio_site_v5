import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** S5 · Órbita · principio A — "Empezamos con claridad". */
export function S5Claridad({ copy }: { copy: HomeCopy["clarity"] }) {
  return (
    <section data-slide className="sb-slide">
      <div className="sb-principle sb-principle--end">
        <AccentHeadline headline={copy.headline} />
        <p className="sb-lead">{copy.body}</p>
      </div>
    </section>
  );
}
