import Link from "next/link";
import { DEFAULT_LANG } from "@/bootstrap/i18n/locale";

/**
 * Root 404. Lives OUTSIDE `[locale]`, and the root layout is a pass-through,
 * so this page supplies its own <html>/<body>. Sends visitors to the default
 * language home (the proxy takes over from there).
 */
export default function NotFound() {
  return (
    <html lang={DEFAULT_LANG} className="dark">
      <body>
        <main
          style={{
            minHeight: "100dvh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            padding: 24,
            textAlign: "center",
            background: "var(--background, #0E0B1E)",
            color: "var(--foreground, #fbfbfe)",
          }}
        >
          <p
            style={{
              fontFamily: "'Inter',sans-serif",
              color: "#89D4F0",
              fontSize: 13,
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            404
          </p>
          <h1
            style={{
              fontFamily: "'Montserrat',sans-serif",
              fontWeight: 700,
              fontSize: "clamp(28px,5vw,48px)",
              lineHeight: 1.1,
              margin: 0,
              maxWidth: "18ch",
            }}
          >
            Esta órbita no existe
          </h1>
          <Link
            href={`/${DEFAULT_LANG}`}
            style={{
              fontFamily: "'Montserrat',sans-serif",
              fontSize: 14,
              fontWeight: 500,
              letterSpacing: "0.03em",
              color: "#0E0B1E",
              background: "#89D4F0",
              borderRadius: 999,
              padding: "10px 22px",
              textDecoration: "none",
            }}
          >
            Volver al inicio
          </Link>
        </main>
      </body>
    </html>
  );
}
