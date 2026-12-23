import { AccentHeadline } from "../components/accent-headline";
import { LabsWheel } from "../../client/labs-wheel.client";
import { LabsOpening } from "@/app/_components/labs-opening";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { HomeCopy, LabProduct } from "@/feature/core/home/domain/entity/home.entity";

/** S8 · Accentio Labs — the studio's product lab, one card per product on a wheel. */
export function S8Labs({ products, copy, lang }: { products: LabProduct[]; copy: HomeCopy["labs"]; lang: Lang }) {
  return (
    <section id="labs" data-slide className="sb-slide sb-labs sb-dim">
      <LabsOpening />
      <div className="sb-labs-intro">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/labs/accentio-labs.svg" alt="Accentio Labs" width={663} height={76} className="sb-labs-logo" />
        <AccentHeadline headline={copy.headline} />
        <p className="sb-lead">{copy.lead}</p>
      </div>
      <LabsWheel products={products} lang={lang} previous={copy.previous} next={copy.next} />
    </section>
  );
}
