import { LANG_TAGS, type Lang } from "@/bootstrap/i18n/locale";

/**
 * The one way the site writes a day: `12 dic 2027` in Spanish, `Dec 12, 2027` in English and
 * `12 de dez. de 2027` in Portuguese. The day is the one of São Paulo, the same on the server and in
 * the browser.
 */
export function formatDay(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LANG_TAGS[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
}

/** The time of an instant, `14:02` in Spanish and Portuguese and `2:02 PM` in English, in the same place as formatDay. */
export function formatTime(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LANG_TAGS[lang], { hour: "numeric", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
}

/** A day with its time, `30 dic 2026, 14:02`. */
export function formatDayTime(iso: string, lang: Lang): string {
  return `${formatDay(iso, lang)}, ${formatTime(iso, lang)}`;
}
