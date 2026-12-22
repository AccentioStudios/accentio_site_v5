import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy, Service } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S7 · Servicios — the services scroll past the 3D rocket, alternating sides.
 * The slide's height feeds the flight progress (see flight-progress.store).
 */
export function S7Servicios({ services, copy }: { services: Service[]; copy: HomeCopy["services"] }) {
  return (
    <section data-slide className="sb-services">
      {/* shares the first step's row, on the side its text leaves free */}
      <div className="sb-services-title">
        <AccentHeadline headline={copy.headline} />
      </div>
      {services.map((s) => (
        <div key={s.name} className="sb-service">
          <div className="sb-service-text">
            <h3 className="sb-title">{s.name}</h3>
            <p className="sb-lead">{s.description}</p>
          </div>
        </div>
      ))}
      <div className="sb-climax">
        <p className="sb-lead">{copy.climaxLead}</p>
        <AccentHeadline headline={copy.climaxHeadline} />
      </div>
    </section>
  );
}
