import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** S4 · Tránsito — the answer to S2 and S3, centered over the belt. */
export function S4Cinturon({ copy }: { copy: HomeCopy["belt"] }) {
  return (
    <section data-slide className="sb-slide sb-slide--center sb-belt">
      <AccentHeadline headline={copy.headline} />
    </section>
  );
}
