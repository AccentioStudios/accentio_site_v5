"use client";

import { usePathname, useRouter } from "next/navigation";
import { LANGS, LANG_NAMES, LANG_SHORT, LANG_COOKIE, LANG_STORAGE_KEY, type Lang } from "@/bootstrap/i18n/locale";

/**
 * Language switcher — MANDATORY on every page and sub-page (project rule).
 *
 * Swaps the leading locale segment of the current path and remembers the pick
 * in BOTH localStorage (client) and a cookie (so `proxy.ts` honours it on the
 * next cold visit to `/`). Autodetection from the system language happens in
 * the proxy; this component only records an EXPLICIT choice.
 */
/** Record an EXPLICIT language pick in localStorage + a cookie the proxy reads. */
function persist(next: Lang): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // private mode / blocked storage — the cookie below still carries it.
  }
  // 1 year, lax: enough for the proxy to honour the choice on a bare `/` hit.
  document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitcher({ current }: { current: Lang }) {
  const pathname = usePathname();
  const router = useRouter();

  const pick = (next: Lang) => {
    if (next === current) return;
    persist(next);
    // /es/company/privacy -> /en/company/privacy, and the visitor stays in the same section
    const rest = pathname.replace(/^\/[^/]+/, "");
    router.push(`/${next}${rest}${window.location.hash}`);
  };

  return (
    <div role="group" aria-label="Idioma / Language" style={wrap}>
      {LANGS.map((l) => {
        const on = l === current;
        return (
          <button
            key={l}
            onClick={() => pick(l)}
            lang={l}
            aria-current={on ? "true" : undefined}
            title={LANG_NAMES[l]}
            style={{ ...hit, cursor: on ? "default" : "pointer" }}
          >
            <span style={{ ...item, color: on ? "#0E0B1E" : "#a7b5c3", background: on ? "#89D4F0" : "transparent" }}>{LANG_SHORT[l]}</span>
          </button>
        );
      })}
    </div>
  );
}

const wrap: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 2,
  padding: 2,
  border: "1px solid rgba(137,212,240,.28)",
  borderRadius: 999,
  pointerEvents: "auto",
};

/** The button takes the touch in 44 px of height, and the pill inside it keeps its 20 px. */
const hit: React.CSSProperties = {
  display: "block",
  margin: "-12px 0",
  padding: "12px 0",
  border: "none",
  borderRadius: 999,
  background: "transparent",
};

const item: React.CSSProperties = {
  display: "block",
  borderRadius: 999,
  fontFamily: "'Montserrat',sans-serif",
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: "0.03em",
  WebkitFontSmoothing: "antialiased",
  padding: "4px 9px",
  lineHeight: 1,
  transition: "background .18s, color .18s",
};
