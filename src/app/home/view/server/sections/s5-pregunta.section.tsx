import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** From the end of the first line to the top of the second. One unit is 1dvh. */
const ROUTE = "M 2 2 A 28 40 0 0 1 30 42";

/** S5 · De la pregunta al producto — a headline in two lines, with the rocket flying between them. */
export function S5Pregunta({ copy }: { copy: HomeCopy["journey"] }) {
  const { pre, accent, post } = copy.headline;
  return (
    <section data-slide className="sb-slide sb-journey">
      <h2 className="sb-display sb-journey-title">
        <span>
          {pre}
          <em className="sb-accent">{accent}</em>
          <svg className="sb-journey-route" viewBox="0 0 32 44" aria-hidden="true">
            <path className="sb-route" d={ROUTE} />
            <path className="sb-route-flown" d={ROUTE} pathLength={1} />
            <circle className="sb-probe" r="1" style={{ offsetPath: `path("${ROUTE}")` }} />
          </svg>
        </span>
        <span>{post}</span>
      </h2>
      <p className="sb-lead">{copy.body}</p>
    </section>
  );
}
