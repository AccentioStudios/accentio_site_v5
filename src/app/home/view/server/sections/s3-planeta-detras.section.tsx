import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** S3 · Planeta 2 · por detrás. Planet and ship live in the 3D <SpaceCanvas>. */
export function S3PlanetaDetras({ copy }: { copy: HomeCopy["planetBehind"] }) {
  return (
    <section data-slide className="sb-slide sb-slide--end">
      <AccentHeadline headline={copy.headline} />
    </section>
  );
}
