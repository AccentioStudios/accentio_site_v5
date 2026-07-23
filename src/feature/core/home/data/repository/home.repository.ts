import type { Lang } from "@/bootstrap/i18n/locale";
import type { IHomeRepository } from "../../domain/i-repository/i-home.repository";
import type { HomeContent } from "../../domain/entity/home.entity";
import type { HomeStaticDataSource } from "../datasource/home.static";

/**
 * Home repository — implements the domain contract using a datasource.
 * Currently backed by the static datasource; swap the datasource to move to a
 * CMS/HTTP origin without touching the domain or presentation.
 */
export class HomeRepository implements IHomeRepository {
  constructor(private readonly dataSource: HomeStaticDataSource) {}

  async getHome(lang: Lang): Promise<HomeContent> {
    return this.dataSource.get(lang);
  }
}
