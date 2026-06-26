import type { HomeContent } from "../entity/home.entity";

/**
 * Contract for retrieving home content.
 * Implemented in the data layer; the domain depends only on this interface.
 */
export interface IHomeRepository {
  getHome(): Promise<HomeContent>;
}
