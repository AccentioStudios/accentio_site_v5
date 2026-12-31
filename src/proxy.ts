import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { LANGS, LANG_COOKIE, DEFAULT_LANG, isLang, matchLang } from "@/bootstrap/i18n/locale";

/**
 * Locale routing (Next 16 renamed `middleware` → `proxy`).
 *
 * Any path without a locale prefix gets redirected to one, picked in this
 * order: the visitor's explicit choice (cookie written by the language
 * switcher) → the system language from `Accept-Language` → the default.
 * Paths that already carry a locale pass straight through.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = LANGS.some(
    (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`),
  );
  if (hasLocale) return;

  const chosen = request.cookies.get(LANG_COOKIE)?.value;
  const locale = isLang(chosen) ? chosen : matchLang(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = `/${locale || DEFAULT_LANG}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, the API routes, the dev-only debug route, and anything
  // with a file extension (public assets: OG images, fonts, models, favicon…).
  matcher: ["/((?!_next|api/|debug|.*\\.[\\w]+$).*)"],
};
