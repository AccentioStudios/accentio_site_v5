import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabProject, LabsCopy, LabSlug } from "../../domain/entity/lab-project.entity";
import type { PaymentsPage } from "../../domain/entity/payments-page.entity";
import { LABS_COPY } from "./content/labs-copy";
import { maneki } from "./content/maneki";
import { payments } from "./content/payments";

/** One file per product, with its page in the three languages. */
const PROJECTS: Record<LabSlug, Record<Lang, LabProject>> = { maneki };

export class LabsStaticDataSource {
  getProject(slug: LabSlug, lang: Lang): LabProject {
    return PROJECTS[slug][lang];
  }

  getPayments(lang: Lang): PaymentsPage {
    return payments[lang];
  }

  getCopy(lang: Lang): LabsCopy {
    return LABS_COPY[lang];
  }
}
