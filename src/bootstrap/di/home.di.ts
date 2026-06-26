import { HomeRepository } from "@/feature/core/home/data/repository/home.repository";
import { HomeStaticDataSource } from "@/feature/core/home/data/datasource/home.static";

/**
 * Manual DI factory — composes the HomeRepository with its concrete datasource.
 * Home content is static, so there is no usecase layer: the controller calls the
 * repository directly. Swap the datasource (e.g. CMS/HTTP) without touching the
 * domain contract or the presentation.
 */
export function makeHomeRepository(): HomeRepository {
  return new HomeRepository(new HomeStaticDataSource());
}
