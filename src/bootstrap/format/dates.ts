import { LANG_TAGS, type Lang } from "@/bootstrap/i18n/locale";

/**
 * The one way the site writes a day: `12 dic 2027` in Spanish, `Dec 12, 2027` in English and
 * `12 de dez. de 2027` in Portuguese. The day is the one of São Paulo, the same on the server and in
 * the browser.
 */
export function formatDay(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LANG_TAGS[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
}
