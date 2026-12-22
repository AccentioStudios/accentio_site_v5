import { HeroCta } from "../../client/hero-launch.client";
import { AccentHeadline } from "../components/accent-headline";
import type { ClientLogo, HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S1 · Cabina · pre-despegue — the < 4s read, over the 3D scene.
 * Server-rendered; the launcher is a client island.
 */
export function S1Cabina({ copy, logos }: { copy: HomeCopy["hero"]; logos: ClientLogo[] }) {
  return (
    <section data-slide className="sb-slide sb-hero">
      <AccentHeadline as="h1" className="sb-display" headline={copy.headline} />
      <p className="sb-lead">{copy.lead}</p>
      <HeroCta label={copy.cta} />
      <div className="sb-trust">
        <p id="trust-label" className="sb-small">{copy.logosLabel}</p>
        <ul className="sb-logos" aria-labelledby="trust-label">
          {logos.map((logo) => (
            <li key={logo.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo.src} alt={logo.name} style={{ height: logo.height }} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
