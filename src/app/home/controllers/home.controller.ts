import { makeHomeRepository } from "@/bootstrap/di/home.di";
import type { HomeContent } from "@/feature/core/home/domain/entity/home.entity";

/**
 * Home controller (server) — resolves the page content via the repository.
 * Keeps the route entry thin and the presentation decoupled from DI wiring.
 */
export async function getHome(): Promise<HomeContent> {
  return makeHomeRepository().getHome();
}
