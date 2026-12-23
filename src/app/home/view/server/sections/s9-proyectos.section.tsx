import { AccentHeadline } from "../components/accent-headline";
import { SlideLink } from "../../client/slide-link.client";
import type { HomeCopy, Project } from "@/feature/core/home/domain/entity/home.entity";

/** S9 · Resultados — one row per project with a partner: the question, who asked it and what changed. */
export function S9Proyectos({ projects, copy }: { projects: Project[]; copy: HomeCopy["projects"] }) {
  return (
    <section data-slide className="sb-slide sb-stack sb-veil">
      <div className="sb-projects-intro">
        <AccentHeadline headline={copy.headline} />
        <p className="sb-lead">{copy.lead}</p>
      </div>
      <ul className="sb-project-list">
        {projects.map((p) => (
          <li key={p.name} className="sb-project">
            <h3 className="sb-project-question">{p.question}</h3>
            <p className="sb-body">
              <strong>{p.name}</strong>
              {p.description}
            </p>
            <p className="sb-project-result">{p.result}</p>
          </li>
        ))}
      </ul>
      <p className="sb-body">
        {copy.maintenance}{" "}
        <SlideLink target={copy.maintenanceLink.target} className="sb-text-link">{copy.maintenanceLink.label}</SlideLink>
      </p>
    </section>
  );
}
