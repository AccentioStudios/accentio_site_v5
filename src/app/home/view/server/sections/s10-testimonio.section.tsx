import { Fragment, type CSSProperties } from "react";
import { Avatar } from "@/excelsior";
import type { Testimonial } from "@/feature/core/home/domain/entity/home.entity";

/** S10 · Testimonio — a partner's words, which light up one by one while the slide stays pinned. */
export function S10Testimonio({ testimonial }: { testimonial: Testimonial }) {
  const words = testimonial.quote.split(" ");
  return (
    <section data-slide className="sb-testimonial">
      <figure className="sb-testimonial-stage sb-veil">
        <blockquote className="sb-quote" style={{ "--words": words.length } as CSSProperties}>
          {words.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span style={{ "--word": i } as CSSProperties}>{word}</span>
            </Fragment>
          ))}
        </blockquote>
        <figcaption className="sb-author">
          <Avatar src={testimonial.avatar} alt="" size={64} />
          <div>
            <div className="sb-author-name">{testimonial.author}</div>
            <div className="sb-small">{testimonial.role}</div>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}
