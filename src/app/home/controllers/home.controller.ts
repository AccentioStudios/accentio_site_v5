import { makeHomeRepository } from "@/bootstrap/di/home.di";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { HomeContent } from "@/feature/core/home/domain/entity/home.entity";

/**
 * Home controller (server) — resolves the page content for a language via the
 * repository. Keeps the route entry thin and the presentation decoupled from
 * DI wiring.
 */
export async function getHome(lang: Lang): Promise<HomeContent> {
  return makeHomeRepository().getHome(lang);
}
