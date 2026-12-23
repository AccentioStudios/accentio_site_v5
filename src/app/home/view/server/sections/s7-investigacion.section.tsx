import { Icon } from "@/excelsior";
import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy, ResearchTopic } from "@/feature/core/home/domain/entity/home.entity";

/**
 * S7 · Investigación — the questions scroll past the 3D rocket, alternating sides,
 * each one across from the porthole with its photo. The whole row is the link.
 * The slide's height feeds the flight progress (see flight-progress.store).
 */
export function S7Investigacion({ topics, copy }: { topics: ResearchTopic[]; copy: HomeCopy["research"] }) {
  return (
    <section data-slide>
      <div className="sb-research-row sb-research-intro">
        <AccentHeadline headline={copy.headline} />
        <p className="sb-lead">{copy.lead}</p>
      </div>
      {topics.map((topic) => (
        <div key={topic.href} className="sb-research-row sb-research-topic">
          <div className="sb-research-text">
            <h3 className="sb-title">{topic.question}</h3>
            <p className="sb-lead">{topic.finding}</p>
            <a href={topic.href} target="_blank" rel="noopener noreferrer" hrefLang="es" className="sb-research-link">
              {copy.read} <Icon name="chevron-right" size={16} />
            </a>
          </div>
          <div className="sb-porthole">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={topic.photo} alt="" loading="lazy" />
          </div>
        </div>
      ))}
      <div className="sb-climax">
        <AccentHeadline headline={copy.climax} />
      </div>
    </section>
  );
}
