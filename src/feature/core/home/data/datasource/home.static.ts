import type { Lang } from "@/bootstrap/i18n/locale";
import type { HomeContent } from "../../domain/entity/home.entity";
import { homeEs } from "./content/home.es";
import { homeEn } from "./content/home.en";
import { homePt } from "./content/home.pt";

/**
 * Static, in-memory source of the storyboard content, one dictionary per
 * language. This is the single source of truth for the "El viaje de crear"
 * copy. (A future HTTP/CMS datasource would implement the same shape.)
 */
const BY_LANG: Record<Lang, HomeContent> = {
  es: homeEs,
  en: homeEn,
  pt: homePt,
};

export class HomeStaticDataSource {
  get(lang: Lang): HomeContent {
    return BY_LANG[lang];
  }
}
