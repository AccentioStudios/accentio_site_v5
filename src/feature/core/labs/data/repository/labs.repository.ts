import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabProject, LabsCopy, LabSlug } from "../../domain/entity/lab-project.entity";
import type { PaymentsPage } from "../../domain/entity/payments-page.entity";
import type { ILabsRepository } from "../../domain/i-repository/i-labs.repository";
import type { LabsStaticDataSource } from "../datasource/labs.static";

export class LabsRepository implements ILabsRepository {
  constructor(private readonly dataSource: LabsStaticDataSource) {}

  async getProject(slug: LabSlug, lang: Lang): Promise<LabProject> {
    return this.dataSource.getProject(slug, lang);
  }

  async getPayments(lang: Lang): Promise<PaymentsPage> {
    return this.dataSource.getPayments(lang);
  }

  async getCopy(lang: Lang): Promise<LabsCopy> {
    return this.dataSource.getCopy(lang);
  }
}
