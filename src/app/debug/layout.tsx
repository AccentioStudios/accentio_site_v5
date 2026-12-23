import type { ReactNode } from "react";
import "@/excelsior/styles/excelsior.css";
import "../globals.css";

/**
 * The root layout is a pass-through (the real <html>/<body> live under
 * `[locale]/` so `lang` can follow the active locale), so this non-localized
 * dev-only branch has to supply its own document shell.
 */
export default function DebugLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className="dark">
      <body>{children}</body>
    </html>
  );
}
