import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy, Project } from "@/feature/core/home/domain/entity/home.entity";

/** S9 · Proyectos — one row per client project: what it is and what changed. */
export function S9Proyectos({ projects, copy }: { projects: Project[]; copy: HomeCopy["projects"] }) {
  return (
    <section data-slide className="sb-slide sb-stack sb-veil">
      <AccentHeadline headline={copy.headline} />
      <ul className="sb-project-list">
        {projects.map((p) => (
          <li key={p.name} className="sb-project">
            <h3 className="sb-project-name">{p.name}</h3>
            <p className="sb-body">{p.description}</p>
            <p className="sb-project-result">{p.result}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
