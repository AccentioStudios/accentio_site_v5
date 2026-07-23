/**
 * i18n core — the three languages Accentio speaks.
 *
 * Framework-agnostic on purpose: this module is imported by the proxy (edge),
 * by server components and by the client language switcher, so it must not
 * pull in React or Next.
 *
 * Routing is SUB-PATH based (`/es`, `/en`, `/pt`) so every locale gets its own
 * indexable URL, translated metadata and its own OG image — a single-URL
 * client-only switch cannot do that (crawlers never run JS).
 */

export const LANGS = ["es", "en", "pt"] as const;

export type Lang = (typeof LANGS)[number];

export const DEFAULT_LANG: Lang = "es";

/** localStorage key holding the visitor's last explicit choice. */
export const LANG_STORAGE_KEY = "accentio-lang";

/** Cookie mirror of the same choice, so the proxy can honour it server-side. */
export const LANG_COOKIE = "accentio-lang";

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LANGS as readonly string[]).includes(value);
}

/** Native names for the switcher labels (each in its OWN language). */
export const LANG_NAMES: Record<Lang, string> = {
  es: "Español",
  en: "English",
  pt: "Português",
};

/** Short labels for the compact switcher. */
export const LANG_SHORT: Record<Lang, string> = {
  es: "ES",
  en: "EN",
  pt: "PT",
};

/** BCP-47 tags for `<html lang>` and `og:locale`. */
export const LANG_TAGS: Record<Lang, string> = {
  es: "es",
  en: "en",
  pt: "pt-BR",
};

export const OG_LOCALES: Record<Lang, string> = {
  es: "es_ES",
  en: "en_US",
  pt: "pt_BR",
};

/**
 * Pick the best supported language for an `Accept-Language` header.
 * Hand-rolled (no negotiator dep): parses `q` weights, matches on the primary
 * subtag so `pt-BR` and `en-GB` resolve correctly.
 */
export function matchLang(acceptLanguage: string | null | undefined): Lang {
  if (!acceptLanguage) return DEFAULT_LANG;
  const ranked = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params
        .map((p) => p.trim())
        .find((p) => p.startsWith("q="))
        ?.slice(2);
      return { tag: tag.trim().toLowerCase(), q: q ? Number(q) : 1 };
    })
    .filter((e) => e.tag && Number.isFinite(e.q))
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    const primary = tag.split("-")[0];
    if (isLang(primary)) return primary;
  }
  return DEFAULT_LANG;
}
