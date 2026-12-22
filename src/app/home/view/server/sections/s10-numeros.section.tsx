import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** S10 · Cifras del estudio, said in one sentence above the planet. */
export function S10Numeros({ copy }: { copy: HomeCopy["numbers"] }) {
  return (
    <section data-slide className="sb-slide sb-slide--center sb-numbers">
      <AccentHeadline headline={copy.headline} />
    </section>
  );
}
