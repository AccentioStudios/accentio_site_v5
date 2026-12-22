import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** S2 · Planeta 1 · por delante. Planet and ship live in the 3D <SpaceCanvas>. */
export function S2PlanetaDelante({ copy }: { copy: HomeCopy["planetFront"] }) {
  return (
    <section data-slide className="sb-slide">
      <AccentHeadline headline={copy.headline} />
    </section>
  );
}
