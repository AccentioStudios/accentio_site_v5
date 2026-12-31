import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabProject, LabsCopy, LabSlug } from "../entity/lab-project.entity";
import type { PaymentsPage } from "../entity/payments-page.entity";

export interface ILabsRepository {
  getProject(slug: LabSlug, lang: Lang): Promise<LabProject>;
  getPayments(lang: Lang): Promise<PaymentsPage>;
  getCopy(lang: Lang): Promise<LabsCopy>;
}
