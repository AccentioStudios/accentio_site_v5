import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabProject, LabsCopy, LabSlug } from "../entity/lab-project.entity";

export interface ILabsRepository {
  getProject(slug: LabSlug, lang: Lang): Promise<LabProject>;
  getCopy(lang: Lang): Promise<LabsCopy>;
}
