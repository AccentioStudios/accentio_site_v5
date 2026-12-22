import { AccentHeadline } from "../components/accent-headline";
import { LabsWheel } from "../../client/labs-wheel.client";
import type { HomeCopy, LabProduct } from "@/feature/core/home/domain/entity/home.entity";

/** S8 · Accentio Labs — the studio's product lab, one card per product on a wheel. */
export function S8Labs({ products, copy }: { products: LabProduct[]; copy: HomeCopy["labs"] }) {
  return (
    <section data-slide className="sb-slide sb-labs sb-veil">
      <div className="sb-labs-intro">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/labs/accentio-labs.svg" alt="Accentio Labs" width={663} height={76} className="sb-labs-logo" />
        <AccentHeadline headline={copy.headline} />
        <p className="sb-lead">{copy.lead}</p>
      </div>
      <LabsWheel products={products} previous={copy.previous} next={copy.next} />
    </section>
  );
}
