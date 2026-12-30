import { makeLabsRepository } from "@/bootstrap/di/labs.di";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabProject, LabsCopy, LabSlug } from "@/feature/core/labs/domain/entity/lab-project.entity";
import type { PaymentsPage } from "@/feature/core/labs/domain/entity/payments-page.entity";

export async function getLabProject(slug: LabSlug, lang: Lang): Promise<LabProject> {
  return makeLabsRepository().getProject(slug, lang);
}

export async function getPaymentsPage(lang: Lang): Promise<PaymentsPage> {
  return makeLabsRepository().getPayments(lang);
}

export async function getLabsCopy(lang: Lang): Promise<LabsCopy> {
  return makeLabsRepository().getCopy(lang);
}
