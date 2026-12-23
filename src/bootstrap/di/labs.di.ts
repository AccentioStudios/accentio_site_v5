import { LabsRepository } from "@/feature/core/labs/data/repository/labs.repository";
import { LabsStaticDataSource } from "@/feature/core/labs/data/datasource/labs.static";

/** Manual DI factory. The content is static, so there is no usecase layer: the controller calls the repository. */
export function makeLabsRepository(): LabsRepository {
  return new LabsRepository(new LabsStaticDataSource());
}
