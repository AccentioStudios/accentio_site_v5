import { Avatar } from "@/excelsior";
import { AccentHeadline } from "../components/accent-headline";
import type { HomeCopy, Testimonial } from "@/feature/core/home/domain/entity/home.entity";

/** S11 · Clientes — the client testimonial. */
export function S11Clientes({ testimonial, copy }: { testimonial: Testimonial; copy: HomeCopy["clients"] }) {
  return (
    <section data-slide className="sb-slide sb-stack sb-veil">
      <AccentHeadline headline={copy.headline} />
      <figure className="sb-testimonial">
        <blockquote className="sb-quote">{testimonial.quote}</blockquote>
        <figcaption className="sb-author">
          <Avatar src={testimonial.avatar} alt="" size={50} />
          <div>
            <div className="sb-author-name">{testimonial.author}</div>
            <div className="sb-small">{testimonial.role}</div>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}
